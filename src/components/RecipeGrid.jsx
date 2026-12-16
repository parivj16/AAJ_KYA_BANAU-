import React from 'react';
import { Clock, Sparkles, ArrowRight, CheckCircle2, AlertCircle, Search } from 'lucide-react';
import { PANTRY_STAPLES } from '../data/substitutions';
import { MOM_PERSONAS } from '../data/momPersonas';
import { DietaryDot } from './svg/ZineAccents';

const STAPLE_SHORT_LABEL = Object.fromEntries(
  PANTRY_STAPLES.map((s) => {
    const clean = s.label.replace(/\s*\(.*?\)/g, '').trim();
    const override = {
      masalas: 'Masalas',
      oil: 'Oil',
      'green-chilli': 'Green Chilli',
      'ginger-garlic': 'Ginger-Garlic',
      'mustard-oil': 'Mustard Oil',
      tea: 'Chai',
      cheese: 'Cheese',
      maggi: 'Maggi',
      rava: 'Suji',
      chickpeas: 'Chole',
    }[s.id];
    return [s.id, override || clean];
  })
);

function getShortIngredientName(ing) {
  if (STAPLE_SHORT_LABEL[ing.id]) return STAPLE_SHORT_LABEL[ing.id];
  return ing.name
    .replace(/^(Finely |Roughly )?(Chopped|Boiled|Sliced|Crushed|Slit|Crumbled|Fresh|Raw|Thick|Ripe|Small|Medium)\s+/i, '')
    .split('(')[0]
    .trim();
}

const EQUIPMENT_LABELS = {
  kettle: '⚡ Kettle',
  induction: '🔥 Induction',
  microwave: '📦 Microwave',
  'no-cook': '🥗 No-Cook',
};

const REGION_DISPLAY = {
  amma: { title: 'Karnataka / South Indian Kitchen', subtitle: 'Curated with Amma — sasive, karibevu, idli-vada & soothing rice bowls' },
  bebe: { title: 'Punjab & North Dhaba Kitchen', subtitle: 'Curated with Bebe — hearty chole, parathas, butter & bold tadkas' },
  aai: { title: 'Maharashtra Kitchen', subtitle: 'Curated with Aai — kolhapuri misal, kanda poha, vada pav & varan-bhaat' },
  baa: { title: 'Gujarat Kitchen', subtitle: 'Curated with Baa — khatta-meetha khichdi thali, khaman & quick snacks' },
  maasa: { title: 'Rajasthan Kitchen', subtitle: 'Curated with Maasa — dal baati, papad sabzi & spiced besan specials' },
  ma: { title: 'Assam & Northeast Kitchen', subtitle: 'Curated with Ma — comforting alu pitika, masoor dal & mustard-oil classics' },
  mataji: { title: 'All-India Hostel & Comfort Classics', subtitle: 'Curated with Mataji — paneer makhani, late-night Maggi, rolls & everyday favourites' },
};

function RecipeCard({
  recipe,
  index,
  selectedMom,
  servings,
  hasPantryFilter,
  onSelectRecipe,
  onStartCooking,
}) {
  const scaledTotalCost = Math.round(recipe.costPerServing * servings);
  const primaryRegionId = recipe.regionTag?.[0];
  const primaryMom = MOM_PERSONAS.find((m) => m.id === primaryRegionId);

  return (
    <article
      onClick={() => onSelectRecipe(recipe)}
      className="group editorial-card-interactive flex flex-col justify-between overflow-hidden"
    >
      {/* Full-bleed Real Food Photography Hero */}
      <div className="relative w-full aspect-[4/3] overflow-hidden border-b border-ink/10 bg-ink/5">
        <img
          src={recipe.image}
          alt={recipe.title}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 block"
          loading={index < 6 ? 'eager' : 'lazy'}
        />

        {/* Top-right Mom Comfort Pick / Custom / Region Pill */}
        {(recipe.isMomComfort || recipe.isAIGenerated || recipe.isCustomCreated || primaryMom) && (
          <div className="absolute top-2.5 right-2.5 bg-paper/95 backdrop-blur-sm border border-ink/15 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-sm flex items-center gap-1 text-ink">
            {recipe.isMomComfort || recipe.isAIGenerated || recipe.isCustomCreated ? (
              <>
                <Sparkles className="w-3 h-3 text-masala" />
                <span>
                  {recipe.isAIGenerated || recipe.isCustomCreated
                    ? 'Custom Recipe'
                    : `${selectedMom.name}’s Pick`}
                </span>
              </>
            ) : (
              <span>{primaryMom.region}</span>
            )}
          </div>
        )}

        {/* Top-left Match % Badge */}
        {hasPantryFilter && (
          <div
            className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold shadow-sm ${
              recipe.matchPercent >= 75
                ? 'bg-coriander text-paper border-coriander'
                : recipe.matchPercent >= 45
                ? 'bg-turmeric text-ink border-ink/20'
                : 'bg-paper text-ink border-ink/15'
            }`}
          >
            {recipe.matchPercent}% Match
          </div>
        )}

        {/* Bottom-right Cost Pill */}
        <div className="absolute bottom-2.5 right-2.5 bg-paper/95 backdrop-blur-sm border border-ink/15 rounded-lg px-2.5 py-0.5 text-xs font-bold shadow-sm text-ink">
          ₹{recipe.costPerServing}/plate
          {servings > 1 && (
            <span className="text-ink/70 font-medium"> (₹{scaledTotalCost})</span>
          )}
        </div>
      </div>

      {/* Clean Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-masala mb-0.5">
                <span>{recipe.category}</span>
                {recipe.hindiTitle && (
                  <>
                    <span className="text-ink/30">·</span>
                    <span className="text-ink/60">{recipe.hindiTitle}</span>
                  </>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-bold leading-snug text-ink">
                {recipe.title}
              </h3>
            </div>
            <DietaryDot type={recipe.dietary} />
          </div>

          <p className="text-xs text-ink/75 leading-relaxed line-clamp-2">
            {recipe.oneLiner}
          </p>

          {/* Cook Time + Equipment + Region Tag */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-ink/80">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-cream border border-ink/10 rounded-md">
              <Clock className="w-3 h-3 text-masala" /> {recipe.prepTimeMins + recipe.cookTimeMins}m
            </span>
            <span className="px-2 py-0.5 bg-cream border border-ink/10 rounded-md">
              {EQUIPMENT_LABELS[recipe.equipment[0]] || recipe.equipment[0]}
            </span>
            <span className="px-2 py-0.5 bg-cream border border-ink/10 rounded-md">
              {recipe.jugaadMeter.label}
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {/* In Your Room vs Missing Split */}
          {hasPantryFilter && (
            <div className="pt-2.5 border-t border-ink/10 space-y-1 text-xs">
              <div className="flex items-center gap-1.5 text-coriander font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  Have ({recipe.inRoom.length}):{' '}
                  {recipe.inRoom.map(getShortIngredientName).join(', ') || 'None yet'}
                </span>
              </div>
              {recipe.missing.length > 0 && (
                <div className="flex items-center gap-1.5 text-masala font-semibold">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Missing ({recipe.missing.length}):{' '}
                    {recipe.missing.map(getShortIngredientName).join(', ')} — Swaps ready
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectRecipe(recipe);
              }}
              className="ui-btn bg-cream/80 hover:bg-cream flex-1 py-2 px-2.5 text-xs text-ink"
            >
              Recipe &amp; Swaps
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStartCooking(recipe);
              }}
              className="ui-btn bg-masala text-paper border-masala hover:bg-masala/90 py-2 px-3.5 text-xs flex items-center gap-1"
            >
              <span>Cook</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function RecipeGrid({
  recipes,
  selectedMom,
  servings,
  hasPantryFilter,
  groupBy,
  searchQuery,
  isBuildingCustom,
  onBuildSearchedDish,
  onSelectRecipe,
  onStartCooking,
  onResetFilters,
}) {
  if (recipes.length === 0) {
    const trimmedSearch = searchQuery.trim();
    return (
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 pb-20 min-w-0">
        <div className="editorial-card p-8 text-center space-y-4">
          {trimmedSearch.length >= 2 ? (
            <>
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-turmeric/25 text-masala mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-poster text-2xl font-bold text-ink">
                Need a hostel recipe for “{trimmedSearch}”?
              </h3>
              <p className="text-sm text-ink/75 max-w-md mx-auto">
                We can generate a tailored hostel-friendly recipe for{' '}
                <strong>{trimmedSearch}</strong> with smart substitutions and step timers right now.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={isBuildingCustom}
                  onClick={() => onBuildSearchedDish(trimmedSearch)}
                  className="ui-btn bg-masala text-paper border-masala px-5 py-2.5 text-sm inline-flex items-center gap-2 hover:bg-masala/90"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isBuildingCustom
                      ? 'Building recipe...'
                      : `Get “${trimmedSearch}” Hostel Recipe`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="ui-btn bg-paper text-ink px-5 py-2.5 text-sm"
                >
                  Reset Filters
                </button>
              </div>
            </>
          ) : (
            <>
              <h3 className="font-poster text-2xl font-bold text-ink">
                No recipes match those active filters
              </h3>
              <p className="text-sm text-ink/75 max-w-md mx-auto">
                Try relaxing your region, dietary, equipment, or budget filter to see all dishes.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="ui-btn bg-turmeric/35 text-ink px-5 py-2.5 text-sm inline-flex items-center gap-2"
              >
                Show All Recipes
              </button>
            </>
          )}
        </div>
      </section>
    );
  }

  // Build clearly separated sections depending on active Group mode
  let sections = [];

  if (groupBy === 'materials') {
    const readyNow = recipes.filter((r) => r.matchPercent >= 50);
    const needFew = recipes.filter((r) => r.matchPercent >= 25 && r.matchPercent < 50);
    const exploreMore = recipes.filter((r) => r.matchPercent < 25);

    sections = [
      {
        id: 'mat-ready',
        title: hasPantryFilter
          ? 'Ready with Your Room Materials (50%+ Match)'
          : 'All Hostel Dishes (Select Materials Above to Match)',
        subtitle: hasPantryFilter
          ? 'Highest match with ingredients you already selected.'
          : 'Tap staples in Materials in Room to rank dishes automatically.',
        badge: `${readyNow.length}`,
        accent: 'border-coriander/40 bg-coriander/10 text-coriander',
        items: readyNow,
      },
      {
        id: 'mat-few',
        title: 'Almost Ready — Just 1–2 Swaps Needed (25–49% Match)',
        subtitle: 'Each missing item comes with a quick hostel substitute.',
        badge: `${needFew.length}`,
        accent: 'border-turmeric/60 bg-turmeric/20 text-ink',
        items: needFew,
      },
      {
        id: 'mat-more',
        title: 'Needs More Groceries (< 25% Match)',
        subtitle: 'Save for your next hostel grocery run.',
        badge: `${exploreMore.length}`,
        accent: 'border-ink/20 bg-paper text-ink/75',
        items: exploreMore,
      },
    ].filter((s) => s.items.length > 0);
  } else if (groupBy === 'regional') {
    const regionOrder = [
      selectedMom.id,
      'amma',
      'bebe',
      'aai',
      'baa',
      'maasa',
      'ma',
      'mataji',
    ].filter((id, idx, arr) => arr.indexOf(id) === idx);

    sections = regionOrder
      .map((regId) => {
        const meta = REGION_DISPLAY[regId] || { title: regId, subtitle: '' };
        const items = recipes.filter((r) => (r.regionTag?.[0] || 'mataji') === regId);
        return {
          id: `reg-${regId}`,
          title: meta.title,
          subtitle: meta.subtitle,
          badge: `${items.length}`,
          accent:
            regId === selectedMom.id
              ? 'border-masala/40 bg-masala/10 text-masala'
              : 'border-ink/20 bg-paper text-ink',
          items,
        };
      })
      .filter((s) => s.items.length > 0);
  } else {
    // Default: Strict Veg / Eggetarian / Non-Veg Sections (sorted by Materials Present inside each!)
    const vegList = recipes.filter((r) => r.dietary === 'veg');
    const eggList = recipes.filter((r) => r.dietary === 'egg');
    const nonVegList = recipes.filter((r) => r.dietary === 'non-veg');

    sections = [
      {
        id: 'sec-veg',
        title: 'Vegetarian Section',
        subtitle: '100% vegetarian hostel dishes, sorted by materials in your room.',
        dietaryDot: 'veg',
        badge: `${vegList.length}`,
        accent: 'border-coriander/40 bg-coriander/10 text-coriander',
        items: vegList,
      },
      {
        id: 'sec-egg',
        title: 'Eggetarian Section',
        subtitle: 'High-protein egg specials — kettle-friendly & quick pan recipes.',
        dietaryDot: 'egg',
        badge: `${eggList.length}`,
        accent: 'border-turmeric/60 bg-turmeric/20 text-ink',
        items: eggList,
      },
      {
        id: 'sec-nonveg',
        title: 'Non-Vegetarian Section',
        subtitle: 'Hearty chicken dishes & quick one-pot hostel feasts.',
        dietaryDot: 'non-veg',
        badge: `${nonVegList.length}`,
        accent: 'border-masala/40 bg-masala/10 text-masala',
        items: nonVegList,
      },
    ].filter((s) => s.items.length > 0);
  }

  return (
    <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 pb-24 min-w-0 space-y-10">
      {/* Top Menu Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-poster text-2xl font-bold flex items-center gap-2.5 text-ink">
            <span>Hostel Menu</span>
            <span className="text-xs font-semibold font-body bg-paper/90 border border-ink/15 text-ink/80 rounded-full px-2.5 py-0.5">
              {recipes.length} dishes across {sections.length} section{sections.length > 1 ? 's' : ''}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-ink/75 mt-0.5">
            {hasPantryFilter
              ? 'Each section is sorted by materials present in your room.'
              : `Featuring ${selectedMom.name}’s ${selectedMom.region} picks first.`}
          </p>
        </div>

        {searchQuery.trim().length >= 2 && (
          <button
            type="button"
            disabled={isBuildingCustom}
            onClick={() => onBuildSearchedDish(searchQuery.trim())}
            className="ui-btn bg-paper text-masala border-masala/40 px-3.5 py-1.5 text-xs flex items-center gap-1.5 hover:bg-masala/5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {isBuildingCustom
                ? 'Creating...'
                : `Create custom “${searchQuery.trim()}” recipe`}
            </span>
          </button>
        )}
      </div>

      {/* Separated Sections */}
      {sections.map((section) => (
        <div key={section.id} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-ink/15">
            <div className="flex items-center gap-2.5">
              {section.dietaryDot && <DietaryDot type={section.dietaryDot} />}
              <div>
                <h3 className="font-poster text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
                  <span>{section.title}</span>
                  <span
                    className={`text-xs font-body font-bold px-2.5 py-0.5 rounded-full border ${section.accent}`}
                  >
                    {section.badge}
                  </span>
                </h3>
                {section.subtitle && (
                  <p className="text-xs text-ink/70 mt-0.5">{section.subtitle}</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {section.items.map((recipe, index) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                index={index}
                selectedMom={selectedMom}
                servings={servings}
                hasPantryFilter={hasPantryFilter}
                onSelectRecipe={onSelectRecipe}
                onStartCooking={onStartCooking}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
