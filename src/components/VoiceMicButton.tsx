import React, { useState } from 'react';
import { Mic, Volume2 } from 'lucide-react';

interface VoiceMicButtonProps {
  hint: string;
  onVoiceFill?: (transcript: string) => void;
}

const SAMPLE_VOICE_SNIPPETS = [
  '45 quintal Grade A Arka Rakshak tomato ready in Vemagal, Kolar for December 5',
  '120 quintal Garwa red onion cured in Niphad, Nashik — seeking Vashi or Lasalgaon',
  '35 quintal Salem turmeric fingers from Tasgaon, Sangli',
];

export const VoiceMicButton: React.FC<VoiceMicButtonProps> = ({ hint, onVoiceFill }) => {
  const [listening, setListening] = useState(false);

  const handleTap = () => {
    if (listening) {
      setListening(false);
      return;
    }
    setListening(true);
    setTimeout(() => {
      setListening(false);
      const sample =
        SAMPLE_VOICE_SNIPPETS[Math.floor(Math.random() * SAMPLE_VOICE_SNIPPETS.length)];
      onVoiceFill?.(sample);
    }, 1400);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border-2.5 border-ink bg-sky/40 p-3.5 shadow-brutal-sm">
      <button
        type="button"
        onClick={handleTap}
        aria-pressed={listening}
        aria-label={listening ? 'Stop voice entry' : 'Start voice entry'}
        className={`brutal-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
          listening ? 'bg-chili text-white animate-pulse' : 'bg-marigold text-ink'
        }`}
      >
        {listening ? <Volume2 className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-extrabold uppercase tracking-tight">
            {listening ? 'Listening (Kannada / Hindi / English)...' : 'Bol-Kar Lot Banayein (Voice Entry)'}
          </span>
        </div>
        <p className="text-xs font-medium text-ink/80">{hint}</p>
      </div>
      {listening && (
        <div className="flex items-center gap-1 pr-2" aria-hidden="true">
          {[14, 24, 18, 28, 16].map((h, i) => (
            <span
              key={i}
              className="w-1.5 rounded-full bg-ink animate-bounce"
              style={{ height: `${h}px`, animationDelay: `${i * 90}ms` }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
