import React, { useState, useRef } from 'react';
import { Volume2, Drum, Sparkles, CheckCircle2, HelpCircle } from 'lucide-react';
import { FIVE_VOWELS_GUIDE, PITCH_PAIRS } from '../data/soundData';
import { PitchPair, UserProgress } from '../types';
import { speakJapanese, playSfx } from '../utils/audio';
import { PitchVisualizer } from './PitchVisualizer';

interface SoundLabViewProps {
  progress: UserProgress;
  onAddXp: (amount: number) => void;
}

export const SoundLabView: React.FC<SoundLabViewProps> = ({ progress, onAddXp }) => {
  const [activeBeatKey, setActiveBeatKey] = useState<string | null>(null);
  const [activeBeatIdx, setActiveBeatIdx] = useState<number | null>(null);
  const [selectedVowel, setSelectedVowel] = useState(FIVE_VOWELS_GUIDE[0]);

  // Mini Ear Check Game inside Sound Lab
  const [earPairIdx, setEarPairIdx] = useState(0);
  const [earSecretSide, setEarSecretSide] = useState<'a' | 'b'>('b');
  const [earResult, setEarResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const timerIdsRef = useRef<number[]>([]);

  const clearTimers = () => {
    timerIdsRef.current.forEach((id) => window.clearTimeout(id));
    timerIdsRef.current = [];
  };

  const clapMoraBeat = (
    key: string,
    wordJp: string,
    morae: string[],
    pitch: ('H' | 'L')[]
  ) => {
    clearTimers();
    setActiveBeatKey(key);
    const beatMs = 310;

    morae.forEach((m, idx) => {
      const id = window.setTimeout(() => {
        setActiveBeatIdx(idx);
        if (m === 'っ') {
          playSfx('beatPause', progress.soundEffects);
        } else {
          playSfx(pitch[idx] === 'H' ? 'beatHigh' : 'beatLow', progress.soundEffects);
        }
      }, idx * beatMs);
      timerIdsRef.current.push(id);
    });

    // Speak the real Japanese word cleanly right after the beat demonstration
    const speakId = window.setTimeout(() => {
      setActiveBeatIdx(null);
      setActiveBeatKey(null);
      speakJapanese(wordJp, { slow: false });
    }, morae.length * beatMs + 220);
    timerIdsRef.current.push(speakId);
  };

  const currentEarPair = PITCH_PAIRS[earPairIdx];

  const playMysteryAudio = () => {
    const target = earSecretSide === 'a' ? currentEarPair.a : currentEarPair.b;
    speakJapanese(target.jp, { slow: false });
  };

  const guessEarSide = (side: 'a' | 'b') => {
    if (side === earSecretSide) {
      setEarResult('correct');
      playSfx('correct', progress.soundEffects);
      onAddXp(15);
    } else {
      setEarResult('wrong');
      playSfx('wrong', progress.soundEffects);
    }
  };

  const nextEarChallenge = () => {
    const nextIdx = (earPairIdx + 1) % PITCH_PAIRS.length;
    setEarPairIdx(nextIdx);
    const nextSide: 'a' | 'b' = Math.random() < 0.5 ? 'a' : 'b';
    setEarSecretSide(nextSide);
    setEarResult('idle');
    const target = nextSide === 'a' ? PITCH_PAIRS[nextIdx].a : PITCH_PAIRS[nextIdx].b;
    setTimeout(() => speakJapanese(target.jp, { slow: false }), 150);
  };

  return (
    <div className="space-y-4 pb-6 animate-float-up">
      {/* Intro Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#2B4C7E] to-[#1B2A4A] text-white p-5 shadow-md">
        <div className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
          Secret Weapon · Pronunciation Studio
        </div>
        <h1 className="text-xl font-black tracking-tight mt-0.5">
          Sound Natural From Day One
        </h1>
        <p className="text-xs text-white/80 mt-1 leading-relaxed">
          Most textbooks skip <strong>mora rhythm</strong> and <strong>pitch melody</strong>. Train your ear here in 2 minutes so locals understand you effortlessly!
        </p>
      </section>

      {/* 1. Five Pure Vowels Interactive Soundboard */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 shadow-sm space-y-3">
        <div>
          <h2 className="text-base font-extrabold">The 5 Pure Vowels (Zero Exceptions!)</h2>
          <p className="text-xs text-[var(--ink-secondary)]">
            Unlike English where “a” has 7 sounds, every Japanese vowel ALWAYS sounds the exact same way. Tap each to hear!
          </p>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {FIVE_VOWELS_GUIDE.map((v) => {
            const active = selectedVowel.kana === v.kana;
            return (
              <button
                key={v.kana}
                type="button"
                onClick={() => {
                  setSelectedVowel(v);
                  playSfx('tap', progress.soundEffects);
                  speakJapanese(v.kana, { slow: false });
                }}
                className={`rounded-2xl py-3 text-center border transition active:scale-95 ${
                  active
                    ? 'bg-[#D94126] text-white border-transparent shadow-md'
                    : 'bg-[var(--bg-subtle)]/70 border-[var(--border-soft)] text-[var(--ink-primary)]'
                }`}
              >
                <div className="font-jp text-2xl font-black leading-none">{v.kana}</div>
                <div className={`text-xs font-extrabold mt-1 ${active ? 'text-white/90' : 'text-[#D94126] dark:text-[#F05A3F]'}`}>
                  {v.romaji}
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[var(--bg-subtle)]/75 p-3.5 flex items-start justify-between gap-3">
          <div className="text-xs space-y-1">
            <div className="font-extrabold text-[var(--ink-primary)]">
              Like “{selectedVowel.englishAnchor}” · Example: <span className="font-jp">{selectedVowel.example}</span>
            </div>
            <p className="text-[var(--ink-secondary)] leading-relaxed">{selectedVowel.mouthTip}</p>
          </div>
          <button
            type="button"
            onClick={() => speakJapanese(selectedVowel.example.split(' ')[0])}
            className="w-9 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--border-soft)] flex items-center justify-center shrink-0 text-[#D94126] dark:text-[#F05A3F] active:scale-95"
            aria-label="Hear example"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 2. Mora Clapper & Minimal Pairs */}
      <section className="space-y-3">
        <div className="px-1">
          <h2 className="text-base font-extrabold">Mora Rhythm & Pitch Minimal Pairs</h2>
          <p className="text-xs text-[var(--ink-secondary)]">
            Tap <strong>Clap Beat</strong> to hear each metronome beat + pitch drop, then hear the native word!
          </p>
        </div>

        {PITCH_PAIRS.map((pair: PitchPair) => (
          <div
            key={pair.id}
            className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 shadow-sm space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-block rounded-full bg-[#2B4C7E]/12 dark:bg-[#6A9BE0]/18 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#2B4C7E] dark:text-[#6A9BE0]">
                  {pair.categoryLabel}
                </span>
                <h3 className="text-sm font-extrabold mt-1">{pair.lessonTitle}</h3>
              </div>
            </div>

            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">{pair.explanation}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(['a', 'b'] as const).map((side) => {
                const item = pair[side];
                const beatKey = `${pair.id}-${side}`;
                const isClapping = activeBeatKey === beatKey;
                return (
                  <div
                    key={side}
                    className={`rounded-2xl border p-3 transition ${
                      isClapping
                        ? 'border-[#D94126] bg-[#D94126]/5'
                        : 'border-[var(--border-soft)] bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{item.emoji}</span>
                        <div>
                          <div className="font-jp text-base font-black">{item.jp}</div>
                          <div className="text-[11px] font-bold text-[#D94126] dark:text-[#F05A3F]">
                            {item.romaji}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakJapanese(item.jp)}
                        aria-label={`Play ${item.meaning}`}
                        className="w-9 h-9 rounded-xl bg-[#D94126] text-white flex items-center justify-center active:scale-95"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                      {item.meaning}
                    </div>

                    <div className="mt-2">
                      <PitchVisualizer
                        morae={item.morae}
                        pitch={item.pitch}
                        activeIndex={isClapping ? activeBeatIdx : null}
                        compact
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => clapMoraBeat(beatKey, item.jp, item.morae, item.pitch)}
                      className="mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-soft)] py-1.5 text-[11px] font-extrabold text-[var(--ink-primary)] active:scale-95 transition"
                    >
                      <Drum className="w-3.5 h-3.5 text-[#D94126] dark:text-[#F05A3F]" />
                      Clap {item.morae.length} Beats + Hear
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* 3. Built-In Quick Ear Check Challenge */}
      <section className="rounded-3xl bg-gradient-to-br from-[#1B1F2A] to-[#262F42] text-white p-4 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-amber-300" />
            <h2 className="text-sm font-extrabold">Quick Ear Challenge: Spot the Difference!</h2>
          </div>
          <span className="text-[11px] font-bold text-white/65">
            {earPairIdx + 1}/{PITCH_PAIRS.length}
          </span>
        </div>

        <p className="text-xs text-white/75">
          Tap the speaker to hear one of the two words, then pick which one you heard!
        </p>

        <button
          type="button"
          onClick={playMysteryAudio}
          className="w-full rounded-2xl bg-[#D94126] py-3.5 font-extrabold text-sm flex items-center justify-center gap-2 shadow active:scale-[0.98] transition"
        >
          <Volume2 className="w-5 h-5" />
          Play Mystery Word
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          {(['a', 'b'] as const).map((side) => {
            const opt = currentEarPair[side];
            return (
              <button
                key={side}
                type="button"
                onClick={() => guessEarSide(side)}
                className="rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 p-3 text-left active:scale-95 transition"
              >
                <div className="text-lg">{opt.emoji}</div>
                <div className="font-jp text-base font-black mt-1">{opt.jp}</div>
                <div className="text-[11px] text-white/75">{opt.meaning}</div>
              </button>
            );
          })}
        </div>

        {earResult !== 'idle' && (
          <div
            className={`rounded-2xl p-3 flex items-center justify-between gap-2 animate-pop ${
              earResult === 'correct' ? 'bg-[#2E7D5B]' : 'bg-[#B8321A]'
            }`}
          >
            <div className="text-xs font-extrabold flex items-center gap-1.5">
              {earResult === 'correct' ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Sharp ears, Joe! (+15 XP)
                </>
              ) : (
                <>Not quite — listen closely to the beat length & try again!</>
              )}
            </div>
            <button
              type="button"
              onClick={nextEarChallenge}
              className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-white text-[#1B1F2A] px-3 py-1.5 text-[11px] font-extrabold active:scale-95"
            >
              <Sparkles className="w-3 h-3" /> Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
