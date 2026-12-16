import React, { useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  X,
  RotateCcw,
  Sparkles,
  Users,
  Wallet,
  Zap,
  ChevronDown,
  ChevronUp,
  MapPin,
  LayoutGrid,
} from 'lucide-react';
import { PANTRY_STAPLES } from '../data/substitutions';
import { RECIPE_CATEGORIES } from '../data/recipes';
import {
  BUDGET_OPTIONS,
  EQUIPMENT_OPTIONS,
  STUDENT_PRESETS,
  REGION_FILTERS,
} from '../data/momPersonas';
import { DietaryDot } from './svg/ZineAccents';

export function PantryPanel({
  pantryIds,
  onTogglePantry,
  customItems,
  onAddCustomItem,
  onRemoveCustomItem,
  onClearPantry,
  dietary,
  onChangeDietary,
  servings,
  onChangeServings,
  equipment,
  onChangeEquipment,
  budget,
  onChangeBudget,
  category,
  onChangeCategory,
  region,
  onChangeRegion,
  groupBy,
  onChangeGroupBy,
  activePresets,
  onTogglePreset,
  searchQuery,
  onChangeSearchQuery,
  onBuildSearchedDish,
  hasGeminiKey,
  onGenerateAI,
  isGeneratingAI,
}) {
  const [ingredientSearch, setIngredientSearch] = useState('');
  const [showAllPantry, setShowAllPantry] = useState(true);

  const filteredStaples = PANTRY_STAPLES.filter((item) =>
    item.label.toLowerCase().includes(ingredientSearch.toLowerCase())
  );

  const handleAddCustomSubmit = (e) => {
    e.preventDefault();
    const val = ingredientSearch.trim();
    if (!val) return;
    const stapleMatch = PANTRY_STAPLES.find(
      (s) => s.label.toLowerCase() === val.toLowerCase() || s.id === val.toLowerCase()
    );
    if (stapleMatch) {
      if (!pantryIds.includes(stapleMatch.id)) {
        onTogglePantry(stapleMatch.id);
      }
    } else {
      onAddCustomItem(val);
    }
    setIngredientSearch('');
  };

  return (
    <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 mb-7 space-y-4 min-w-0">
      {/* Primary Dish Search + Category & Region Filters */}
      <div className="editorial-card p-4 space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder="Search any dish or craving (e.g. Rajma Chawal, Pav Bhaji, White Sauce Pasta, Egg Roll)..."
              className="w-full pl-10 pr-9 py-2.5 bg-cream/70 border border-ink/15 rounded-xl text-sm font-medium focus:outline-none focus:border-masala focus:bg-paper transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/45 hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {searchQuery.trim().length >= 2 && (
            <button
              type="button"
              onClick={() => onBuildSearchedDish(searchQuery.trim())}
              className="ui-btn bg-masala text-paper border-masala px-4 py-2.5 text-xs sm:text-sm flex items-center justify-center gap-1.5 shrink-0 hover:bg-masala/90"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate “{searchQuery.trim()}” Recipe</span>
            </button>
          )}
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {RECIPE_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeCategory(cat)}
                className={`ui-chip px-3.5 py-1.5 text-xs shrink-0 ${
                  active
                    ? 'bg-ink text-paper border-ink'
                    : 'bg-cream/70 text-ink/80 hover:bg-turmeric/25 hover:text-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Regional Filter + Organization Mode Switcher */}
        <div className="pt-2.5 border-t border-ink/10 space-y-2.5">
          {/* Regional Kitchen Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-ink/65 mr-1">
              <MapPin className="w-3.5 h-3.5 text-masala" /> Region:
            </span>
            {REGION_FILTERS.map((reg) => {
              const active = region === reg.id;
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => onChangeRegion(reg.id)}
                  className={`ui-chip px-2.5 py-1 text-[11px] ${
                    active
                      ? 'bg-terracotta text-paper border-terracotta font-semibold'
                      : 'bg-cream/70 text-ink/80 hover:bg-terracotta/20'
                  }`}
                >
                  {reg.label}
                </button>
              );
            })}
          </div>

          {/* Group By View Mode */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-ink/65 mr-1">
              <LayoutGrid className="w-3.5 h-3.5" /> Organize Menu By:
            </span>
            {[
              { id: 'dietary', label: 'Veg / Egg / Non-Veg' },
              { id: 'materials', label: 'Materials Present' },
              { id: 'regional', label: 'Regional Kitchen' },
            ].map((mode) => {
              const active = groupBy === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onChangeGroupBy(mode.id)}
                  className={`ui-btn px-2.5 py-1 text-[11px] ${
                    active
                      ? 'bg-ink text-paper border-ink'
                      : 'bg-paper text-ink/80 hover:bg-cream'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Student Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-ink/65 mr-1">
          Quick Filters:
        </span>
        {STUDENT_PRESETS.map((preset) => {
          const active = activePresets.includes(preset.id);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onTogglePreset(preset.id)}
              className={`ui-chip px-3 py-1.5 text-xs flex items-center gap-1.5 ${
                active
                  ? 'bg-turmeric/40 border-ink/50 text-ink font-semibold shadow-sm'
                  : 'bg-paper/90 text-ink/80 hover:bg-turmeric/20'
              }`}
            >
              <span>{preset.emoji}</span>
              <span>{preset.label}</span>
              {active && <X className="w-3.5 h-3.5 ml-0.5" />}
            </button>
          );
        })}
      </div>

      {/* Pantry & Dietary Preferences Card */}
      <div className="editorial-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          {/* Pantry Ingredient Filter/Add */}
          <div className="lg:col-span-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="pantry-ingredient-input"
                className="text-sm font-bold text-ink"
              >
                Materials in Room ({pantryIds.length + customItems.length})
              </label>
              <div className="flex items-center gap-3">
                {(pantryIds.length > 0 || customItems.length > 0) && (
                  <button
                    type="button"
                    onClick={onClearPantry}
                    className="text-xs font-semibold text-masala hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAllPantry((v) => !v)}
                  className="text-xs font-semibold text-ink/70 hover:text-ink flex items-center gap-0.5"
                >
                  <span>{showAllPantry ? 'Hide' : 'Show'}</span>
                  {showAllPantry ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
            <form onSubmit={handleAddCustomSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink/45" />
                <input
                  id="pantry-ingredient-input"
                  type="text"
                  value={ingredientSearch}
                  onChange={(e) => setIngredientSearch(e.target.value)}
                  placeholder="Filter or add material (e.g. Eggs, Paneer)..."
                  className="w-full pl-9 pr-3 py-2 bg-cream/70 border border-ink/15 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:border-masala focus:bg-paper"
                />
              </div>
              {ingredientSearch.trim() && (
                <button
                  type="submit"
                  className="ui-btn bg-turmeric/40 px-3 py-2 text-xs flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              )}
            </form>
          </div>

          {/* Strict Dietary Section Selector */}
          <div className="lg:col-span-5 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink/65 block">
              Dietary Section (Strict Separation)
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'all', label: 'All (3)', type: null },
                { id: 'veg', label: 'Veg', type: 'veg' },
                { id: 'egg', label: 'Egg', type: 'egg' },
                { id: 'non-veg', label: 'Non-Veg', type: 'non-veg' },
              ].map((opt) => {
                const active = dietary === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeDietary(opt.id)}
                    className={`ui-btn py-2 px-1.5 text-xs flex items-center justify-center gap-1 ${
                      active
                        ? 'bg-coriander/15 border-coriander text-ink'
                        : 'bg-paper text-ink/75 hover:bg-cream'
                    }`}
                  >
                    {opt.type && <DietaryDot type={opt.type} size="sm" />}
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Serving Stepper */}
          <div className="lg:col-span-3 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink/65 flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Servings (Live Scale)
            </span>
            <div className="flex items-center justify-between border border-ink/15 rounded-xl bg-cream/70 px-2 py-1">
              <button
                type="button"
                onClick={() => onChangeServings(Math.max(1, servings - 1))}
                disabled={servings <= 1}
                aria-label="Decrease servings"
                className="ui-btn bg-paper w-8 h-8 flex items-center justify-center"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-sm font-bold px-2">
                {servings === 6 ? '6+' : servings}{' '}
                <span className="text-xs font-medium text-ink/70">
                  {servings === 1 ? 'srv' : 'srvs'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => onChangeServings(Math.min(6, servings + 1))}
                disabled={servings >= 6}
                aria-label="Increase servings"
                className="ui-btn bg-paper w-8 h-8 flex items-center justify-center"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Staple Chips */}
        {showAllPantry && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {filteredStaples.map((item) => {
              const selected = pantryIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTogglePantry(item.id)}
                  className={`ui-chip px-2.5 py-1 text-xs flex items-center gap-1.5 ${
                    selected
                      ? 'bg-coriander text-paper border-coriander'
                      : 'bg-cream/65 hover:bg-turmeric/25 text-ink/85'
                  }`}
                >
                  <span>{item.emoji}</span>
                  <span>{item.label}</span>
                  {selected && <span className="text-[10px] font-bold">✓</span>}
                </button>
              );
            })}

            {customItems.map((cItem) => (
              <button
                key={cItem}
                type="button"
                onClick={() => onRemoveCustomItem(cItem)}
                className="ui-chip px-2.5 py-1 text-xs flex items-center gap-1.5 bg-terracotta/25 border-terracotta text-ink"
              >
                <span>{cItem}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
          </div>
        )}

        {/* Equipment + Budget + AI Bar */}
        <div className="pt-3 border-t border-ink/10 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
          <div className="md:col-span-7 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink/65 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> Cooking Equipment
            </span>
            <div className="flex flex-wrap gap-1.5">
              {EQUIPMENT_OPTIONS.map((eq) => {
                const active = equipment === eq.id;
                return (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => onChangeEquipment(eq.id)}
                    className={`ui-btn px-2.5 py-1 text-xs flex items-center gap-1 ${
                      active
                        ? 'bg-turmeric/40 border-ink/40 text-ink'
                        : 'bg-paper text-ink/75 hover:bg-cream'
                    }`}
                  >
                    <span>{eq.emoji}</span>
                    <span>{eq.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-5 flex flex-wrap items-end justify-between gap-2">
            <div className="space-y-1.5 flex-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink/65 flex items-center gap-1">
                <Wallet className="w-3.5 h-3.5" /> Budget / Plate
              </span>
              <div className="flex gap-1.5">
                {BUDGET_OPTIONS.map((b) => {
                  const active = budget === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onChangeBudget(b.id)}
                      className={`ui-btn px-2.5 py-1 text-xs flex-1 ${
                        active
                          ? 'bg-ink text-paper border-ink'
                          : 'bg-paper text-ink/75 hover:bg-cream'
                      }`}
                    >
                      {b.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {hasGeminiKey && (
              <button
                type="button"
                onClick={onGenerateAI}
                disabled={isGeneratingAI}
                className="ui-btn bg-masala text-paper border-masala px-3 py-1.5 text-xs flex items-center gap-1 shrink-0"
                title="Generate live AI recipe from your pantry"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isGeneratingAI ? 'Creating...' : 'AI Idea'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
