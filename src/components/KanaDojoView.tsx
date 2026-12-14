import React, { useState } from 'react';
import {
  Volume2,
  Turtle,
  CheckCircle2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  Zap,
  Info,
  PenTool,
} from 'lucide-react';
import { HIRAGANA_DATA, KANA_ROWS, DAKUTEN_CHEATSHEET } from '../data/kanaData';
import { KanaItem, UserProgress } from '../types';
import { speakJapanese, playSfx } from '../utils/audio';
import { getSrsMasteryLabel } from '../utils/progress';
import { KanaDrawCanvas } from './KanaDrawCanvas';

interface KanaDojoViewProps {
  progress: UserProgress;
  onMarkItem: (itemId: string, isCorrect: boolean, xp?: number) => void;
  onAddXp: (amount: number) => void;
  onStartRowQuiz: (rowId: string) => void;
}

export const KanaDojoView: React.FC<KanaDojoViewProps> = ({
  progress,
  onMarkItem,
  onAddXp,
  onStartRowQuiz,
}) => {
  const [selectedRowId, setSelectedRowId] = useState<string>('a');
  const [activeKana, setActiveKana] = useState<KanaItem | null>(null);
  const [showDrawPad, setShowDrawPad] = useState(false);
  const [showDakuten, setShowDakuten] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const activeRowMeta = KANA_ROWS.find((r) => r.id === selectedRowId) || KANA_ROWS[0];
  const rowItems = HIRAGANA_DATA.filter((k) => k.row === selectedRowId);

  const playKanaSound = (text: string, id: string, slow = false) => {
    playSfx('tap', progress.soundEffects);
    speakJapanese(text, {
      slow,
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId(null),
    });
  };

  const openKana = (item: KanaItem) => {
    setActiveKana(item);
    setShowDrawPad(false);
    playKanaSound(item.char, item.id, progress.slowAudioDefault);
  };

  const stepActiveKana = (dir: -1 | 1) => {
    if (!activeKana) return;
    const idx = HIRAGANA_DATA.findIndex((k) => k.id === activeKana.id);
    const nextIdx = (idx + dir + HIRAGANA_DATA.length) % HIRAGANA_DATA.length;
    const next = HIRAGANA_DATA[nextIdx];
    setSelectedRowId(next.row);
    setActiveKana(next);
    setShowDrawPad(false);
    playKanaSound(next.char, next.id, progress.slowAudioDefault);
  };

  const totalLearned = HIRAGANA_DATA.filter((k) => (progress.srs[k.id]?.level || 0) >= 1).length;

  return (
    <div className="space-y-4 pb-6 animate-float-up">
      {/* Header Banner */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#D94126] dark:text-[#F05A3F]">
              Hiragana Mnemonic Dojo
            </div>
            <h1 className="text-xl font-extrabold tracking-tight mt-0.5">
              Master the 46 Core Sounds
            </h1>
            <p className="text-xs text-[var(--ink-secondary)] mt-1">
              Tap any character to hear it, learn its visual story, and trace it with your finger.
            </p>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-lg font-black text-[#2E7D5B] dark:text-[#46B081]">
              {totalLearned}<span className="text-xs text-[var(--ink-secondary)] font-semibold">/46</span>
            </div>
            <div className="text-[10px] font-semibold text-[var(--ink-secondary)]">Started</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D94126] to-[#2E7D5B] transition-all duration-500"
            style={{ width: `${Math.max(3, Math.round((totalLearned / 46) * 100))}%` }}
          />
        </div>
      </div>

      {/* Horizontal Row Selector Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {KANA_ROWS.map((row) => {
          const items = HIRAGANA_DATA.filter((k) => k.row === row.id);
          const doneCount = items.filter((k) => (progress.srs[k.id]?.level || 0) >= 2).length;
          const isSelected = selectedRowId === row.id;
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => {
                playSfx('tap', progress.soundEffects);
                setSelectedRowId(row.id);
              }}
              className={`shrink-0 rounded-2xl px-3.5 py-2 border transition active:scale-95 ${
                isSelected
                  ? 'bg-[#D94126] text-white border-transparent shadow-md'
                  : 'bg-[var(--bg-card)] border-[var(--border-soft)] text-[var(--ink-primary)]'
              }`}
            >
              <div className="font-jp text-sm font-black leading-none">{row.jpLabel}</div>
              <div className={`text-[10px] mt-1 font-semibold ${isSelected ? 'text-white/85' : 'text-[var(--ink-secondary)]'}`}>
                {doneCount}/{items.length}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Row Header & Sensei Tip */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <span>{activeRowMeta.label}</span>
              <span className="font-jp text-sm font-bold text-[#D94126] dark:text-[#F05A3F]">
                {activeRowMeta.jpLabel}
              </span>
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">{activeRowMeta.vibe}</p>
          </div>
          <button
            type="button"
            onClick={() => onStartRowQuiz(selectedRowId)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A] px-3 py-2 text-xs font-extrabold shadow-sm active:scale-95 transition shrink-0"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400 dark:text-[#D94126]" />
            Quiz Row
          </button>
        </div>

        <div className="rounded-2xl bg-[#2B4C7E]/8 dark:bg-[#6A9BE0]/12 border border-[#2B4C7E]/15 px-3 py-2.5 text-xs text-[var(--ink-primary)] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#2B4C7E] dark:text-[#6A9BE0] shrink-0 mt-0.5" />
          <span className="leading-relaxed">{activeRowMeta.tip}</span>
        </div>

        {/* Kana Tiles Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
          {rowItems.map((item) => {
            const level = progress.srs[item.id]?.level || 0;
            const mastery = getSrsMasteryLabel(level);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openKana(item)}
                className="group relative rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/55 hover:bg-[var(--bg-subtle)] p-3.5 text-left transition active:scale-[0.97]"
              >
                <div className="flex items-start justify-between">
                  <span className="text-lg">{item.visualEmoji}</span>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: mastery.color }}
                    title={mastery.label}
                  />
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-jp text-5xl font-bold leading-none text-[var(--ink-primary)]">
                    {item.char}
                  </span>
                  <div className="text-right">
                    <div className="text-base font-extrabold text-[#D94126] dark:text-[#F05A3F]">
                      {item.romaji}
                    </div>
                    <div className="font-jp text-xs text-[var(--ink-secondary)]">
                      カタ: {item.katakana}
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 text-[11px] font-semibold text-[var(--ink-secondary)] truncate">
                  {item.mnemonicTitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dakuten & Handakuten 30-Second Power-Up */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => setShowDakuten((s) => !s)}
          className="w-full flex items-center justify-between p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#C88A1E]/15 text-[#C88A1E] font-jp font-black text-lg flex items-center justify-center">
              が
            </div>
            <div>
              <div className="text-sm font-extrabold">25 Bonus Sounds in 30 Seconds!</div>
              <div className="text-xs text-[var(--ink-secondary)]">
                How tiny dots (゛) & circles (゜) transform kana (か→が, は→ぱ)
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-[#D94126] dark:text-[#F05A3F]">
            {showDakuten ? 'Hide' : 'Open'}
          </span>
        </button>

        {showDakuten && (
          <div className="px-4 pb-4 space-y-2 border-t border-[var(--border-soft)] pt-3 animate-float-up">
            {DAKUTEN_CHEATSHEET.map((rule) => (
              <div key={rule.from} className="rounded-2xl bg-[var(--bg-subtle)]/70 p-3">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span>
                    {rule.from} <span className="text-[#D94126] dark:text-[#F05A3F]">+ {rule.mark}</span> → {rule.to}
                  </span>
                </div>
                <div className="font-jp text-sm font-bold mt-1 text-[var(--ink-primary)]">
                  {rule.examples}
                </div>
                <p className="text-[11px] text-[var(--ink-secondary)] mt-1">{rule.tip}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full-Screen / Bottom-Sheet Kana Study Modal */}
      {activeKana && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setActiveKana(null)}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] shadow-2xl p-4 pb-safe animate-pop"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepActiveKana(-1)}
                  aria-label="Previous kana"
                  className="w-9 h-9 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center active:scale-95 transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepActiveKana(1)}
                  aria-label="Next kana"
                  className="w-9 h-9 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center active:scale-95 transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <span className="ml-1 text-xs font-bold text-[var(--ink-secondary)]">
                  {activeKana.rowLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveKana(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center active:scale-95 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Hero Character Display */}
            <div className="flex items-center justify-between gap-4 rounded-3xl bg-[var(--bg-subtle)]/75 p-4">
              <div className="flex items-center gap-4">
                <div className="font-jp text-7xl font-black leading-none text-[var(--ink-primary)] select-none">
                  {activeKana.char}
                </div>
                <div>
                  <div className="text-3xl font-black text-[#D94126] dark:text-[#F05A3F] leading-none">
                    {activeKana.romaji}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--bg-card)] px-2 py-0.5 text-xs font-bold text-[var(--ink-secondary)] border border-[var(--border-soft)]">
                    Katakana: <span className="font-jp text-sm text-[var(--ink-primary)]">{activeKana.katakana}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => playKanaSound(activeKana.char, activeKana.id, false)}
                  className={`w-11 h-11 rounded-2xl bg-[#D94126] text-white flex items-center justify-center shadow active:scale-95 transition ${
                    speakingId === activeKana.id ? 'animate-pulse-ring' : ''
                  }`}
                  aria-label="Hear pronunciation"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => playKanaSound(activeKana.char, activeKana.id + '-slow', true)}
                  className="w-11 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--border-soft)] text-[var(--ink-secondary)] flex items-center justify-center active:scale-95 transition"
                  aria-label="Hear slowly"
                  title="Slow pronunciation"
                >
                  <Turtle className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Toggle Study vs Draw Mode */}
            <div className="grid grid-cols-2 gap-2 mt-3">
              <button
                type="button"
                onClick={() => setShowDrawPad(false)}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  !showDrawPad
                    ? 'bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A]'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 inline mr-1" />
                Memory Story
              </button>
              <button
                type="button"
                onClick={() => setShowDrawPad(true)}
                className={`rounded-xl py-2 text-xs font-extrabold transition ${
                  showDrawPad
                    ? 'bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A]'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                <PenTool className="w-3.5 h-3.5 inline mr-1" />
                Trace & Draw
              </button>
            </div>

            {!showDrawPad ? (
              <div className="mt-3 space-y-2.5">
                {/* Mnemonic Story */}
                <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-3.5">
                  <div className="text-xs font-extrabold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <span className="text-base">{activeKana.visualEmoji}</span>
                    <span>{activeKana.mnemonicTitle}</span>
                  </div>
                  <p className="text-xs text-[var(--ink-primary)] mt-1 leading-relaxed">
                    {activeKana.mnemonicStory}
                  </p>
                </div>

                {/* Sound Coaching */}
                <div className="rounded-2xl bg-[var(--bg-subtle)]/70 p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                    Mouth & Sound Tip
                  </div>
                  <p className="text-xs text-[var(--ink-primary)] mt-1 leading-relaxed">
                    {activeKana.soundTip}
                  </p>
                </div>

                {/* Real Example Word */}
                <button
                  type="button"
                  onClick={() => playKanaSound(activeKana.exampleWord.jp, activeKana.id + '-ex', false)}
                  className="w-full flex items-center justify-between rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-3 text-left active:scale-[0.99] transition"
                >
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                      Real Word · Tap to Hear
                    </div>
                    <div className="mt-0.5 flex items-baseline gap-2">
                      <span className="font-jp text-lg font-black">{activeKana.exampleWord.jp}</span>
                      <span className="text-xs font-bold text-[#D94126] dark:text-[#F05A3F]">
                        {activeKana.exampleWord.romaji}
                      </span>
                      <span className="text-xs text-[var(--ink-secondary)]">
                        = {activeKana.exampleWord.meaning}
                      </span>
                    </div>
                  </div>
                  <Volume2 className="w-4 h-4 text-[#D94126] dark:text-[#F05A3F] shrink-0" />
                </button>
              </div>
            ) : (
              <div className="mt-3">
                <KanaDrawCanvas
                  char={activeKana.char}
                  strokeCount={activeKana.strokeCount}
                  strokeHint={activeKana.strokeHint}
                  darkMode={progress.darkMode}
                  onPracticeComplete={() => {
                    playSfx('correct', progress.soundEffects);
                    onAddXp(5);
                  }}
                />
              </div>
            )}

            {/* Self-Assessment SRS Buttons */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playSfx('tap', progress.soundEffects);
                  onMarkItem(activeKana.id, false, 4);
                  stepActiveKana(1);
                }}
                className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] py-3 text-xs font-extrabold text-[var(--ink-primary)] active:scale-95 transition"
              >
                Still Learning →
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx('correct', progress.soundEffects);
                  onMarkItem(activeKana.id, true, 10);
                  stepActiveKana(1);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#2E7D5B] text-white py-3 text-xs font-extrabold shadow-sm active:scale-95 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                Got It! (+10 XP)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
