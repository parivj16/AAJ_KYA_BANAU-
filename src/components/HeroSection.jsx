import React from 'react';
import { Mic, Volume2, VolumeX, Sparkles, ChefHat } from 'lucide-react';
import { MOM_PERSONAS } from '../data/momPersonas';
import { MomAvatarSVG } from './svg/MomAvatarSVG';

export function HeroSection({
  selectedMom,
  onSelectMom,
  momMood,
  language,
  onToggleLanguage,
  muted,
  onToggleMute,
  onOpenAssistant,
  onSurpriseMe,
  hasGeminiKey,
  totalRecipesCount,
}) {
  return (
    <header className="relative w-full max-w-6xl mx-auto pt-4 pb-5 px-4 sm:px-6 min-w-0">
      {/* Sleek Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-masala flex items-center justify-center text-paper shadow-sm">
            <ChefHat className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-poster text-xl sm:text-2xl font-bold tracking-tight text-ink">
                Aaj Kya Banau?
              </span>
              <span className="hidden sm:inline-block text-[11px] font-semibold px-2.5 py-0.5 bg-turmeric/25 text-ink border border-turmeric/60 rounded-full">
                {totalRecipesCount}+ Hostel Recipes
              </span>
            </div>
            <p className="text-xs text-ink/70 font-medium">
              Smart Student Kitchen, Ingredient Swaps &amp; Regional Cooking Guide
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {hasGeminiKey && (
            <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-coriander/10 text-coriander border border-coriander/25 rounded-full">
              <Sparkles className="w-3.5 h-3.5" /> Gemini Live
            </span>
          )}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="ui-btn bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:bg-turmeric/15 flex items-center gap-1.5 shadow-sm"
            title="Switch Mom reply tone between English and Hinglish"
          >
            <span>{language === 'hi' ? '🇮🇳 Hinglish' : '🇬🇧 English'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute Mom voice' : 'Mute Mom voice'}
            className={`ui-btn p-2 shadow-sm ${
              muted
                ? 'bg-paper text-ink/50 hover:text-ink'
                : 'bg-turmeric/25 text-ink border-turmeric/60'
            }`}
            title={muted ? 'Unmute Mom Voice' : 'Mute Mom Voice'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Editorial Hero Banner */}
      <div className="editorial-card bg-gradient-to-br from-paper via-cream to-turmeric/15 p-5 sm:p-7 w-full min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 min-w-0">
          <div className="flex-1 min-w-0 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-masala bg-masala/10 px-3 py-1 rounded-full">
              <span>{selectedMom.fullName}</span>
              <span>·</span>
              <span>Kitchen Advisor</span>
            </div>

            <h1 className="font-poster text-2xl sm:text-4xl font-bold leading-tight tracking-tight text-ink break-words">
              {selectedMom.greetingBanner}
            </h1>

            <p className="text-sm sm:text-base text-ink/75 max-w-2xl leading-relaxed">
              {selectedMom.greetingSub}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenAssistant}
                className="ui-btn bg-masala text-paper border-masala px-4 py-2.5 text-sm shadow-sm hover:bg-masala/90 flex items-center gap-2"
              >
                <Mic className="w-4 h-4" />
                <span>Ask {selectedMom.name}</span>
              </button>
              <button
                type="button"
                onClick={onSurpriseMe}
                className="ui-btn bg-paper text-ink px-4 py-2.5 text-sm shadow-sm hover:bg-turmeric/15 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-masala" />
                <span>Surprise Hostel Meal</span>
              </button>
            </div>
          </div>

          {/* Active Mom Portrait Card */}
          <div className="flex items-center gap-4 lg:flex-col lg:items-center shrink-0">
            <button
              type="button"
              onClick={onOpenAssistant}
              className="group flex lg:flex-col items-center gap-3 lg:gap-2 p-2.5 rounded-2xl bg-paper/90 border border-ink/10 shadow-sm hover:shadow-md transition-all focus:outline-none"
              title={`Chat with ${selectedMom.fullName}`}
            >
              <MomAvatarSVG momId={selectedMom.id} mood={momMood} size={88} />
              <div className="text-left lg:text-center">
                <div className="text-sm font-bold text-ink">{selectedMom.name}</div>
                <div className="text-[11px] font-medium text-ink/70">{selectedMom.region}</div>
              </div>
            </button>
          </div>
        </div>

        {/* 7 Regional Mom Advisor Switcher */}
        <div className="mt-6 pt-4 border-t border-ink/10 w-full min-w-0">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink/60">
              Switch Regional Kitchen Advisor
            </span>
            <span className="text-xs font-medium text-ink/60 hidden sm:inline">
              Tailors comfort dishes &amp; voice personality
            </span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1 pt-0.5 w-full max-w-full">
            {MOM_PERSONAS.map((mom) => {
              const isSelected = mom.id === selectedMom.id;
              return (
                <button
                  key={mom.id}
                  type="button"
                  onClick={() => onSelectMom(mom.id)}
                  className={`shrink-0 flex items-center gap-2.5 px-3 py-1.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-paper border-masala ring-2 ring-masala/20 shadow-sm'
                      : 'bg-paper/70 border-ink/10 hover:bg-paper hover:border-ink/25 opacity-80 hover:opacity-100'
                  }`}
                >
                  <MomAvatarSVG momId={mom.id} mood={isSelected ? momMood : 'idle'} size={36} />
                  <div className="text-left">
                    <div className="text-xs font-bold text-ink leading-tight">
                      {mom.name}
                    </div>
                    <div className="text-[11px] font-medium text-ink/60 leading-tight">
                      {mom.region}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
