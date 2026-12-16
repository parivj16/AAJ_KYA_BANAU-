import { RECIPES } from '../data/recipes';
import { MOM_PERSONAS } from '../data/momPersonas';
import { getSubstitutionForIngredient, PANTRY_STAPLES } from '../data/substitutions';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export function hasLiveGeminiKey() {
  return Boolean(GEMINI_API_KEY && GEMINI_API_KEY.trim().length > 10);
}

/**
 * Format scaled numeric quantities cleanly for Indian home/hostel measurements
 */
export function formatScaledAmount(amount, baseServings, targetServings) {
  if (typeof amount !== 'number') return amount;
  const scaled = (amount / (baseServings || 1)) * targetServings;
  if (scaled === 0) return '0';
  const rounded = Math.round(scaled * 4) / 4;
  if (Number.isInteger(rounded)) return String(rounded);
  const whole = Math.floor(rounded);
  const frac = rounded - whole;
  const fracMap = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
  const fracStr = fracMap[frac] || rounded.toFixed(1);
  return whole > 0 ? `${whole}${fracStr}` : fracStr;
}

/**
 * Match and rank recipes against user pantry, dietary choice, equipment, budget, and presets
 */
export function matchRecipes({
  pantryIds = [],
  customItems = [],
  dietary = 'all',
  equipment = 'all',
  budget = 'all',
  category = 'All',
  region = 'all',
  activePresets = [],
  selectedMomId = 'mataji',
  searchQuery = '',
  extraRecipes = [],
}) {
  const allRecipes = [...extraRecipes, ...RECIPES];
  const normalizedPantry = new Set([
    ...pantryIds.map((p) => p.toLowerCase()),
    ...customItems.map((c) => c.toLowerCase()),
  ]);

  const budgetLimit = budget === '50' ? 50 : budget === '100' ? 100 : 9999;

  const DISH_SYNONYMS = {
    anda: 'egg',
    chawal: 'rice',
    bhat: 'rice',
    dahi: 'curd',
    batata: 'potato',
    aloo: 'potato',
    kanda: 'onion',
    pyaz: 'onion',
    tamatar: 'tomato',
    paneer: 'paneer',
    noodles: 'maggi',
    chowmein: 'hakka',
    pasta: 'noodles',
    pulao: 'biryani',
    tea: 'chai',
    bhalla: 'vada',
    sheera: 'halwa',
    pakoda: 'bhajiya',
    pakora: 'bhajiya',
    parotta: 'paratha',
    roti: 'paratha',
    sabzi: 'sabzi',
    subzi: 'sabzi',
  };

  return allRecipes
    .filter((recipe) => {
      // Strict Dietary separation:
      // 'all' -> show all (rendered in separate Veg / Eggetarian / Non-Veg sections!)
      // 'veg' -> strictly veg
      // 'egg' -> strictly egg
      // 'non-veg' -> strictly non-veg
      if (dietary !== 'all' && recipe.dietary !== dietary) return false;

      // Region filter
      if (region && region !== 'all' && !recipe.regionTag?.includes(region)) return false;

      // Category filter
      if (category && category !== 'All' && recipe.category !== category) return false;

      // Equipment filter
      if (equipment !== 'all' && !recipe.equipment.includes(equipment)) return false;

      // Budget filter
      if (recipe.costPerServing > budgetLimit) return false;

      // Student preset filters
      if (activePresets.length > 0) {
        const matchesAllPresets = activePresets.every((presetId) => {
          if (presetId === 'broke') return recipe.costPerServing <= 50 || recipe.presets.includes('broke');
          return recipe.presets.includes(presetId);
        });
        if (!matchesAllPresets) return false;
      }

      // Search query (token + synonym match)
      if (searchQuery.trim()) {
        const tokens = searchQuery
          .trim()
          .toLowerCase()
          .split(/\s+/)
          .filter(Boolean);
        const haystack = [
          recipe.title,
          recipe.hindiTitle,
          recipe.category,
          recipe.oneLiner,
          recipe.description,
          ...recipe.ingredients.map((i) => i.name),
        ]
          .join(' ')
          .toLowerCase();

        const allMatch = tokens.every((tok) => {
          if (haystack.includes(tok)) return true;
          const syn = DISH_SYNONYMS[tok];
          return syn ? haystack.includes(syn) : false;
        });
        if (!allMatch) return false;
      }

      return true;
    })
    .map((recipe) => {
      const inRoom = [];
      const missing = [];

      recipe.ingredients.forEach((ing) => {
        const ingId = ing.id.toLowerCase();
        const ingName = ing.name.toLowerCase();
        const isMatched =
          normalizedPantry.has(ingId) ||
          Array.from(normalizedPantry).some(
            (item) => ingId.includes(item) || ingName.includes(item) || item.includes(ingId)
          );

        if (isMatched) {
          inRoom.push(ing);
        } else {
          missing.push({
            ...ing,
            jugaadSwap: ing.substitution || getSubstitutionForIngredient(ing.id),
          });
        }
      });

      const total = recipe.ingredients.length || 1;
      const matchPercent =
        normalizedPantry.size === 0 ? 100 : Math.round((inRoom.length / total) * 100);
      const momPersona = MOM_PERSONAS.find((m) => m.id === selectedMomId);
      const comfortIdx = momPersona?.comfortRecipes?.indexOf(recipe.id) ?? -1;
      const isMomComfort = comfortIdx !== -1 || recipe.regionTag?.includes(selectedMomId);

      return {
        ...recipe,
        inRoom,
        missing,
        matchPercent,
        isMomComfort,
        comfortPriority: comfortIdx !== -1 ? comfortIdx : recipe.regionTag?.includes(selectedMomId) ? 5 : 99,
      };
    })
    .sort((a, b) => {
      // Highest match %, then Mom's primary comfort pick, then lowest cost
      if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
      if (a.comfortPriority !== b.comfortPriority) return a.comfortPriority - b.comfortPriority;
      return a.costPerServing - b.costPerServing;
    });
}

/**
 * Resolve natural-language substitution query locally (or via Gemini if configured)
 */
export async function findSmartSubstitution(ingredientQuery, momPersona, language = 'en') {
  const clean = ingredientQuery.trim().toLowerCase();
  const matchedStaple = PANTRY_STAPLES.find(
    (s) => s.id === clean || s.label.toLowerCase().includes(clean) || clean.includes(s.id)
  );

  const localSwap = matchedStaple ? getSubstitutionForIngredient(matchedStaple.id) : null;

  if (hasLiveGeminiKey()) {
    try {
      const prompt = `You are ${momPersona.fullName}, a loving Indian mom helping a student cook in a hostel room.
The student is missing "${ingredientQuery}".
Language mode: ${language === 'hi' ? 'Warm Hinglish (Hindi + English in Roman script)' : 'Warm Indian English'}.
Call them "${momPersona.petNames[0]}".
Reply in 2 short, practical sentences giving the best cheap hostel/Indian substitute with an approximate ratio.`;

      const text = await callGeminiText(prompt);
      if (text) {
        return {
          source: 'gemini',
          substitute: text,
          ratio: localSwap?.ratio || 'As needed',
          impactNote: localSwap?.impactNote || 'Live AI Mom advice',
        };
      }
    } catch {
      // Fall back cleanly to local engine
    }
  }

  if (localSwap) {
    const template = momPersona.replies[language]?.onSubstituteSuggested;
    const momReply = template
      ? template(matchedStaple?.label || ingredientQuery, localSwap.substitute)
      : `Use ${localSwap.substitute} (${localSwap.ratio}).`;

    return {
      source: 'local',
      substitute: localSwap.substitute,
      ratio: localSwap.ratio,
      impactNote: localSwap.impactNote,
      momReply,
    };
  }

  return {
    source: 'local',
    substitute: 'A pinch of chaat masala, butter, or leftover pickle oil',
    ratio: 'Start with 1/2 tsp and taste',
    impactNote: 'Adds instant hostel flavour if you need to skip an ingredient.',
    momReply:
      language === 'hi'
        ? `${momPersona.petNames[0]}, "${ingredientQuery}" nahi hai toh tension mat lo — thoda chaat masala ya butter daal ke bana lo, mast lagega!`
        : `No ${ingredientQuery}, ${momPersona.petNames[0]}? No stress — skip it or add a pinch of chaat masala / butter for extra warmth!`,
  };
}

/**
 * Generate a dynamic Mom response for general cooking Q&A
 */
export async function askMomAssistant({
  question,
  momPersona,
  language = 'en',
  activeRecipe = null,
  pantryIds = [],
}) {
  const q = question.toLowerCase();

  // Check if user is asking for a substitute
  const subMatch = q.match(/(?:substitute|swap|replace|instead of|missing|no|khatam)\s+(?:for\s+)?([a-z\s-]+)/i);
  if (subMatch && subMatch[1]) {
    const target = subMatch[1].replace(/\?|\.|!/g, '').trim();
    if (target.length >= 2) {
      const res = await findSmartSubstitution(target, momPersona, language);
      return res.momReply || `${res.substitute} (${res.ratio}) — ${res.impactNote}`;
    }
  }

  // Optional live Gemini call
  if (hasLiveGeminiKey()) {
    try {
      const context = activeRecipe
        ? `They are currently cooking "${activeRecipe.title}" (${activeRecipe.oneLiner}).`
        : `Their pantry has: ${pantryIds.join(', ') || 'basic hostel staples'}.`;
      const prompt = `You are ${momPersona.fullName}, a caring Indian Mom assisting a college hosteler.
Use pet name "${momPersona.petNames[0]}" naturally. Catchphrases for flavour: ${momPersona.catchphrases.join(' | ')}.
${context}
Language: ${language === 'hi' ? 'Warm Hinglish (Roman Hindi + English)' : 'Warm Indian English'}.
Student asks: "${question}"
Respond in 2–3 concise, practical, affectionate sentences.`;
      const reply = await callGeminiText(prompt);
      if (reply) return reply;
    } catch {
      // Fallback to rule-based smart replies
    }
  }

  // Smart local rule-based Indian Mom answers
  const pet = momPersona.petNames[0];
  if (q.includes('burn') || q.includes('stick') || q.includes('jal')) {
    return language === 'hi'
      ? `Arre ${pet}! Turant gas/kettle band karo aur 2 chammach paani ya dahi daal ke hilao. Gas hamesha sim pe rakho!`
      : `Quick ${pet}! Turn the heat off right away, splash 2 spoons of water or curd, and stir gently. Always keep heat low!`;
  }
  if (q.includes('salt') || q.includes('namak') || q.includes('salty')) {
    return language === 'hi'
      ? `Namak zyada ho gaya ${pet}? Thoda sa boiled aloo ka tukda ya 1 chammach dahi/lemon daal do — turant balance ho jayega!`
      : `Too salty, ${pet}? Drop in a piece of raw/boiled potato for 3 mins or add a squeeze of lemon / spoon of curd to balance it!`;
  }
  if (q.includes('kettle') || q.includes('clean') || q.includes('wash')) {
    return language === 'hi'
      ? `${pet}, kettle mein cook karne ke baad garam paani aur 1 drop lemon daal ke boil karo — bilkul chamak jayegi bina mehnat ke!`
      : `${pet}, after cooking in a kettle, boil plain water with 2 drops of lemon or dish soap for 30 seconds — rinses out effortlessly!`;
  }
  if (q.includes('spicy') || q.includes('mirchi') || q.includes('hot')) {
    return language === 'hi'
      ? `Teekha lag raha hai ${pet}? Upar se 1 chammach ghee, butter, ya thoda thanda dahi mila lo — ekdum mast ho jayega!`
      : `Too spicy, ${pet}? Stir in a spoon of butter, ghee, or cold curd right on top — cools the heat right down!`;
  }
  if (q.includes('hungry') || q.includes('bhook') || q.includes('kya banau') || q.includes('suggest')) {
    return language === 'hi'
      ? `${pet}, abhi Poha, Kettle Maggi ya Dal Khichdi bana lo — 10 minute mein pet bhar jayega aur ₹30 bhi nahi lagenge!`
      : `${pet}, make a quick Kettle Maggi upgrade, Poha, or One-Pot Khichdi right now — ready in 10 minutes under ₹30!`;
  }

  const randomTip =
    momPersona.catchphrases[Math.floor(Math.random() * momPersona.catchphrases.length)];
  return language === 'hi'
    ? `Suno ${pet}: ${randomTip} Aur agar koi ingredient kam ho toh "substitute for [item]" pooch lo, abhi jugaad bataungi!`
    : `Listen ${pet}: ${randomTip} If you are missing any item, just ask "substitute for [ingredient]" and I will give you an instant hostel hack!`;
}

function pickClosestDishPhoto(query) {
  const q = query.toLowerCase();
  if (/paneer|shahi|kadai paneer|tikka/.test(q)) return './images/dishes/paneer-butter-masala.jpg';
  if (/palak|saag/.test(q)) return './images/dishes/palak-paneer.jpg';
  if (/chicken|murgh|keema/.test(q)) return './images/dishes/butter-chicken.jpg';
  if (/egg|anda|omelet/.test(q)) return './images/dishes/egg-bhurji.jpg';
  if (/biryani|pulao|tahri/.test(q)) return './images/dishes/veg-biryani.jpg';
  if (/fried rice|schezwan rice/.test(q)) return './images/dishes/veg-fried-rice.jpg';
  if (/noodle|pasta|macaroni|maggi|chowmein|ramen/.test(q)) return './images/dishes/hakka-noodles.jpg';
  if (/rajma/.test(q)) return './images/dishes/rajma-chawal.jpg';
  if (/kadhi/.test(q)) return './images/dishes/kadhi-chawal.jpg';
  if (/chole|chana/.test(q)) return './images/dishes/chole-bhature.png';
  if (/dosa|pesarattu|uttapam/.test(q)) return './images/dishes/masala-dosa.jpg';
  if (/idli|vada/.test(q)) return './images/dishes/idli-vada.jpg';
  if (/paratha|roti|naan|kulcha|thepla/.test(q)) return './images/dishes/aloo-paratha.jpg';
  if (/sandwich|toast|burger|bread/.test(q)) return './images/dishes/bombay-sandwich.jpg';
  if (/chaat|samosa|tikki|pani puri|bhel/.test(q)) return './images/dishes/samosa-chaat.jpg';
  if (/halwa|kheer|sweet|gulab|sheera/.test(q)) return './images/dishes/suji-halwa.jpg';
  if (/coffee|shake|chocolate/.test(q)) return './images/dishes/cold-coffee.jpg';
  if (/lassi|chaas|buttermilk|mango/.test(q)) return './images/dishes/mango-lassi.jpg';
  if (/chai|tea/.test(q)) return './images/dishes/bun-maska-chai.jpg';
  if (/soup/.test(q)) return './images/dishes/tomato-soup.jpg';
  if (/dal|khichdi|rice/.test(q)) return './images/dishes/jeera-rice-dal.jpg';
  return './images/dishes/aloo-matar.jpg';
}

/**
 * Guarantee every dish search finds a structured hostel recipe (using live Gemini if
 * configured, or an instant local Indian culinary builder out of the box).
 */
export async function buildAnyDishRecipe(query, pantryIds = [], equipment = 'all', dietary = 'veg', momPersona) {
  const cleanTitle = query
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const qLower = query.toLowerCase();
  const matchedPhoto = pickClosestDishPhoto(qLower);

  if (hasLiveGeminiKey()) {
    try {
      const prompt = `Create a practical, budget-friendly Indian hostel recipe specifically for "${cleanTitle}".
Available staples: ${pantryIds.join(', ') || 'onion, tomato, masalas, oil'}.
Equipment: ${equipment}. Dietary: ${dietary}.
Return ONLY valid JSON (no markdown fences):
{
  "title": "${cleanTitle} (Hostel Style)",
  "hindiTitle": "Hindi name in Devanagari",
  "category": "Breakfast | Rice & Bowls | Curries & Sabzi | Street & Snacks | Indo-Chinese | Drinks & Sweets",
  "oneLiner": "1 concise appetizing sentence",
  "cookTimeMins": 12,
  "costPerServing": 40,
  "ingredients": [{ "id": "lowercase-id", "name": "Ingredient", "amount": 1, "unit": "cup", "scalable": true }],
  "steps": [{ "stepNumber": 1, "title": "Step title", "instruction": "Clear step", "timerSeconds": 180, "tip": "Hostel hack" }]
}`;
      const raw = await callGeminiText(prompt);
      if (raw) {
        const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
        return {
          id: `search-${Date.now()}`,
          title: parsed.title || `${cleanTitle} (Hostel Style)`,
          hindiTitle: parsed.hindiTitle || cleanTitle,
          category: parsed.category || 'Curries & Sabzi',
          image: matchedPhoto,
          themeColor: 'terracotta',
          dietary: /chicken|mutton|fish|prawn/.test(qLower)
            ? 'non-veg'
            : /egg|anda|omelet/.test(qLower)
            ? 'egg'
            : 'veg',
          equipment: equipment === 'all' ? ['induction', 'kettle'] : [equipment],
          prepTimeMins: 5,
          cookTimeMins: parsed.cookTimeMins || 12,
          costPerServing: parsed.costPerServing || 40,
          jugaadMeter: { level: 5, label: 'Custom Search 5/5' },
          presets: ['one-pot'],
          regionTag: [momPersona.id],
          baseServings: 1,
          isCustomCreated: true,
          description: `Custom hostel-friendly ${cleanTitle} recipe crafted for your setup.`,
          oneLiner: parsed.oneLiner || `Quick hostel-style ${cleanTitle} made with everyday pantry staples.`,
          annotations: [
            { position: 'top-left', label: cleanTitle, detail: 'Main base & aromatics', swapHint: 'Tap missing items below for swaps!' },
            { position: 'top-right', label: `${momPersona.name}’s Tip`, detail: momPersona.catchphrases[0], swapHint: 'Adjust spice to taste!' },
          ],
          ingredients: (parsed.ingredients || []).map((i) => ({
            ...i,
            id: (i.id || i.name || 'masalas').toLowerCase(),
            scalable: i.scalable ?? true,
          })),
          steps: (parsed.steps || []).map((s, idx) => ({
            stepNumber: s.stepNumber || idx + 1,
            title: s.title || `Step ${idx + 1}`,
            instruction: s.instruction,
            timerSeconds: s.timerSeconds || 180,
            tip: s.tip || momPersona.catchphrases[0],
          })),
        };
      }
    } catch {
      // Fall back cleanly to local culinary builder
    }
  }

  // Smart local culinary builder tailored to the searched dish type
  const isDrinkOrSweet = /coffee|tea|chai|lassi|shake|smoothie|juice|halwa|kheer|payasam|pudding/.test(qLower);
  const isNoodleOrPasta = /pasta|macaroni|noodle|maggi|spaghetti|ramen|hakka/.test(qLower);
  const isRiceDish = /rice|pulao|biryani|khichdi|tahri/.test(qLower);
  const isNonVeg = /chicken|mutton|fish|prawn|meat/.test(qLower);
  const isEgg = /egg|anda|omelet/.test(qLower);
  const isPaneer = /paneer/.test(qLower);

  let ingredients;
  let steps;
  let cost = 38;
  let cookMins = 12;

  if (isDrinkOrSweet) {
    cost = 28;
    cookMins = 6;
    ingredients = [
      { id: 'milk', name: 'Milk', amount: 1, unit: 'cup', scalable: true },
      { id: 'tea', name: 'Sugar / Sweetener', amount: 2, unit: 'tbsp', scalable: true },
      { id: 'butter', name: 'Ghee / Butter (for desserts)', amount: 1, unit: 'tbsp', scalable: true, optional: true },
      { id: 'peanuts', name: 'Crushed Nuts / Cardamom', amount: 1, unit: 'tbsp', scalable: true, optional: true },
    ];
    steps = [
      { stepNumber: 1, title: `Prep ${cleanTitle} Base`, instruction: `Combine milk/water, flavourings, and sugar in a pan, kettle, or shaker jar depending on whether ${cleanTitle} is served hot or chilled.`, timerSeconds: 180, tip: 'Use warm water to dissolve sugar and coffee/spices before adding milk!' },
      { stepNumber: 2, title: 'Finish & Garnish', instruction: `Simmer gently (if warm) or shake/chill with ice, then top with crushed nuts or cardamom.`, timerSeconds: 120, tip: `${momPersona.name} says: Enjoy it fresh!` },
    ];
  } else if (isNoodleOrPasta) {
    cost = 42;
    cookMins = 10;
    ingredients = [
      { id: 'maggi', name: `${cleanTitle} Base / Noodles / Pasta`, amount: 100, unit: 'g', scalable: true },
      { id: 'onion', name: 'Chopped Onion', amount: 0.5, unit: 'small', scalable: true },
      { id: 'tomato', name: 'Chopped Tomato / Ketchup', amount: 1, unit: 'small', scalable: true },
      { id: 'ginger-garlic', name: 'Chopped Garlic', amount: 1, unit: 'tsp', scalable: true },
      { id: 'butter', name: 'Butter or Oil', amount: 1, unit: 'tbsp', scalable: true },
      { id: 'cheese', name: 'Cheese Slice or Milk (optional)', amount: 1, unit: 'pc', scalable: true, optional: true },
      { id: 'masalas', name: 'Oregano / Pepper / Chilli Flakes', amount: 1, unit: 'tsp', scalable: true },
    ];
    steps = [
      { stepNumber: 1, title: 'Boil Until Al Dente', instruction: `Boil ${cleanTitle} base in salted water with 2 drops of oil for 5–7 mins until tender. Reserve 1/4 cup starchy cooking water.`, timerSeconds: 360, tip: 'Save those leftover pizza oregano & chilli-flake sachets for this!' },
      { stepNumber: 2, title: 'Sizzle Garlic & Toss Sauce', instruction: `Sauté garlic, onion, and tomato/sauces in butter for 2 mins. Toss in boiled noodles/pasta + reserved water + cheese/milk until glossy!`, timerSeconds: 180, tip: 'A splash of milk + butter turns plain noodles creamy instantly.' },
    ];
  } else if (isRiceDish) {
    cost = 42;
    cookMins = 15;
    ingredients = [
      { id: 'rice', name: 'Basmati / Long-Grain Rice', amount: 0.75, unit: 'cup', scalable: true },
      { id: 'onion', name: 'Sliced Onion', amount: 1, unit: 'small', scalable: true },
      { id: 'tomato', name: 'Chopped Tomato', amount: 1, unit: 'small', scalable: true },
      { id: 'ginger-garlic', name: 'Ginger-Garlic Paste', amount: 1, unit: 'tsp', scalable: true },
      { id: 'masalas', name: 'Jeera, Haldi & Garam/Biryani Masala', amount: 1.5, unit: 'tsp', scalable: true },
      { id: 'butter', name: 'Ghee or Oil', amount: 1, unit: 'tbsp', scalable: true },
    ];
    steps = [
      { stepNumber: 1, title: 'Sauté Whole Aromatics', instruction: `Warm ghee/oil with jeera, onion, ginger-garlic, and tomato for 3 mins until fragrant. Stir in spices.`, timerSeconds: 180, tip: 'Soak rice 10 mins first for extra-long fluffy grains.' },
      { stepNumber: 2, title: `Simmer ${cleanTitle} One-Pot`, instruction: `Add washed rice + 1.5 cups hot water + salt. Cover on low heat for 12 mins until water absorbs, then fluff with a fork!`, timerSeconds: 720, tip: 'Serve hot with spiced curd or papad!' },
    ];
  } else {
    const heroProtein = isNonVeg
      ? { id: 'chicken', name: 'Boneless Chicken Cubes', amount: 150, unit: 'g', scalable: true }
      : isEgg
      ? { id: 'eggs', name: 'Eggs', amount: 2, unit: 'pcs', scalable: true }
      : isPaneer
      ? { id: 'paneer', name: 'Paneer Cubes', amount: 120, unit: 'g', scalable: true }
      : { id: 'potato', name: 'Diced Potato / Mixed Veggies', amount: 1.5, unit: 'cups', scalable: true };

    cost = isNonVeg ? 85 : isPaneer ? 68 : 34;
    ingredients = [
      heroProtein,
      { id: 'onion', name: 'Finely Chopped Onion', amount: 1, unit: 'small', scalable: true },
      { id: 'tomato', name: 'Chopped Tomato', amount: 1, unit: 'medium', scalable: true },
      { id: 'ginger-garlic', name: 'Ginger-Garlic Paste', amount: 1, unit: 'tsp', scalable: true },
      { id: 'masalas', name: 'Haldi, Chilli, Dhania & Garam Masala', amount: 1.5, unit: 'tsp', scalable: true },
      { id: 'oil', name: 'Cooking Oil or Butter', amount: 1.5, unit: 'tbsp', scalable: true },
    ];
    steps = [
      { stepNumber: 1, title: 'Cook Onion-Tomato Masala Base', instruction: `Sauté onion and ginger-garlic in oil/butter until golden. Add chopped tomatoes and masalas and cook 4 mins until soft and glossy.`, timerSeconds: 240, tip: 'Add 2 tbsp water if spices start sticking to the pan.' },
      { stepNumber: 2, title: `Simmer ${cleanTitle}`, instruction: `Fold in ${heroProtein.name.toLowerCase()} with 1/2 cup water and salt. Cover and simmer 6–8 mins until tender and well-coated!`, timerSeconds: 420, tip: 'Finish with lemon juice or kasuri methi and pair with rice or roti!' },
    ];
  }

  return {
    id: `custom-${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
    title: `${cleanTitle} (Hostel Style)`,
    hindiTitle: cleanTitle,
    category: isDrinkOrSweet
      ? 'Drinks & Sweets'
      : isNoodleOrPasta
      ? 'Indo-Chinese'
      : isRiceDish
      ? 'Rice & Bowls'
      : 'Curries & Sabzi',
    image: matchedPhoto,
    themeColor: 'terracotta',
    dietary: isNonVeg ? 'non-veg' : isEgg ? 'egg' : 'veg',
    equipment: ['induction', 'kettle'],
    prepTimeMins: 5,
    cookTimeMins: cookMins,
    costPerServing: cost,
    jugaadMeter: { level: 5, label: 'Instant Recipe 5/5' },
    presets: ['one-pot'],
    regionTag: [momPersona.id],
    baseServings: 1,
    isCustomCreated: true,
    description: `Quick, budget-friendly hostel version of ${cleanTitle} built with everyday pantry staples and smart swaps.`,
    oneLiner: `One-pot hostel ${cleanTitle} ready in ${cookMins + 5} minutes with instant pantry swaps.`,
    annotations: [
      { position: 'top-left', label: `${cleanTitle} Base`, detail: 'Built from hostel-friendly staples', swapHint: 'Check missing items below for swaps!' },
      { position: 'top-right', label: `${momPersona.name}’s Note`, detail: momPersona.catchphrases[0], swapHint: 'Serve steaming hot!' },
    ],
    ingredients,
    steps,
  };
}
export async function generateLiveAIRecipe(pantryIds, equipment, dietary, momPersona) {
  if (!hasLiveGeminiKey()) return null;

  const prompt = `Create 1 budget-friendly Indian hostel recipe using mostly: ${pantryIds.join(', ')}.
Dietary: ${dietary}. Equipment: ${equipment}.
Return ONLY valid JSON (no markdown fences) matching this exact shape:
{
  "title": "string",
  "hindiTitle": "string in Devanagari",
  "oneLiner": "short 1-sentence pitch",
  "cookTimeMins": 10,
  "costPerServing": 35,
  "ingredients": [{ "id": "lowercase-key", "name": "Name", "amount": 1, "unit": "cup", "scalable": true }],
  "steps": [{ "stepNumber": 1, "title": "Short title", "instruction": "Clear step", "timerSeconds": 120, "tip": "Hostel tip" }]
}`;

  const raw = await callGeminiText(prompt);
  if (!raw) return null;

  const cleaned = raw.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned);

  return {
    id: `ai-${Date.now()}`,
    title: parsed.title || 'AI Hostel Special',
    hindiTitle: parsed.hindiTitle || 'हॉस्टल स्पेशल',
    themeColor: 'turmeric',
    dietary: dietary === 'veg' ? 'veg' : dietary === 'egg' ? 'egg' : 'non-veg',
    equipment: equipment === 'all' ? ['kettle', 'induction'] : [equipment],
    prepTimeMins: 4,
    cookTimeMins: parsed.cookTimeMins || 10,
    costPerServing: parsed.costPerServing || 35,
    jugaadMeter: { level: 5, label: 'AI Mom Special 5/5' },
    presets: ['broke', 'one-pot'],
    regionTag: [momPersona.id],
    image: './images/dishes/dal-khichdi.jpg',
    baseServings: 1,
    isAIGenerated: true,
    description: `${momPersona.name}'s custom AI hostel recipe generated just for your room shelf!`,
    oneLiner: parsed.oneLiner || 'Custom hostel creation from your exact pantry.',
    annotations: [
      {
        position: 'top-left',
        label: 'Your Room Ingredients',
        detail: 'Custom-built from your shelf',
        swapHint: 'Tap missing items for swaps!',
      },
      {
        position: 'top-right',
        label: `${momPersona.name}’s Touch`,
        detail: momPersona.catchphrases[0],
        swapHint: 'Serve hot!',
      },
    ],
    ingredients: (parsed.ingredients || []).map((i) => ({
      ...i,
      id: (i.id || i.name || 'masalas').toLowerCase(),
      scalable: i.scalable ?? true,
    })),
    steps: (parsed.steps || []).map((s, idx) => ({
      stepNumber: s.stepNumber || idx + 1,
      title: s.title || `Step ${idx + 1}`,
      instruction: s.instruction,
      timerSeconds: s.timerSeconds || 120,
      tip: s.tip || momPersona.catchphrases[0],
    })),
  };
}

async function callGeminiText(prompt) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    GEMINI_API_KEY
  )}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 600 },
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
}
