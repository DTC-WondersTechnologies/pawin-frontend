import React from 'react';

export const SOURCE_OPTIONS = [
  "Google Search",
  "Facebook",
  "Instagram",
  "TikTok",
  "TV or Radio",
  "Local media / Newspaper",
  "Friend or Family",
  "Event or Promo",
  "Web",
  "Zanseed TV",
  "Other",
  "Prefer not to say",
];

export function SourceSelect({
  selected,
  onToggle,
  otherText,
  onOtherText,
}: {
  selected: string[];
  onToggle: (option: string) => void;
  otherText: string;
  onOtherText: (text: string) => void;
}) {
  const otherSelected = selected.includes("Other");
  const preferNot = selected.includes("Prefer not to say");

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {SOURCE_OPTIONS.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => onToggle(option)}
              className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                isSelected
                  ? "border-[#ffae1f] bg-[#ffae1f]/15 text-[#ffae1f]"
                  : "border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-500"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
      {otherSelected && (
        <div className="mt-3">
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Other (please specify)</label>
          <input
            type="text"
            value={otherText}
            onChange={(e) => onOtherText(e.target.value)}
            placeholder="Tell us where you heard about us"
            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-[#ffae1f]/50 text-sm"
          />
        </div>
      )}
      {preferNot && (
        <p className="text-xs text-slate-500 mt-2">Prefer not to say is selected — this skips the source (others will be ignored).</p>
      )}
    </div>
  );
}