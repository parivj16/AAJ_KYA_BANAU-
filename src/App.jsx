import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { MOM_PERSONAS } from './data/momPersonas';
import { RECIPES } from './data/recipes';
import {
  matchRecipes,
  askMomAssistant,
  hasLiveGeminiKey,
  generateLiveAIRecipe,
  buildAnyDishRecipe,
} from './services/recipeService';
import { useSpeechEngine } from './hooks/useSpeechEngine';
import { HeroSection } from './components/HeroSection';
import { PantryPanel } from './components/PantryPanel';
import { RecipeGrid } from './components/RecipeGrid';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { CookingModeView } from './components/CookingModeView';
import { MomAssistantWidget } from './components/MomAssistantWidget';

const STORAGE_MOM_KEY = 'aaj-kya-banau-mom-id';
const STORAGE_LANG_KEY = 'aaj-kya-banau-lang';

function KitchenAmbienceBg() {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Warm beige-brown base */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#EFE3D0] via-[#E8D7BF] to-[#DEC7A9]" />

      {/* Softly blurred, gently drifting real Desi Indian kitchen backdrop */}
      <img
        src="./images/kitchen-bg.jpg"
        alt=""
        className="w-full h-full object-cover blur-[12px] opacity-[0.22] animate-kitchen-drift"
      />

      {/* Warm spice-amber ambient glow */}
      <div className="absolute -top-24 -right-24 w-[460px] h-[460px] rounded-full bg-[#C87D4B]/25 blur-[90px] animate-warm-glow" />
      <div className="absolute -bottom-32 -left-24 w-[480px] h-[480px] rounded-full bg-[#E2A642]/20 blur-[100px] animate-warm-glow" />

      {/* Warm translucent beige wash keeping text and cards crisp */}
      <div className="absolute inset-0 bg-[#EFE3D0]/55" />
    </div>
  );
}

export default function App() {
  const [selectedMomId, setSelectedMomId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_MOM_KEY) || 'mataji';
    } catch {
      return 'mataji';
    }
  });
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_LANG_KEY) || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MOM_KEY, selectedMomId);
    } catch {
      // ignore
    }
  }, [selectedMomId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  const selectedMom = useMemo(
    () => MOM_PERSONAS.find((m) => m.id === selectedMomId) || MOM_PERSONAS[0],
    [selectedMomId]
  );

  // Pantry & Filter State
  const [pantryIds, setPantryIds] = useState(['onion', 'potato', 'masalas']);
  const [customItems, setCustomItems] = useState([]);
  const [dietary, setDietary] = useState('all'); // 'all' shows Veg / Eggetarian / Non-Veg sections strictly separated
  const [servings, setServings] = useState(1);
  const [equipment, setEquipment] = useState('all');
  const [budget, setBudget] = useState('all');
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState('all');
  const [groupBy, setGroupBy] = useState('dietary'); // 'dietary' | 'materials' | 'regional'
  const [activePresets, setActivePresets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [extraRecipes, setExtraRecipes] = useState([]);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isBuildingCustom, setIsBuildingCustom] = useState(false);

  // Detail & Cooking Mode State
  const [detailRecipe, setDetailRecipe] = useState(null);
  const [cookingRecipe, setCookingRecipe] = useState(null);
  const [cookingStepIdx, setCookingStepIdx] = useState(0);
  const [timerTriggerSignal, setTimerTriggerSignal] = useState(0);

  // Assistant State
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [momMood, setMomMood] = useState('idle');
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'mom',
      momName: selectedMom.name,
      text: selectedMom.replies[language].onGreeting,
    },
  ]);

  const geminiEnabled = hasLiveGeminiKey();

  const matchedRecipes = useMemo(
    () =>
      matchRecipes({
        pantryIds,
        customItems,
        dietary,
        equipment,
        budget,
        category,
        region,
        activePresets,
        selectedMomId,
        searchQuery,
        extraRecipes,
      }),
    [
      pantryIds,
      customItems,
      dietary,
      equipment,
      budget,
      category,
      region,
      activePresets,
      selectedMomId,
      searchQuery,
      extraRecipes,
    ]
  );

  const activeDetailRecipe = useMemo(() => {
    if (!detailRecipe) return null;
    return matchedRecipes.find((r) => r.id === detailRecipe.id) || detailRecipe;
  }, [detailRecipe, matchedRecipes]);

  const appendMomMessage = useCallback(
    (text, mood = 'teaching', shouldSpeak = true) => {
      setMomMood(mood);
      setMessages((prev) => [
        ...prev,
        {
          id: `mom-${Date.now()}-${Math.random()}`,
          sender: 'mom',
          momName: selectedMom.name,
          text,
        },
      ]);
      if (shouldSpeak) {
        speechSpeakRef.current?.(text);
      }
      setTimeout(() => {
        setMomMood((curr) => (curr === mood ? 'idle' : curr));
      }, 4500);
    },
    [selectedMom.name]
  );

  const handleUserCommand = useCallback(
    async (rawText) => {
      const text = rawText.trim();
      if (!text) return;

      setMessages((prev) => [
        ...prev,
        { id: `user-${Date.now()}`, sender: 'user', text },
      ]);

      const lower = text.toLowerCase();

      if (cookingRecipe) {
        if (lower.includes('next step') || lower === 'next') {
          const nextIdx = Math.min(cookingRecipe.steps.length - 1, cookingStepIdx + 1);
          setCookingStepIdx(nextIdx);
          const step = cookingRecipe.steps[nextIdx];
          const reply = selectedMom.replies[language].onStepStart(step.title);
          appendMomMessage(`${reply} ${step.instruction}`, 'teaching');
          return;
        }
        if (lower.includes('previous') || lower.includes('back')) {
          const prevIdx = Math.max(0, cookingStepIdx - 1);
          setCookingStepIdx(prevIdx);
          const step = cookingRecipe.steps[prevIdx];
          appendMomMessage(`Going back: ${step.title}. ${step.instruction}`, 'teaching');
          return;
        }
        if (lower.includes('repeat')) {
          const step = cookingRecipe.steps[cookingStepIdx];
          appendMomMessage(`Step ${step.stepNumber}: ${step.instruction}`, 'teaching');
          return;
        }
        if (lower.includes('start timer') || lower.includes('timer')) {
          const step = cookingRecipe.steps[cookingStepIdx];
          if (step?.timerSeconds) {
            setTimerTriggerSignal((s) => s + 1);
            appendMomMessage(
              `Timer started for ${Math.ceil(step.timerSeconds / 60)} minutes!`,
              'teaching'
            );
          } else {
            appendMomMessage('This step has no fixed timer — go by colour and aroma.', 'idle');
          }
          return;
        }
      }

      const reply = await askMomAssistant({
        question: text,
        momPersona: selectedMom,
        language,
        activeRecipe: cookingRecipe || activeDetailRecipe,
        pantryIds: [...pantryIds, ...customItems],
      });
      appendMomMessage(reply, 'teaching');
    },
    [
      cookingRecipe,
      cookingStepIdx,
      selectedMom,
      language,
      activeDetailRecipe,
      pantryIds,
      customItems,
      appendMomMessage,
    ]
  );

  const speech = useSpeechEngine({
    voiceConfig: selectedMom.voiceConfig,
    muted,
    onCommand: handleUserCommand,
  });

  const speechSpeakRef = React.useRef(speech.speak);
  useEffect(() => {
    speechSpeakRef.current = speech.speak;
  }, [speech.speak]);

  const handleSelectMom = (momId) => {
    setSelectedMomId(momId);
    const nextMom = MOM_PERSONAS.find((m) => m.id === momId) || MOM_PERSONAS[0];
    const greeting = nextMom.replies[language].onGreeting;
    setMomMood('teaching');
    setMessages((prev) => [
      ...prev,
      {
        id: `switch-${Date.now()}`,
        sender: 'mom',
        momName: nextMom.name,
        text: greeting,
      },
    ]);
    if (!muted) {
      speech.speak(greeting);
    }
    setTimeout(() => setMomMood('idle'), 3500);
  };

  const handleToggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'));
  };

  const handleTogglePantry = (id) => {
    setPantryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCustomItem = (item) => {
    setCustomItems((prev) =>
      prev.some((i) => i.toLowerCase() === item.toLowerCase()) ? prev : [...prev, item]
    );
  };

  const handleTogglePreset = (presetId) => {
    setActivePresets((prev) =>
      prev.includes(presetId) ? prev.filter((p) => p !== presetId) : [...prev, presetId]
    );
  };

  const handleSurpriseMe = () => {
    const pool = matchedRecipes.length > 0 ? matchedRecipes : RECIPES;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * Math.min(pool.length, 8))];
    setDetailRecipe(pick);
    appendMomMessage(
      `Try ${pick.title} — ready in ${pick.prepTimeMins + pick.cookTimeMins} mins for ₹${pick.costPerServing}.`,
      'teaching',
      false
    );
  };

  const handleBuildSearchedDish = async (query) => {
    if (!query || isBuildingCustom) return;
    setIsBuildingCustom(true);
    try {
      const built = await buildAnyDishRecipe(
        query,
        [...pantryIds, ...customItems],
        equipment,
        dietary,
        selectedMom
      );
      if (built) {
        setExtraRecipes((prev) => [built, ...prev]);
        setCategory('All');
        setRegion('all');
        if (dietary !== 'all' && built.dietary !== dietary) {
          setDietary('all');
        }
        setDetailRecipe(built);
        appendMomMessage(
          `Here is your hostel recipe for ${built.title}! Check the missing swaps inside.`,
          'teaching',
          false
        );
      }
    } finally {
      setIsBuildingCustom(false);
    }
  };

  const handleStartCooking = (recipe) => {
    setDetailRecipe(null);
    setCookingRecipe(recipe);
    setCookingStepIdx(0);
    const firstStep = recipe.steps[0];
    if (firstStep) {
      appendMomMessage(
        selectedMom.replies[language].onStepStart(firstStep.title),
        'teaching'
      );
    }
  };

  const handleMomCookingEvent = useCallback(
    (eventType, payload) => {
      if (eventType === 'timerDone') {
        appendMomMessage(selectedMom.replies[language].onTimerDone, 'alert');
      } else if (eventType === 'stepStart' && payload?.step) {
        appendMomMessage(
          selectedMom.replies[language].onStepStart(payload.step.title),
          'teaching'
        );
      } else if (eventType === 'substitute' && payload) {
        appendMomMessage(
          selectedMom.replies[language].onSubstituteSuggested(payload.orig, payload.sub),
          'teaching'
        );
      } else if (eventType === 'recipeComplete') {
        appendMomMessage(selectedMom.replies[language].onRecipeComplete, 'teaching');
      }
    },
    [selectedMom, language, appendMomMessage]
  );

  const handleAskMomSwap = (orig, sub) => {
    setAssistantOpen(true);
    appendMomMessage(
      selectedMom.replies[language].onSubstituteSuggested(orig, sub),
      'teaching'
    );
  };

  const handleGenerateAI = async () => {
    if (!geminiEnabled || isGeneratingAI) return;
    setIsGeneratingAI(true);
    try {
      const aiRecipe = await generateLiveAIRecipe(
        [...pantryIds, ...customItems],
        equipment,
        dietary,
        selectedMom
      );
      if (aiRecipe) {
        setExtraRecipes((prev) => [aiRecipe, ...prev]);
        setDetailRecipe(aiRecipe);
        appendMomMessage(
          `I created a custom recipe for your pantry: ${aiRecipe.title}.`,
          'teaching'
        );
      }
    } catch {
      appendMomMessage(
        'Could not reach Gemini right now — showing our local hostel recipes instead.',
        'alert'
      );
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden relative">
      <KitchenAmbienceBg />

      {!cookingRecipe && (
        <>
          <HeroSection
            selectedMom={selectedMom}
            onSelectMom={handleSelectMom}
            momMood={speech.isListening ? 'listening' : speech.isSpeaking ? 'teaching' : momMood}
            language={language}
            onToggleLanguage={handleToggleLanguage}
            muted={muted}
            onToggleMute={() => {
              if (!muted) speech.stopSpeaking();
              setMuted((m) => !m);
            }}
            onOpenAssistant={() => setAssistantOpen(true)}
            onSurpriseMe={handleSurpriseMe}
            hasGeminiKey={geminiEnabled}
            totalRecipesCount={RECIPES.length + extraRecipes.length}
          />

          <PantryPanel
            pantryIds={pantryIds}
            onTogglePantry={handleTogglePantry}
            customItems={customItems}
            onAddCustomItem={handleAddCustomItem}
            onRemoveCustomItem={(item) =>
              setCustomItems((prev) => prev.filter((i) => i !== item))
            }
            onClearPantry={() => {
              setPantryIds([]);
              setCustomItems([]);
            }}
            dietary={dietary}
            onChangeDietary={setDietary}
            servings={servings}
            onChangeServings={setServings}
            equipment={equipment}
            onChangeEquipment={setEquipment}
            budget={budget}
            onChangeBudget={setBudget}
            category={category}
            onChangeCategory={setCategory}
            region={region}
            onChangeRegion={setRegion}
            groupBy={groupBy}
            onChangeGroupBy={setGroupBy}
            activePresets={activePresets}
            onTogglePreset={handleTogglePreset}
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            onBuildSearchedDish={handleBuildSearchedDish}
            hasGeminiKey={geminiEnabled}
            onGenerateAI={handleGenerateAI}
            isGeneratingAI={isGeneratingAI}
          />

          <RecipeGrid
            recipes={matchedRecipes}
            selectedMom={selectedMom}
            servings={servings}
            hasPantryFilter={pantryIds.length + customItems.length > 0}
            groupBy={groupBy}
            searchQuery={searchQuery}
            isBuildingCustom={isBuildingCustom}
            onBuildSearchedDish={handleBuildSearchedDish}
            onSelectRecipe={setDetailRecipe}
            onStartCooking={handleStartCooking}
            onResetFilters={() => {
              setEquipment('all');
              setBudget('all');
              setCategory('All');
              setRegion('all');
              setActivePresets([]);
              setSearchQuery('');
              setDietary('all');
            }}
          />
        </>
      )}

      {activeDetailRecipe && !cookingRecipe && (
        <RecipeDetailModal
          recipe={activeDetailRecipe}
          servings={servings}
          onChangeServings={setServings}
          pantryIds={pantryIds}
          customItems={customItems}
          selectedMom={selectedMom}
          onClose={() => setDetailRecipe(null)}
          onStartCooking={handleStartCooking}
          onAskMomSwap={handleAskMomSwap}
        />
      )}

      {cookingRecipe && (
        <CookingModeView
          recipe={cookingRecipe}
          servings={servings}
          selectedMom={selectedMom}
          momMood={speech.isListening ? 'listening' : speech.isSpeaking ? 'teaching' : momMood}
          language={language}
          currentStepIndex={cookingStepIdx}
          onChangeStepIndex={setCookingStepIdx}
          timerTriggerSignal={timerTriggerSignal}
          onMomEvent={handleMomCookingEvent}
          onExit={() => setCookingRecipe(null)}
        />
      )}

      <MomAssistantWidget
        isOpen={assistantOpen}
        onToggleOpen={() => setAssistantOpen((o) => !o)}
        selectedMom={selectedMom}
        onSelectMom={handleSelectMom}
        momMood={momMood}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        muted={muted}
        onToggleMute={() => {
          if (!muted) speech.stopSpeaking();
          setMuted((m) => !m);
        }}
        messages={messages}
        onSendMessage={handleUserCommand}
        onSpeakMessage={(text) => speech.speak(text)}
        isListening={speech.isListening}
        isSpeaking={speech.isSpeaking}
        interimTranscript={speech.interimTranscript}
        activeVoiceLabel={speech.activeVoiceLabel}
        speechSupported={speech.speechSupported}
        onToggleMic={speech.toggleListening}
        cookingModeActive={Boolean(cookingRecipe)}
      />
    </div>
  );
}
