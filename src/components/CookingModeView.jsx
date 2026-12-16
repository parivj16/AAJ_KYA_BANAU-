import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Timer,
  CheckCircle2,
  ListChecks,
  Square,
  AlertCircle,
  Sparkles,
  PartyPopper,
} from 'lucide-react';
import { MomAvatarSVG } from './svg/MomAvatarSVG';
import { formatScaledAmount, findSmartSubstitution } from '../services/recipeService';
import { getSubstitutionForIngredient } from '../data/substitutions';
import { playKitchenTimerChime } from '../hooks/useSpeechEngine';

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CookingModeView({
  recipe,
  servings,
  selectedMom,
  momMood,
  language,
  currentStepIndex,
  onChangeStepIndex,
  timerTriggerSignal,
  onMomEvent,
  onExit,
}) {
  const [viewMode, setViewMode] = useState('step');
  const [completedSteps, setCompletedSteps] = useState([]);
  const [showMissingDrawer, setShowMissingDrawer] = useState(false);
  const [customMissingQuery, setCustomMissingQuery] = useState('');
  const [customSwapResult, setCustomSwapResult] = useState(null);
  const [finishedDish, setFinishedDish] = useState(false);

  const steps = recipe.steps || [];
  const currentStep = steps[currentStepIndex] || steps[0];

  const [secondsLeft, setSecondsLeft] = useState(currentStep?.timerSeconds || 0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerDone, setTimerDone] = useState(false);

  useEffect(() => {
    setSecondsLeft(currentStep?.timerSeconds || 0);
    setTimerRunning(false);
    setTimerDone(false);
  }, [currentStepIndex, currentStep?.timerSeconds]);

  useEffect(() => {
    if (timerTriggerSignal > 0 && currentStep?.timerSeconds) {
      setSecondsLeft((prev) => (prev > 0 ? prev : currentStep.timerSeconds));
      setTimerRunning(true);
      setTimerDone(false);
    }
  }, [timerTriggerSignal, currentStep?.timerSeconds]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setTimerRunning(false);
          setTimerDone(true);
          playKitchenTimerChime();
          onMomEvent?.('timerDone', { step: currentStep });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, currentStep, onMomEvent]);

  const handleNextStep = () => {
    if (!completedSteps.includes(currentStepIndex)) {
      setCompletedSteps((prev) => [...prev, currentStepIndex]);
    }
    if (currentStepIndex < steps.length - 1) {
      const nextIdx = currentStepIndex + 1;
      onChangeStepIndex(nextIdx);
      onMomEvent?.('stepStart', { step: steps[nextIdx] });
    } else {
      setFinishedDish(true);
      onMomEvent?.('recipeComplete', { recipe });
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      onChangeStepIndex(prevIdx);
      onMomEvent?.('stepStart', { step: steps[prevIdx] });
    }
  };

  const handleCustomSwapSearch = async (e) => {
    e.preventDefault();
    if (!customMissingQuery.trim()) return;
    const res = await findSmartSubstitution(customMissingQuery, selectedMom, language);
    setCustomSwapResult(res);
    onMomEvent?.('substitute', {
      orig: customMissingQuery.trim(),
      sub: res.substitute,
    });
  };

  const toggleChecklistStep = (idx) => {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const progressPct = Math.round(((currentStepIndex + 1) / Math.max(steps.length, 1)) * 100);

  return (
    <div className="fixed inset-0 z-40 bg-cream flex flex-col overflow-y-auto">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-paper/95 backdrop-blur-sm border-b border-ink/15 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="ui-btn bg-cream px-3 py-2 text-xs sm:text-sm flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            <span>Exit</span>
          </button>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink/60">
              Guided Cooking · {servings === 6 ? '6+' : servings} serving{servings > 1 ? 's' : ''}
            </div>
            <h1 className="font-poster text-lg sm:text-xl font-bold leading-tight text-ink">
              {recipe.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMissingDrawer((v) => !v)}
            className="ui-btn bg-masala text-paper border-masala px-3 py-2 text-xs sm:text-sm flex items-center gap-1.5"
          >
            <AlertCircle className="w-4 h-4" />
            <span>Missing Ingredient?</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'step' ? 'checklist' : 'step'))}
            className="ui-btn bg-paper px-3 py-2 text-xs sm:text-sm flex items-center gap-1.5"
          >
            {viewMode === 'step' ? (
              <>
                <ListChecks className="w-4 h-4" />
                <span className="hidden sm:inline">Checklist</span>
              </>
            ) : (
              <>
                <Square className="w-4 h-4" />
                <span className="hidden sm:inline">Focus Step</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 pb-28 space-y-5">
        {/* Mid-Cook Missing Drawer */}
        {showMissingDrawer && (
          <div className="editorial-card bg-turmeric/15 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">
                Instant Mid-Cook Substitutions
              </h2>
              <button
                type="button"
                onClick={() => setShowMissingDrawer(false)}
                className="text-xs font-semibold text-masala hover:underline"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCustomSwapSearch} className="flex gap-2">
              <input
                type="text"
                value={customMissingQuery}
                onChange={(e) => setCustomMissingQuery(e.target.value)}
                placeholder="Type any missing item (e.g. Butter, Curd, Tomato, Coriander)..."
                className="flex-1 px-3 py-2 bg-paper border border-ink/15 rounded-xl text-sm font-medium focus:outline-none focus:border-masala"
              />
              <button
                type="submit"
                className="ui-btn bg-ink text-paper border-ink px-4 py-2 text-xs sm:text-sm"
              >
                Find Swap
              </button>
            </form>

            {customSwapResult && (
              <div className="bg-paper border border-ink/15 rounded-xl p-3 text-sm space-y-1">
                <div className="font-bold text-masala">{customSwapResult.substitute}</div>
                <div className="text-xs font-semibold">Ratio: {customSwapResult.ratio}</div>
                <div className="text-xs text-ink/75">{customSwapResult.impactNote}</div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {recipe.ingredients.map((ing) => {
                const swap = getSubstitutionForIngredient(ing.id);
                return (
                  <div
                    key={ing.id + ing.name}
                    className="bg-paper border border-ink/10 rounded-xl p-2.5 text-xs space-y-1"
                  >
                    <div className="font-bold text-ink flex justify-between">
                      <span>{ing.name}</span>
                      <span className="text-masala">
                        {formatScaledAmount(ing.amount, recipe.baseServings, servings)} {ing.unit}
                      </span>
                    </div>
                    <div className="text-ink/80">
                      <span className="font-semibold text-coriander">Swap:</span> {swap.substitute}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Celebration */}
        {finishedDish ? (
          <div className="editorial-card p-6 sm:p-10 text-center space-y-5">
            <div className="flex justify-center">
              <MomAvatarSVG momId={selectedMom.id} mood="teaching" size={108} />
            </div>
            <div className="inline-flex items-center gap-2 bg-coriander/15 text-coriander rounded-full px-4 py-1 text-xs font-bold">
              <PartyPopper className="w-4 h-4" />
              <span>Meal Ready</span>
            </div>
            <h2 className="font-poster text-3xl sm:text-4xl font-bold text-ink">
              {recipe.title} is Ready!
            </h2>
            <p className="text-base font-medium text-masala max-w-lg mx-auto">
              “{selectedMom.replies[language].onRecipeComplete}”
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setFinishedDish(false);
                  onChangeStepIndex(0);
                }}
                className="ui-btn bg-paper px-5 py-3 text-sm"
              >
                Cook Again
              </button>
              <button
                type="button"
                onClick={onExit}
                className="ui-btn bg-masala text-paper border-masala px-6 py-3 text-sm"
              >
                Back to Recipes
              </button>
            </div>
          </div>
        ) : viewMode === 'checklist' ? (
          /* Checklist View */
          <div className="space-y-4">
            <div className="editorial-card p-4 sm:p-5">
              <h2 className="text-base font-bold mb-3">
                Ingredients ({servings === 6 ? '6+' : servings} srv)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {recipe.ingredients.map((ing) => (
                  <div
                    key={ing.id + ing.name}
                    className="flex justify-between items-center border border-ink/10 rounded-xl px-3 py-2 text-sm bg-cream/60"
                  >
                    <span className="font-medium">{ing.name}</span>
                    <span className="font-bold text-ink">
                      {formatScaledAmount(ing.amount, recipe.baseServings, servings)} {ing.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {steps.map((s, idx) => {
                const done = completedSteps.includes(idx);
                return (
                  <button
                    key={s.stepNumber}
                    type="button"
                    onClick={() => toggleChecklistStep(idx)}
                    className={`w-full text-left editorial-card p-4 flex items-start gap-3 ${
                      done ? 'bg-coriander/10 opacity-75' : 'bg-paper'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                        done
                          ? 'bg-coriander text-paper border-coriander'
                          : 'bg-cream text-ink border-ink/20'
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-4 h-4" /> : s.stepNumber}
                    </span>
                    <div className="space-y-1">
                      <div className={`text-base font-bold ${done ? 'line-through' : ''}`}>
                        {s.title}
                      </div>
                      <p className="text-sm text-ink/80">{s.instruction}</p>
                      {s.timerSeconds && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold bg-cream border border-ink/10 rounded-full px-2.5 py-0.5">
                          <Timer className="w-3 h-3 text-masala" /> {formatClock(s.timerSeconds)} timer
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Step-by-Step Focus View */
          <div className="space-y-5">
            {/* Clean Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-ink/70">
                <span>
                  Step {currentStepIndex + 1} of {steps.length}
                </span>
                <span>{progressPct}% complete</span>
              </div>
              <div className="h-2 w-full bg-ink/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-coriander transition-all duration-300 rounded-full"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Step Card */}
            <div className="editorial-card p-5 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-block bg-turmeric/25 text-ink rounded-full px-3 py-0.5 text-xs font-bold mb-2">
                    Step {currentStep.stepNumber}
                  </span>
                  <h2 className="font-poster text-2xl sm:text-3xl font-bold text-ink">
                    {currentStep.title}
                  </h2>
                </div>

                {/* Mom Encouragement Box */}
                <div className="flex items-center gap-3 bg-cream border border-ink/10 rounded-2xl px-3.5 py-2.5 self-start">
                  <MomAvatarSVG
                    momId={selectedMom.id}
                    mood={timerDone ? 'alert' : momMood === 'idle' ? 'teaching' : momMood}
                    size={50}
                  />
                  <div className="max-w-[210px]">
                    <div className="text-[11px] font-bold text-masala uppercase">
                      {selectedMom.name} says:
                    </div>
                    <p className="text-xs font-medium text-ink/85 leading-snug">
                      {timerDone
                        ? selectedMom.replies[language].onTimerDone
                        : selectedMom.catchphrases[
                            currentStepIndex % selectedMom.catchphrases.length
                          ]}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-lg sm:text-2xl font-medium leading-relaxed text-ink">
                {currentStep.instruction}
              </p>

              {/* Step Countdown Timer */}
              {currentStep.timerSeconds > 0 && (
                <div
                  className={`border rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 transition-colors ${
                    timerDone
                      ? 'bg-masala text-paper border-masala'
                      : timerRunning
                      ? 'bg-turmeric/25 border-turmeric'
                      : 'bg-cream border-ink/15'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Timer className={`w-7 h-7 ${timerDone ? 'animate-bounce' : ''}`} />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider opacity-80">
                        {timerDone ? 'Time’s Up — Check Now!' : 'Step Timer'}
                      </div>
                      <div className="text-3xl sm:text-4xl font-bold tabular-nums">
                        {formatClock(secondsLeft)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (secondsLeft === 0) {
                          setSecondsLeft(currentStep.timerSeconds);
                          setTimerDone(false);
                        }
                        setTimerRunning((r) => !r);
                      }}
                      className="ui-btn bg-paper text-ink px-5 py-2.5 text-sm sm:text-base shadow-sm flex items-center gap-2"
                    >
                      {timerRunning ? (
                        <>
                          <Pause className="w-4 h-4" /> <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" />{' '}
                          <span>{secondsLeft === 0 ? 'Restart' : 'Start Timer'}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setTimerDone(false);
                        setSecondsLeft(currentStep.timerSeconds);
                      }}
                      aria-label="Reset timer"
                      className="ui-btn bg-paper text-ink p-2.5 shadow-sm"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Hostel Tip */}
              {currentStep.tip && (
                <div className="bg-cream border border-ink/10 rounded-xl px-4 py-3 flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-masala shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold text-ink">
                    Hostel Tip: <span className="font-normal text-ink/85">{currentStep.tip}</span>
                  </p>
                </div>
              )}

              {/* Navigation */}
              <div className="pt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={currentStepIndex === 0}
                  className="ui-btn bg-paper py-3.5 px-4 text-sm sm:text-base flex items-center justify-center gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="ui-btn bg-coriander text-paper border-coriander hover:bg-coriander/90 py-3.5 px-4 text-sm sm:text-base flex items-center justify-center gap-2"
                >
                  <span>
                    {currentStepIndex === steps.length - 1 ? 'Finish Dish' : 'Next Step'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
