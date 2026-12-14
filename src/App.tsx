import React, { useState, useEffect } from 'react';
import {
  Home,
  BookOpen,
  Headphones,
  Trophy,
  Moon,
  Sun,
  Settings,
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Turtle,
  Sparkles,
} from 'lucide-react';
import { TabId, UserProgress, RomajiMode } from './types';
import {
  loadProgress,
  saveProgress,
  recordSrsReview,
  addXp,
  DEFAULT_PROGRESS,
} from './utils/progress';
import { getJapaneseVoiceInfo, playSfx, speakJapanese } from './utils/audio';
import { HomeView } from './components/HomeView';
import { KanaDojoView } from './components/KanaDojoView';
import { PhrasesView } from './components/PhrasesView';
import { SoundLabView } from './components/SoundLabView';
import { QuizArenaView, QuizMode } from './components/QuizArenaView';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [quizLaunch, setQuizLaunch] = useState<{ mode?: QuizMode; rowId?: string }>({});
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [voiceInfo, setVoiceInfo] = useState(() => getJapaneseVoiceInfo());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (progress.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.darkMode]);

  useEffect(() => {
    const timer = window.setTimeout(() => setVoiceInfo(getJapaneseVoiceInfo()), 700);
    return () => window.clearTimeout(timer);
  }, []);

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  const handleNavigate = (tab: TabId, subOption?: string) => {
    playSfx('tap', progress.soundEffects);
    if (tab === 'quiz' && subOption === 'srs') {
      setQuizLaunch({ mode: 'srs' });
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartRowQuiz = (rowId: string) => {
    playSfx('tap', progress.soundEffects);
    setQuizLaunch({ mode: 'kana', rowId });
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkItem = (itemId: string, isCorrect: boolean, xp = 10) => {
    setProgress((prev) => recordSrsReview(prev, itemId, isCorrect, xp));
  };

  const handleAddXp = (amount: number) => {
    setProgress((prev) => addXp(prev, amount));
  };

  const handleCompleteRoleplay = (scenarioId: string) => {
    setProgress((prev) => {
      const already = prev.completedRoleplays.includes(scenarioId);
      const next = addXp(prev, 40);
      return {
        ...next,
        completedRoleplays: already ? prev.completedRoleplays : [...prev.completedRoleplays, scenarioId],
      };
    });
    flashToast('Roleplay complete! +40 XP 🍜');
  };

  const handleFinishQuiz = (score: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      quizzesCompleted: prev.quizzesCompleted + 1,
      bestBlitzScore: Math.max(prev.bestBlitzScore, score),
    }));
    if (score === total && total > 0) {
      flashToast('PERFECT SCORE! すごい！ 🏆');
    }
  };

  const handleChangeRomaji = (mode: RomajiMode) => {
    setProgress((prev) => ({ ...prev, romajiMode: mode }));
    flashToast(
      mode === 'kana'
        ? 'Ninja Mode: Pure Kana ON! 🥷'
        : mode === 'hint'
        ? 'Tap-Hint Romaji ON 👀'
        : 'Full Romaji ON'
    );
  };

  const navItems: { id: TabId; label: string; icon?: React.ComponentType<{ className?: string }>; jpIcon?: string }[] = [
    { id: 'home', label: 'Dojo', icon: Home },
    { id: 'kana', label: 'Kana', jpIcon: 'あ' },
    { id: 'phrases', label: 'Speak', icon: BookOpen },
    { id: 'sound', label: 'Sound', icon: Headphones },
    { id: 'quiz', label: 'Tests', icon: Trophy },
  ];

  return (
    <div className="min-h-dvh washi-bg text-[var(--ink-primary)] flex flex-col">
      {/* Compact Sticky Top App Bar */}
      <header className="sticky top-0 z-30 pt-safe bg-[var(--bg-washi)]/85 backdrop-blur-md border-b border-[var(--border-soft)]">
        <div className="mx-auto max-w-lg px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 text-left active:scale-95 transition"
          >
            <div className="w-9 h-9 rounded-xl bg-[#D94126] text-white font-jp font-black text-lg flex items-center justify-center shadow-sm">
              日
            </div>
            <div>
              <div className="text-sm font-black tracking-tight leading-none">
                Japanese Joe
              </div>
              <div className="font-jp text-[10px] font-bold text-[var(--ink-secondary)] mt-0.5">
                ジョーの日本語道場
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            <div className="rounded-full bg-[var(--bg-card)] border border-[var(--border-soft)] px-2.5 py-1 text-xs font-extrabold flex items-center gap-1 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#D94126] dark:text-[#F05A3F]" />
              <span>{progress.xp}</span>
            </div>

            <button
              type="button"
              onClick={() => setProgress((p) => ({ ...p, darkMode: !p.darkMode }))}
              aria-label="Toggle dark mode"
              className="w-9 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--border-soft)] flex items-center justify-center text-[var(--ink-secondary)] active:scale-95 transition"
            >
              {progress.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label="Open settings"
              className="w-9 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--border-soft)] flex items-center justify-center text-[var(--ink-secondary)] active:scale-95 transition"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Mobile-Centered Content */}
      <main className="flex-1 mx-auto w-full max-w-lg px-4 pt-4 pb-24">
        {activeTab === 'home' && (
          <HomeView
            progress={progress}
            onNavigate={handleNavigate}
            onChangeRomajiMode={handleChangeRomaji}
          />
        )}

        {activeTab === 'kana' && (
          <KanaDojoView
            progress={progress}
            onMarkItem={handleMarkItem}
            onAddXp={handleAddXp}
            onStartRowQuiz={handleStartRowQuiz}
          />
        )}

        {activeTab === 'phrases' && (
          <PhrasesView
            progress={progress}
            onMarkItem={handleMarkItem}
            onCompleteRoleplay={handleCompleteRoleplay}
          />
        )}

        {activeTab === 'sound' && (
          <SoundLabView progress={progress} onAddXp={handleAddXp} />
        )}

        {activeTab === 'quiz' && (
          <QuizArenaView
            progress={progress}
            initialMode={quizLaunch.mode}
            initialRowId={quizLaunch.rowId}
            onConsumeInitial={() => setQuizLaunch({})}
            onRecordAnswer={handleMarkItem}
            onFinishQuiz={handleFinishQuiz}
          />
        )}
      </main>

      {/* Floating Celebration Toast */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A] px-4 py-2 text-xs font-extrabold shadow-xl animate-pop whitespace-nowrap">
          {toast}
        </div>
      )}

      {/* Thumb-Friendly Bottom Tab Bar (Native Mobile App Feel) */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-[var(--bg-card)]/92 backdrop-blur-lg border-t border-[var(--border-soft)] pb-safe"
      >
        <div className="mx-auto max-w-lg grid grid-cols-5 px-2 pt-1.5">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition active:scale-95 ${
                  active
                    ? 'text-[#D94126] dark:text-[#F05A3F]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                <div
                  className={`w-10 h-7 rounded-xl flex items-center justify-center transition ${
                    active ? 'bg-[#D94126]/12 dark:bg-[#F05A3F]/18' : ''
                  }`}
                >
                  {Icon ? (
                    <Icon className="w-5 h-5" />
                  ) : (
                    <span className="font-jp text-lg font-black leading-none">{item.jpIcon}</span>
                  )}
                </div>
                <span className={`text-[10px] mt-0.5 ${active ? 'font-extrabold' : 'font-semibold'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Settings Drawer / Modal */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setShowSettings(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-5 shadow-2xl space-y-4 animate-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">Dojo Settings</h2>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-8 h-8 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Learner Name */}
            <div>
              <label className="block text-xs font-bold text-[var(--ink-secondary)] mb-1">
                Learner Name
              </label>
              <input
                type="text"
                value={progress.learnerName}
                onChange={(e) =>
                  setProgress((p) => ({ ...p, learnerName: e.target.value.slice(0, 20) || 'Joe' }))
                }
                className="w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#D94126]"
              />
            </div>

            {/* Toggles */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setProgress((p) => ({ ...p, soundEffects: !p.soundEffects }))}
                className="w-full flex items-center justify-between rounded-2xl bg-[var(--bg-subtle)]/75 p-3 text-left"
              >
                <div className="flex items-center gap-2.5 text-xs font-bold">
                  {progress.soundEffects ? <Volume2 className="w-4 h-4 text-[#2E7D5B]" /> : <VolumeX className="w-4 h-4 text-[var(--ink-secondary)]" />}
                  Chimes & Metronome Effects
                </div>
                <span className="text-xs font-extrabold text-[#D94126] dark:text-[#F05A3F]">
                  {progress.soundEffects ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setProgress((p) => ({ ...p, slowAudioDefault: !p.slowAudioDefault }))}
                className="w-full flex items-center justify-between rounded-2xl bg-[var(--bg-subtle)]/75 p-3 text-left"
              >
                <div className="flex items-center gap-2.5 text-xs font-bold">
                  <Turtle className="w-4 h-4 text-[#2B4C7E] dark:text-[#6A9BE0]" />
                  Slow Tutor Voice by Default
                </div>
                <span className="text-xs font-extrabold text-[#D94126] dark:text-[#F05A3F]">
                  {progress.slowAudioDefault ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>

            {/* Voice Engine Diagnostics */}
            <div className="rounded-2xl bg-[var(--bg-subtle)]/60 p-3 text-xs space-y-1.5">
              <div className="font-extrabold flex items-center justify-between">
                <span>Japanese Voice Status</span>
                <button
                  type="button"
                  onClick={() => speakJapanese('こんにちは、ジョー！がんばってね！', { slow: progress.slowAudioDefault })}
                  className="text-[#D94126] dark:text-[#F05A3F] underline"
                >
                  Test Voice
                </button>
              </div>
              <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
                {voiceInfo.voiceName} · {voiceInfo.clipCount} bundled MP3 clips ready! Works on iPhone, Android, desktop & offline with zero OS voice setup needed.
              </p>
            </div>

            {/* Reset Progress */}
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all XP and SRS progress for Joe?')) {
                  setProgress({ ...DEFAULT_PROGRESS });
                  setShowSettings(false);
                  flashToast('Fresh start in the Dojo! 🥋');
                }
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#D94126]/30 py-2.5 text-xs font-extrabold text-[#D94126] dark:text-[#F05A3F] active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Dojo Progress
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
