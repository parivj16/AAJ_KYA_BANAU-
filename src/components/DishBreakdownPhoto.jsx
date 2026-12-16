import React from 'react';

/**
 * Overhead Labeled-Thali Dish Breakdown:
 * Displays the high-resolution plated dish photo cleanly with refined perimeter
 * component labels and live missing-ingredient swap pills around the edges.
 */
export function DishBreakdownPhoto({
  image,
  title,
  hindiTitle,
  annotations = [],
  missingIngredients = [],
}) {
  const hasPositionedTags = annotations.some((a) => a.position);
  const topTags = annotations.filter((a) => a.position?.startsWith('top')).slice(0, 2);
  const bottomTags = annotations.filter((a) => a.position?.startsWith('bottom')).slice(0, 2);

  const resolvedTop = hasPositionedTags
    ? topTags
    : annotations.slice(0, Math.ceil(annotations.length / 2));
  const resolvedBottom = hasPositionedTags
    ? bottomTags
    : annotations.slice(Math.ceil(annotations.length / 2));

  const liveSwapBadges = missingIngredients.slice(0, 2).map((ing) => ({
    name: ing.name.split('(')[0].trim(),
    swap: ing.jugaadSwap?.substitute,
  }));

  return (
    <div className="rounded-2xl border border-ink/15 bg-[#1B1917] p-3.5 sm:p-4 shadow-md text-paper space-y-3">
      {/* Top Perimeter Component Tags */}
      {resolvedTop.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {resolvedTop.map((ann, idx) => (
            <div
              key={`top-${idx}`}
              className="flex items-start gap-2 bg-white/10 border border-white/15 rounded-xl px-3 py-2"
            >
              <span className="mt-1.5 w-2 h-2 rounded-full bg-turmeric shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-turmeric leading-snug">
                  {ann.label}
                </div>
                <div className="text-[11px] text-paper/80 mt-0.5 leading-snug">
                  {ann.detail}
                </div>
                {ann.swapHint && (
                  <div className="text-[11px] font-medium text-terracotta mt-0.5 leading-snug">
                    Swap: {ann.swapHint}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Unobstructed High-Resolution Food Photograph */}
      <div className="relative rounded-xl overflow-hidden border border-white/15 bg-black">
        <img
          src={image}
          alt={title}
          className="w-full aspect-[4/3] object-cover block"
          loading="eager"
        />
      </div>

      {/* Bottom Perimeter Component Tags */}
      {resolvedBottom.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {resolvedBottom.map((ann, idx) => (
            <div
              key={`bot-${idx}`}
              className="flex items-start gap-2 bg-white/10 border border-white/15 rounded-xl px-3 py-2"
            >
              <span className="mt-1.5 w-2 h-2 rounded-full bg-sage shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-sage leading-snug">
                  {ann.label}
                </div>
                <div className="text-[11px] text-paper/80 mt-0.5 leading-snug">
                  {ann.detail}
                </div>
                {ann.swapHint && (
                  <div className="text-[11px] font-medium text-turmeric mt-0.5 leading-snug">
                    Swap: {ann.swapHint}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Perimeter Footer Bar */}
      <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15">
        <span className="text-xs font-semibold text-paper/80">
          {hindiTitle || title} · Dish Breakdown
        </span>
        {liveSwapBadges.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {liveSwapBadges.map((b) => (
              <span
                key={b.name}
                className="text-[10px] font-semibold bg-turmeric text-ink px-2 py-0.5 rounded-full"
              >
                No {b.name}? → {b.swap}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
