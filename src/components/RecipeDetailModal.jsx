import React from 'react';
import {
  X,
  Clock,
  Plus,
  Minus,
  Play,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { DishBreakdownPhoto } from './DishBreakdownPhoto';
import { DietaryDot } from './svg/ZineAccents';
import { formatScaledAmount } from '../services/recipeService';
import { getSubstitutionForIngredient } from '../data/substitutions';

export function RecipeDetailModal({
  recipe,
  servings,
  onChangeServings,
  pantryIds,
  customItems,
  selectedMom,
  onClose,
  onStartCooking,
  onAskMomSwap,
}) {
  if (!recipe) return null;

  const normalizedPantry = new Set([
    ...pantryIds.map((p) => p.toLowerCase()),
    ...customItems.map((c) => c.toLowerCase()),
  ]);

  const inRoom = [];
  const missing = [];

  recipe.ingredients.forEach((ing) => {
    const ingId = ing.id.toLowerCase();
    const ingName = ing.name.toLowerCase();
    const hasIt =
      normalizedPantry.size === 0
        ? false
        : normalizedPantry.has(ingId) ||
          Array.from(normalizedPantry).some(
            (item) => ingId.includes(item) || ingName.includes(item) || item.includes(ingId)
          );

    if (hasIt) {
      inRoom.push(ing);
    } else {
      missing.push({
        ...ing,
        jugaadSwap: getSubstitutionForIngredient(ing.id),
      });
    }
  });

  const hasPantrySelected = normalizedPantry.size > 0;

  return (
    <div
      className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={recipe.title}
        className="bg-paper border border-ink/15 rounded-2xl shadow-popover w-full max-w-4xl max-h-[92vh] overflow-y-auto p-4 sm:p-7 relative my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close recipe details"
          className="ui-btn bg-cream hover:bg-ink hover:text-paper w-9 h-9 flex items-center justify-center absolute top-4 right-4 z-20"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="pr-12 mb-6">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <DietaryDot type={recipe.dietary} />
            <span className="text-xs font-semibold text-masala bg-masala/10 px-2.5 py-0.5 rounded-full">
              {recipe.category || 'Hostel Special'}
            </span>
            {recipe.hindiTitle && (
              <span className="text-xs font-semibold text-ink/70">
                {recipe.hindiTitle}
              </span>
            )}
            <span className="text-xs font-semibold px-2.5 py-0.5 bg-turmeric/25 text-ink rounded-full">
              ₹{recipe.costPerServing}/serving
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 bg-cream border border-ink/10 rounded-full inline-flex items-center gap-1 text-ink/80">
              <Clock className="w-3 h-3 text-masala" /> {recipe.prepTimeMins + recipe.cookTimeMins} mins
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 bg-cream border border-ink/10 rounded-full text-ink/80">
              {recipe.jugaadMeter.label}
            </span>
          </div>
          <h2 className="font-poster text-2xl sm:text-3xl font-bold text-ink">
            {recipe.title}
          </h2>
          <p className="text-sm text-ink/75 mt-1.5 leading-relaxed">{recipe.description}</p>
        </div>

        {/* Two-column layout: Overhead Dish Breakdown + Ingredients & Swaps */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Overhead Dish Breakdown */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-ink">
                  Dish Breakdown &amp; Smart Swaps
                </span>
                <span className="text-[11px] font-medium text-ink/60">
                  Perimeter component guide
                </span>
              </div>
              <DishBreakdownPhoto
                image={recipe.image}
                title={recipe.title}
                hindiTitle={recipe.hindiTitle}
                annotations={recipe.annotations}
                missingIngredients={hasPantrySelected ? missing : []}
              />
            </div>

            {/* Step Preview */}
            <div className="border border-ink/15 rounded-2xl bg-cream/60 p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-ink">
                Preparation Overview ({recipe.steps.length} steps)
              </h3>
              <ol className="space-y-2.5 text-xs text-ink/80 leading-relaxed">
                {recipe.steps.map((s) => (
                  <li key={s.stepNumber} className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-ink text-paper text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {s.stepNumber}
                    </span>
                    <div>
                      <span className="font-bold text-ink">{s.title}:</span> {s.instruction}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right: Live Serving Scaler + In Your Room vs Missing + Swap Notes */}
          <div className="lg:col-span-6 space-y-4">
            {/* Serving Stepper */}
            <div className="flex items-center justify-between border border-ink/15 rounded-2xl bg-cream/70 px-4 py-3">
              <div>
                <div className="text-sm font-bold text-ink">Adjust Servings</div>
                <div className="text-xs text-ink/70">
                  Est. total: ₹{Math.round(recipe.costPerServing * servings)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeServings(Math.max(1, servings - 1))}
                  disabled={servings <= 1}
                  className="ui-btn bg-paper w-8 h-8 flex items-center justify-center"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-bold min-w-[3.5rem] text-center">
                  {servings === 6 ? '6+' : servings} srv
                </span>
                <button
                  type="button"
                  onClick={() => onChangeServings(Math.min(6, servings + 1))}
                  disabled={servings >= 6}
                  className="ui-btn bg-paper w-8 h-8 flex items-center justify-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* In Your Room */}
            {hasPantrySelected && inRoom.length > 0 && (
              <div className="border border-coriander/25 rounded-2xl bg-coriander/10 p-3.5 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-coriander">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>In Your Room ({inRoom.length})</span>
                </h3>
                <ul className="space-y-1.5 text-sm">
                  {inRoom.map((ing) => (
                    <li
                      key={ing.id + ing.name}
                      className="flex items-center justify-between bg-paper border border-ink/10 rounded-xl px-3 py-1.5"
                    >
                      <span className="font-medium text-ink">{ing.name}</span>
                      <span className="font-bold text-coriander">
                        {formatScaledAmount(ing.amount, recipe.baseServings, servings)} {ing.unit}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Missing / Needed Ingredients + Jugaad Swap Cards */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-ink/75">
                <AlertTriangle className="w-4 h-4 text-masala" />
                <span>
                  {hasPantrySelected
                    ? `Missing (${missing.length}) — Smart Pantry Swaps`
                    : `Ingredients & Smart Swaps (${missing.length})`}
                </span>
              </h3>

              {missing.length === 0 ? (
                <div className="border border-coriander/30 rounded-2xl bg-coriander/10 p-4 text-sm font-semibold text-center text-coriander">
                  You have all required ingredients in your room.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {missing.map((ing) => (
                    <div
                      key={ing.id + ing.name}
                      className="border border-ink/15 rounded-2xl bg-paper p-3.5 space-y-2 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-ink">
                          {ing.name}
                          {ing.optional && (
                            <span className="ml-1.5 text-[10px] font-semibold px-1.5 py-0.5 bg-cream border border-ink/10 rounded">
                              optional
                            </span>
                          )}
                        </span>
                        <span className="font-bold text-sm text-masala">
                          {formatScaledAmount(ing.amount, recipe.baseServings, servings)} {ing.unit}
                        </span>
                      </div>

                      <div className="bg-turmeric/15 border border-turmeric/45 rounded-xl p-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-ink">
                            Jugaad Swap: <span className="text-masala">{ing.jugaadSwap.substitute}</span>
                          </span>
                          <span className="text-[10px] font-bold bg-paper border border-ink/10 rounded px-1.5 py-0.5 shrink-0">
                            ~{ing.jugaadSwap.costEstimate}
                          </span>
                        </div>
                        <p className="text-xs text-ink/80">
                          <span className="font-semibold">Ratio:</span> {ing.jugaadSwap.ratio}
                        </p>
                        <p className="text-[11px] text-ink/70">
                          {ing.jugaadSwap.impactNote}
                        </p>
                        <button
                          type="button"
                          onClick={() => onAskMomSwap(ing.name, ing.jugaadSwap.substitute)}
                          className="pt-0.5 text-[11px] font-semibold text-masala hover:underline inline-flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" /> Ask {selectedMom.name} about this swap
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Start Cooking Mode CTA */}
            <button
              type="button"
              onClick={() => onStartCooking(recipe)}
              className="ui-btn bg-masala text-paper border-masala hover:bg-masala/90 w-full py-3.5 text-sm sm:text-base shadow-sm flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Guided Cooking with {selectedMom.name}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
