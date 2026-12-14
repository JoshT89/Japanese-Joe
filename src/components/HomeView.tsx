import React, { useState } from 'react';
import {
  Flame,
  Volume2,
  ArrowRight,
  Sparkles,
  BookOpen,
  Headphones,
  Trophy,
  ChevronDown,
  ChevronUp,
  Eye,
  GraduationCap,
} from 'lucide-react';
import { UserProgress, TabId, RomajiMode } from '../types';
import { getCurrentBelt, getGreetingForTime, getDueItemIds } from '../utils/progress';
import { HIRAGANA_DATA } from '../data/kanaData';
import { PHRASES_DATA } from '../data/phrasesData';
import { speakJapanese, playSfx } from '../utils/audio';

interface HomeViewProps {
  progress: UserProgress;
  onNavigate: (tab: TabId, subOption?: string) => void;
  onChangeRomajiMode: (mode: RomajiMode) => void;
}

const SENSEI_SECRETS = [
  {
    emoji: '🚫',
    title: 'Drop Romaji Early (The #1 Hack)',
    body: 'English spelling tricks your brain into mispronouncing Japanese. Learn Hiragana in tiny 5-character chunks using picture stories — you can read real Japanese menus within 1–2 weeks!',
  },
  {
    emoji: '🥁',
    title: 'Japanese Is Beat-Timed, Not Stress-Timed',
    body: 'Every kana (including small っ and ん!) gets ONE equal metronome beat. Stretch a vowel one beat longer and おじさん (uncle) turns into おじいさん (grandpa)!',
  },
  {
    emoji: '🧱',
    title: 'Verbs Always Go at the End',
    body: 'Think Yoda-style LEGO blocks: "[Ramen] [を] [eat]". Tiny 1-syllable tags called particles stick to the end of words to tell you who is doing what.',
  },
  {
    emoji: '🎉',
    title: 'Zero Plurals, Zero Genders, Zero Conjugation Chaos',
    body: 'No "le/la/der/die/das"! No "I am / you are / he is"! One polite ending — です (desu) or ます (masu) — works for EVERYONE!',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onNavigate,
  onChangeRomajiMode,
}) => {
  const [showSecrets, setShowSecrets] = useState(false);
  const [speakingGreeting, setSpeakingGreeting] = useState(false);

  const greeting = getGreetingForTime(progress.learnerName);
  const belt = getCurrentBelt(progress.xp);
  const dueIds = getDueItemIds(progress.srs);

  const kanaMastered = HIRAGANA_DATA.filter((k) => (progress.srs[k.id]?.level || 0) >= 1).length;
  const phrasesMastered = PHRASES_DATA.filter((p) => (progress.srs[p.id]?.level || 0) >= 1).length;
  const dailyGoalPct = Math.min(100, Math.round((progress.dailyXp / progress.dailyGoal) * 100));

  const handlePlayGreeting = () => {
    playSfx('tap', progress.soundEffects);
    speakJapanese(greeting.jp, {
      slow: progress.slowAudioDefault,
      onStart: () => setSpeakingGreeting(true),
      onEnd: () => setSpeakingGreeting(false),
    });
  };

  return (
    <div className="space-y-4 pb-6 animate-float-up">
      {/* Hero Greeting Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1B1F2A] via-[#262C3D] to-[#1F2937] text-[#FAF6EF] p-5 shadow-lg">
        {/* Subtle Torii decorative motif */}
        <div className="pointer-events-none absolute -right-6 -top-6 text-[120px] opacity-[0.07] font-jp font-black select-none">
          道
        </div>

        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-amber-200 mb-2">
              <Sparkles className="w-3 h-3" />
              JOE’S PERSONAL JAPANESE DOJO
            </div>
            <h1 className="font-jp text-2xl font-black tracking-tight leading-snug">
              {greeting.jp}
            </h1>
            <p className="text-sm text-white/75 mt-0.5">
              {greeting.en} {progress.romajiMode !== 'kana' && <span className="text-amber-300/90">· {greeting.romaji}</span>}
            </p>
          </div>
          <button
            type="button"
            onClick={handlePlayGreeting}
            aria-label="Hear greeting in Japanese"
            className={`shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center bg-[#D94126] text-white shadow-md active:scale-95 transition ${
              speakingGreeting ? 'animate-pulse-ring' : ''
            }`}
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {/* Belt & Daily Progress Strip */}
        <div className="mt-5 rounded-2xl bg-white/10 backdrop-blur-sm p-3.5 border border-white/10">
          <div className="flex items-center justify-between text-xs mb-2">
            <div className="flex items-center gap-2 font-bold">
              <span className="text-base">{belt.current.badge}</span>
              <span>{belt.current.name}</span>
              <span className="font-jp font-normal text-white/65 hidden sm:inline">({belt.current.jpName})</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                <Flame className="w-3.5 h-3.5 fill-amber-300" />
                {progress.streakDays}d
              </span>
              <span className="font-bold text-white/90">{progress.xp} XP</span>
            </div>
          </div>

          <div className="h-2.5 w-full rounded-full bg-black/30 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D94126] via-[#F59E0B] to-[#46B081] transition-all duration-500"
              style={{ width: `${Math.max(6, belt.progressPct)}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-white/70">
            <span>Today’s goal: <strong className="text-white">{progress.dailyXp}/{progress.dailyGoal} XP</strong> ({dailyGoalPct}%)</span>
            <span>
              {belt.xpToNext > 0 ? `${belt.xpToNext} XP to next belt` : 'Max belt unlocked!'}
            </span>
          </div>
        </div>
      </section>

      {/* Quick Stats Row */}
      <section className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('kana')}
          className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-3 text-left shadow-sm active:scale-[0.98] transition"
        >
          <div className="font-jp text-lg font-black text-[#D94126] dark:text-[#F05A3F]">あ</div>
          <div className="mt-1 text-base font-extrabold">{kanaMastered}<span className="text-xs font-medium text-[var(--ink-secondary)]">/46</span></div>
          <div className="text-[11px] font-medium text-[var(--ink-secondary)]">Hiragana</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('phrases')}
          className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-3 text-left shadow-sm active:scale-[0.98] transition"
        >
          <div className="text-lg">🍜</div>
          <div className="mt-1 text-base font-extrabold">{phrasesMastered}<span className="text-xs font-medium text-[var(--ink-secondary)]">/{PHRASES_DATA.length}</span></div>
          <div className="text-[11px] font-medium text-[var(--ink-secondary)]">Phrases</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('quiz', 'srs')}
          className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-3 text-left shadow-sm active:scale-[0.98] transition"
        >
          <div className="text-lg">🧠</div>
          <div className="mt-1 text-base font-extrabold">{dueIds.length > 0 ? dueIds.length : 'Ready'}</div>
          <div className="text-[11px] font-medium text-[var(--ink-secondary)]">SRS Due</div>
        </button>
      </section>

      {/* Joe's Guided 5-Minute Roadmap */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-extrabold tracking-tight">Joe’s Daily 5-Min Blueprint</h2>
            <p className="text-xs text-[var(--ink-secondary)]">Research-backed sequence: Kana → Sound → Real Talk → Recall</p>
          </div>
          <span className="rounded-full bg-[#D94126]/10 px-2.5 py-1 text-[11px] font-bold text-[#D94126] dark:text-[#F05A3F]">
            4 Steps
          </span>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => onNavigate('kana')}
            className="w-full flex items-center gap-3.5 rounded-2xl p-3 bg-[var(--bg-subtle)]/75 hover:bg-[var(--bg-subtle)] text-left active:scale-[0.99] transition"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#D94126]/15 text-[#D94126] dark:text-[#F05A3F] flex items-center justify-center font-jp font-black text-xl shrink-0">
              あ
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold flex items-center gap-1.5">
                1. Hiragana Mnemonics & Drawing
              </div>
              <p className="text-xs text-[var(--ink-secondary)] truncate">
                Learn 5 symbols with picture stories + finger tracing
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--ink-secondary)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('sound')}
            className="w-full flex items-center gap-3.5 rounded-2xl p-3 bg-[var(--bg-subtle)]/75 hover:bg-[var(--bg-subtle)] text-left active:scale-[0.99] transition"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#2B4C7E]/15 text-[#2B4C7E] dark:text-[#6A9BE0] flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold">2. Mora Rhythm & Pitch Ear Lab</div>
              <p className="text-xs text-[var(--ink-secondary)] truncate">
                Why ビル (building) ≠ ビール (beer!) — tap to feel the beat
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--ink-secondary)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('phrases')}
            className="w-full flex items-center gap-3.5 rounded-2xl p-3 bg-[var(--bg-subtle)]/75 hover:bg-[var(--bg-subtle)] text-left active:scale-[0.99] transition"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#46B081] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold">3. Survival Phrases & Tokyo Roleplay</div>
              <p className="text-xs text-[var(--ink-secondary)] truncate">
                Introduce yourself ("ジョーです!") & order midnight ramen
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--ink-secondary)] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="w-full flex items-center gap-3.5 rounded-2xl p-3 bg-gradient-to-r from-[#D94126]/12 to-[#C88A1E]/12 border border-[#D94126]/20 text-left active:scale-[0.99] transition"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#D94126] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold">4. Mini-Tests & Smart Review</div>
              <p className="text-xs text-[var(--ink-secondary)] truncate">
                Audio Ear Trainer, Kana Blitz & Sentence LEGO Builder
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#D94126] dark:text-[#F05A3F] shrink-0" />
          </button>
        </div>
      </section>

      {/* Romaji Training Wheels Control */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-1.5">
          <Eye className="w-4 h-4 text-[#2B4C7E] dark:text-[#6A9BE0]" />
          <h2 className="text-sm font-extrabold">Romaji Training Wheels</h2>
        </div>
        <p className="text-xs text-[var(--ink-secondary)] mb-3">
          Start with Romaji on Day 1, then dial it down as soon as you learn Hiragana — that’s how pros unlock real reading speed!
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'full', label: 'Full', sub: 'ko·n·ni·chi·wa' },
              { id: 'hint', label: 'Tap Hint', sub: 'peek when stuck' },
              { id: 'kana', label: 'Pure Kana', sub: 'ninja mode 🥷' },
            ] as { id: RomajiMode; label: string; sub: string }[]
          ).map((opt) => {
            const active = progress.romajiMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playSfx('tap', progress.soundEffects);
                  onChangeRomajiMode(opt.id);
                }}
                className={`rounded-2xl p-2.5 text-center border transition active:scale-95 ${
                  active
                    ? 'bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A] border-transparent shadow-sm'
                    : 'bg-[var(--bg-subtle)]/70 border-[var(--border-soft)] text-[var(--ink-primary)]'
                }`}
              >
                <div className="text-xs font-extrabold">{opt.label}</div>
                <div className={`text-[10px] mt-0.5 ${active ? 'opacity-75' : 'text-[var(--ink-secondary)]'}`}>
                  {opt.sub}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sensei's Pedagogy Cheat Codes */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => setShowSecrets((s) => !s)}
          className="w-full flex items-center justify-between p-4 text-left"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#C88A1E]/15 text-[#C88A1E] flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold">Sensei’s 4 Secrets to Learn Japanese Fast</div>
              <div className="text-xs text-[var(--ink-secondary)]">Read this once — saves months of confusion!</div>
            </div>
          </div>
          {showSecrets ? (
            <ChevronUp className="w-5 h-5 text-[var(--ink-secondary)]" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[var(--ink-secondary)]" />
          )}
        </button>

        {showSecrets && (
          <div className="px-4 pb-4 space-y-2.5 border-t border-[var(--border-soft)] pt-3 animate-float-up">
            {SENSEI_SECRETS.map((sec) => (
              <div key={sec.title} className="rounded-2xl bg-[var(--bg-subtle)]/65 p-3">
                <div className="text-xs font-extrabold flex items-center gap-1.5">
                  <span>{sec.emoji}</span>
                  <span>{sec.title}</span>
                </div>
                <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
