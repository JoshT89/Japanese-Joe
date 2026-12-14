import React, { useState, useEffect, useCallback } from 'react';
import {
  Brain,
  Zap,
  Headphones,
  Blocks,
  Volume2,
  Turtle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Flame,
  Trophy,
  Lightbulb,
  ChevronLeft,
} from 'lucide-react';
import { HIRAGANA_DATA, KANA_ROWS } from '../data/kanaData';
import { PHRASES_DATA } from '../data/phrasesData';
import { UserProgress } from '../types';
import { speakJapanese, playSfx } from '../utils/audio';
import { getDueItemIds } from '../utils/progress';

export type QuizMode = 'lobby' | 'srs' | 'kana' | 'audio' | 'builder';

interface QuizQuestion {
  id: string;
  itemId: string;
  kind: 'kana-mc' | 'audio-mc' | 'builder';
  promptMain: string;
  promptSub?: string;
  audioText: string;
  hint?: string;
  // For multiple choice
  options?: { label: string; sub?: string; isCorrect: boolean }[];
  // For sentence LEGO builder
  correctTokens?: { jp: string; romaji: string }[];
  shuffledTokens?: { id: string; jp: string; romaji: string }[];
  explanation: string;
}

interface QuizArenaViewProps {
  progress: UserProgress;
  initialMode?: QuizMode;
  initialRowId?: string;
  onConsumeInitial?: () => void;
  onRecordAnswer: (itemId: string, isCorrect: boolean, xp: number) => void;
  onFinishQuiz: (score: number, total: number) => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildKanaQuestion(kanaId: string, pool = HIRAGANA_DATA): QuizQuestion {
  const item = HIRAGANA_DATA.find((k) => k.id === kanaId) || HIRAGANA_DATA[0];
  const distractors = shuffle(pool.filter((k) => k.id !== item.id && k.romaji !== item.romaji)).slice(0, 3);
  const options = shuffle([
    { label: item.romaji, sub: item.exampleWord.meaning, isCorrect: true },
    ...distractors.map((d) => ({ label: d.romaji, sub: d.exampleWord.meaning, isCorrect: false })),
  ]);
  return {
    id: `q-${item.id}-${Math.random()}`,
    itemId: item.id,
    kind: 'kana-mc',
    promptMain: item.char,
    promptSub: `Katakana twin: ${item.katakana}`,
    audioText: item.char,
    hint: `${item.visualEmoji} ${item.mnemonicTitle}: ${item.mnemonicStory}`,
    options,
    explanation: `${item.char} = "${item.romaji}" (${item.mnemonicTitle})`,
  };
}

function buildAudioPhraseQuestion(phraseId: string): QuizQuestion {
  const item = PHRASES_DATA.find((p) => p.id === phraseId) || PHRASES_DATA[0];
  const distractors = shuffle(PHRASES_DATA.filter((p) => p.id !== item.id)).slice(0, 3);
  const options = shuffle([
    { label: item.english, sub: item.jp, isCorrect: true },
    ...distractors.map((d) => ({ label: d.english, sub: d.jp, isCorrect: false })),
  ]);
  return {
    id: `q-aud-${item.id}-${Math.random()}`,
    itemId: item.id,
    kind: 'audio-mc',
    promptMain: 'Listen carefully!',
    promptSub: 'Tap the speaker to replay normal or slow',
    audioText: item.jp,
    hint: `Starts with "${item.morae.slice(0, 2).join('')}" (${item.romaji.slice(0, 4)}...)`,
    options,
    explanation: `${item.jp} (${item.romaji}) = "${item.english}"`,
  };
}

function buildBuilderQuestion(phraseId: string): QuizQuestion {
  const item = PHRASES_DATA.find((p) => p.id === phraseId) || PHRASES_DATA[6];
  const correctTokens = item.tokens.map((t) => ({ jp: t.jp, romaji: t.romaji }));
  // Add 1 plausible distractor tile if sentence has <= 3 tokens so it's fun!
  const distractorPool = [
    { jp: 'は', romaji: 'wa' },
    { jp: 'を', romaji: 'o' },
    { jp: 'どこ', romaji: 'doko' },
    { jp: 'みず', romaji: 'mizu' },
    { jp: 'ね', romaji: 'ne' },
  ].filter((d) => !correctTokens.some((c) => c.jp === d.jp));

  const extra = correctTokens.length <= 3 ? distractorPool.slice(0, 1) : [];
  const shuffledTokens = shuffle(
    [...correctTokens, ...extra].map((t, idx) => ({
      id: `tok-${idx}-${t.jp}`,
      jp: t.jp,
      romaji: t.romaji,
    }))
  );

  return {
    id: `q-bld-${item.id}-${Math.random()}`,
    itemId: item.id,
    kind: 'builder',
    promptMain: item.english,
    promptSub: `Literal: “${item.literal}”`,
    audioText: item.jp,
    hint: `First piece is "${correctTokens[0].jp}" (${correctTokens[0].romaji})`,
    correctTokens,
    shuffledTokens,
    explanation: `${item.jp} (${item.romaji})`,
  };
}

export const QuizArenaView: React.FC<QuizArenaViewProps> = ({
  progress,
  initialMode,
  initialRowId,
  onConsumeInitial,
  onRecordAnswer,
  onFinishQuiz,
}) => {
  const [mode, setMode] = useState<QuizMode>('lobby');
  const [selectedRow, setSelectedRow] = useState<string>('a');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [answered, setAnswered] = useState<'none' | 'correct' | 'wrong'>('none');
  const [pickedOptionIdx, setPickedOptionIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [missed, setMissed] = useState<{ label: string; audio: string }[]>([]);
  const [finished, setFinished] = useState(false);

  // Builder selection state
  const [placedTokenIds, setPlacedTokenIds] = useState<string[]>([]);

  const startSession = useCallback(
    (targetMode: Exclude<QuizMode, 'lobby'>, rowOverride?: string) => {
      let generated: QuizQuestion[] = [];

      if (targetMode === 'kana') {
        const r = rowOverride || selectedRow;
        const rowPool =
          r === 'all' ? HIRAGANA_DATA : HIRAGANA_DATA.filter((k) => k.row === r);
        const picks = shuffle(rowPool);
        // Repeat up to 8 questions if a small row (e.g. 3 or 5 items)
        while (picks.length < Math.min(8, rowPool.length * 2)) {
          picks.push(...shuffle(rowPool));
        }
        generated = picks.slice(0, 8).map((k) => buildKanaQuestion(k.id, HIRAGANA_DATA));
      } else if (targetMode === 'audio') {
        const picks = shuffle(PHRASES_DATA).slice(0, 7);
        generated = picks.map((p) => buildAudioPhraseQuestion(p.id));
      } else if (targetMode === 'builder') {
        const multiTokenPhrases = PHRASES_DATA.filter((p) => p.tokens.length >= 2);
        const picks = shuffle(multiTokenPhrases).slice(0, 6);
        generated = picks.map((p) => buildBuilderQuestion(p.id));
      } else {
        // Smart SRS mixed queue
        const dueIds = getDueItemIds(progress.srs);
        const dueKana = dueIds.filter((id) => id.startsWith('kana-'));
        const duePhrases = dueIds.filter((id) => id.startsWith('phr-'));

        const kanaList =
          dueKana.length >= 3
            ? dueKana.slice(0, 4)
            : shuffle(HIRAGANA_DATA.slice(0, 15))
                .slice(0, 4)
                .map((k) => k.id);

        const phraseList =
          duePhrases.length >= 2
            ? duePhrases.slice(0, 3)
            : shuffle(PHRASES_DATA)
                .slice(0, 3)
                .map((p) => p.id);

        generated = shuffle([
          ...kanaList.map((id) => buildKanaQuestion(id)),
          ...phraseList.slice(0, 2).map((id) => buildAudioPhraseQuestion(id)),
          ...phraseList
            .slice(2, 3)
            .filter((id) => (PHRASES_DATA.find((p) => p.id === id)?.tokens.length || 0) >= 2)
            .map((id) => buildBuilderQuestion(id)),
        ]);
      }

      setMode(targetMode);
      setQuestions(generated);
      setQIdx(0);
      setCombo(0);
      setScore(0);
      setSessionXp(0);
      setAnswered('none');
      setPickedOptionIdx(null);
      setShowHint(false);
      setMissed([]);
      setPlacedTokenIds([]);
      setFinished(false);

      if (generated[0]?.kind === 'audio-mc') {
        setTimeout(() => speakJapanese(generated[0].audioText, { slow: progress.slowAudioDefault }), 250);
      }
    },
    [progress.srs, progress.slowAudioDefault, selectedRow]
  );

  useEffect(() => {
    if (initialMode && initialMode !== 'lobby') {
      if (initialRowId) setSelectedRow(initialRowId);
      startSession(initialMode, initialRowId);
      onConsumeInitial?.();
    }
  }, [initialMode, initialRowId, startSession, onConsumeInitial]);

  const currentQ = questions[qIdx];

  const handleMultipleChoice = (idx: number) => {
    if (answered !== 'none' || !currentQ || !currentQ.options) return;
    const opt = currentQ.options[idx];
    setPickedOptionIdx(idx);

    // Always speak the Japanese sound on answer to fuse sound & recognition!
    speakJapanese(currentQ.audioText, { slow: false });

    if (opt.isCorrect) {
      const nextCombo = combo + 1;
      const xpEarned = 12 + Math.min(10, nextCombo * 2);
      setAnswered('correct');
      setCombo(nextCombo);
      setScore((s) => s + 1);
      setSessionXp((x) => x + xpEarned);
      playSfx('correct', progress.soundEffects);
      onRecordAnswer(currentQ.itemId, true, xpEarned);
    } else {
      setAnswered('wrong');
      setCombo(0);
      setMissed((m) => [...m, { label: currentQ.explanation, audio: currentQ.audioText }]);
      playSfx('wrong', progress.soundEffects);
      onRecordAnswer(currentQ.itemId, false, 3);
    }
  };

  const handleCheckBuilder = () => {
    if (answered !== 'none' || !currentQ || !currentQ.correctTokens || !currentQ.shuffledTokens) return;
    const builtJp = placedTokenIds
      .map((id) => currentQ.shuffledTokens?.find((t) => t.id === id)?.jp || '')
      .join('');
    const targetJp = currentQ.correctTokens.map((t) => t.jp).join('');

    speakJapanese(currentQ.audioText, { slow: false });

    if (builtJp === targetJp) {
      const nextCombo = combo + 1;
      const xpEarned = 18 + Math.min(12, nextCombo * 2);
      setAnswered('correct');
      setCombo(nextCombo);
      setScore((s) => s + 1);
      setSessionXp((x) => x + xpEarned);
      playSfx('correct', progress.soundEffects);
      onRecordAnswer(currentQ.itemId, true, xpEarned);
    } else {
      setAnswered('wrong');
      setCombo(0);
      setMissed((m) => [...m, { label: currentQ.explanation, audio: currentQ.audioText }]);
      playSfx('wrong', progress.soundEffects);
      onRecordAnswer(currentQ.itemId, false, 4);
    }
  };

  const handleNext = () => {
    if (qIdx + 1 >= questions.length) {
      setFinished(true);
      playSfx('levelup', progress.soundEffects);
      onFinishQuiz(score, questions.length);
      return;
    }
    const nextQ = questions[qIdx + 1];
    setQIdx((i) => i + 1);
    setAnswered('none');
    setPickedOptionIdx(null);
    setShowHint(false);
    setPlacedTokenIds([]);
    if (nextQ.kind === 'audio-mc') {
      setTimeout(() => speakJapanese(nextQ.audioText, { slow: progress.slowAudioDefault }), 220);
    }
  };

  // LOBBY VIEW
  if (mode === 'lobby') {
    const dueCount = getDueItemIds(progress.srs).length;
    return (
      <div className="space-y-4 pb-6 animate-float-up">
        <section className="rounded-3xl bg-gradient-to-br from-[#D94126] to-[#A62814] text-white p-5 shadow-lg">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
            Active Recall · Test Arena
          </div>
          <h1 className="text-xl font-black tracking-tight mt-0.5">
            Lock It Into Long-Term Memory
          </h1>
          <p className="text-xs text-white/85 mt-1 leading-relaxed">
            Short 60-second drills beat hours of passive rereading! Pick a challenge below and build your streak.
          </p>
        </section>

        {/* Smart SRS Review Hero Button */}
        <button
          type="button"
          onClick={() => startSession('srs')}
          className="w-full rounded-3xl bg-[var(--bg-card)] border-2 border-[#D94126]/35 p-4 text-left shadow-sm active:scale-[0.99] transition flex items-center gap-4"
        >
          <div className="w-13 h-13 rounded-2xl bg-[#D94126]/15 text-[#D94126] dark:text-[#F05A3F] flex items-center justify-center shrink-0">
            <Brain className="w-7 h-7" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold">Smart Daily Review</span>
              <span className="rounded-full bg-[#D94126] text-white px-2 py-0.5 text-[10px] font-extrabold">
                {dueCount > 0 ? `${dueCount} due` : 'Starter Mix'}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              Spaced repetition automatically drills your trickiest kana & phrases right before you forget them!
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-[#D94126] shrink-0" />
        </button>

        {/* Kana Blitz Card with Row Selector */}
        <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold">Hiragana Blitz (Pick a Row!)</h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Rapid-fire character recognition with instant audio + mnemonic hints
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedRow('all')}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-extrabold border transition ${
                selectedRow === 'all'
                  ? 'bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A] border-transparent'
                  : 'bg-[var(--bg-subtle)] border-[var(--border-soft)] text-[var(--ink-secondary)]'
              }`}
            >
              All 46
            </button>
            {KANA_ROWS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRow(r.id)}
                className={`shrink-0 rounded-xl px-3 py-1.5 font-jp text-xs font-extrabold border transition ${
                  selectedRow === r.id
                    ? 'bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A] border-transparent'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-soft)] text-[var(--ink-secondary)]'
                }`}
              >
                {r.jpLabel}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => startSession('kana')}
            className="w-full rounded-2xl bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A] py-3 text-xs font-extrabold active:scale-[0.98] transition"
          >
            Start Kana Blitz →
          </button>
        </div>

        {/* Audio Ear Trainer & Sentence LEGO Builder */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => startSession('audio')}
            className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 text-left shadow-sm active:scale-[0.98] transition space-y-2"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#2B4C7E]/15 text-[#2B4C7E] dark:text-[#6A9BE0] flex items-center justify-center">
              <Headphones className="w-5 h-5" />
            </div>
            <div className="text-sm font-extrabold">Audio Ear Trainer</div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              Hear spoken Japanese phrases with zero text clues and pick the right meaning!
            </p>
            <div className="text-xs font-extrabold text-[#2B4C7E] dark:text-[#6A9BE0] pt-1">
              Train Ears →
            </div>
          </button>

          <button
            type="button"
            onClick={() => startSession('builder')}
            className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 text-left shadow-sm active:scale-[0.98] transition space-y-2"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#46B081] flex items-center justify-center">
              <Blocks className="w-5 h-5" />
            </div>
            <div className="text-sm font-extrabold">Sentence LEGO Builder</div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              Snap Japanese word & particle tiles together in the right order to speak!
            </p>
            <div className="text-xs font-extrabold text-[#2E7D5B] dark:text-[#46B081] pt-1">
              Build Sentences →
            </div>
          </button>
        </div>
      </div>
    );
  }

  // RESULTS SUMMARY VIEW
  if (finished) {
    const pct = Math.round((score / Math.max(1, questions.length)) * 100);
    return (
      <div className="space-y-4 pb-6 animate-pop">
        <div className="rounded-3xl bg-gradient-to-br from-[#1B1F2A] to-[#262F42] text-white p-6 text-center shadow-xl space-y-3">
          <div className="mx-auto w-16 h-16 rounded-3xl bg-amber-400/20 text-amber-300 flex items-center justify-center">
            <Trophy className="w-9 h-9" />
          </div>
          <div className="font-jp text-2xl font-black">
            {pct >= 80 ? 'すばらしい、ジョー！' : 'よくがんばった、ジョー！'}
          </div>
          <p className="text-sm text-white/80">
            {pct >= 80
              ? 'Crushed it! Your Japanese neural pathways are firing!'
              : 'Awesome reps! Every mistake tells the SRS exactly what to reinforce.'}
          </p>

          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="rounded-2xl bg-white/10 p-3">
              <div className="text-xl font-black">{pct}%</div>
              <div className="text-[10px] text-white/70 uppercase font-bold">Accuracy</div>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <div className="text-xl font-black">
                {score}/{questions.length}
              </div>
              <div className="text-[10px] text-white/70 uppercase font-bold">Correct</div>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <div className="text-xl font-black text-amber-300">+{sessionXp}</div>
              <div className="text-[10px] text-white/70 uppercase font-bold">XP Earned</div>
            </div>
          </div>
        </div>

        {missed.length > 0 && (
          <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 space-y-2.5 shadow-sm">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink-secondary)]">
              Quick Recap of Tricky Ones (Tap to Hear)
            </h2>
            {missed.map((m, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => speakJapanese(m.audio)}
                className="w-full flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-subtle)]/70 p-3 text-left active:scale-[0.99]"
              >
                <span className="font-jp text-xs font-bold">{m.label}</span>
                <Volume2 className="w-4 h-4 text-[#D94126] shrink-0" />
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setMode('lobby')}
            className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-soft)] py-3.5 text-xs font-extrabold active:scale-95 transition"
          >
            All Quiz Modes
          </button>
          <button
            type="button"
            onClick={() => startSession(mode)}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#D94126] text-white py-3.5 text-xs font-extrabold shadow active:scale-95 transition"
          >
            <RotateCcw className="w-4 h-4" />
            Go Again!
          </button>
        </div>
      </div>
    );
  }

  if (!currentQ) return null;

  const progressPct = Math.round(((qIdx + (answered !== 'none' ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="space-y-4 pb-6 animate-float-up">
      {/* Top Quiz HUD */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setMode('lobby')}
          aria-label="Exit quiz"
          className="w-9 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--border-soft)] flex items-center justify-center shrink-0 active:scale-95"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex-1 h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D94126] to-[#2E7D5B] transition-all duration-300"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs font-extrabold">
          {combo >= 2 && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 px-2 py-0.5 animate-pop">
              <Flame className="w-3.5 h-3.5 fill-current" /> {combo}x
            </span>
          )}
          <span className="text-[var(--ink-secondary)]">
            {qIdx + 1}/{questions.length}
          </span>
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-5 shadow-sm text-center space-y-3">
        {currentQ.kind === 'kana-mc' && (
          <>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
              What sound does this Hiragana make?
            </div>
            <div className="font-jp text-8xl font-black leading-none py-2 select-none text-[var(--ink-primary)]">
              {currentQ.promptMain}
            </div>
            <div className="text-xs text-[var(--ink-secondary)]">{currentQ.promptSub}</div>
          </>
        )}

        {currentQ.kind === 'audio-mc' && (
          <>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#2B4C7E] dark:text-[#6A9BE0]">
              Audio Ear Trainer
            </div>
            <div className="text-base font-extrabold">{currentQ.promptMain}</div>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => speakJapanese(currentQ.audioText, { slow: false })}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#D94126] text-white px-5 py-3.5 text-sm font-extrabold shadow-md active:scale-95 transition"
              >
                <Volume2 className="w-5 h-5" />
                Play Audio
              </button>
              <button
                type="button"
                onClick={() => speakJapanese(currentQ.audioText, { slow: true })}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-[var(--bg-subtle)] text-[var(--ink-primary)] px-4 py-3.5 text-xs font-extrabold active:scale-95 transition"
              >
                <Turtle className="w-4 h-4" />
                Slow
              </button>
            </div>
          </>
        )}

        {currentQ.kind === 'builder' && (
          <>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#2E7D5B] dark:text-[#46B081]">
              Build this Japanese sentence!
            </div>
            <div className="text-xl font-black text-[var(--ink-primary)]">
              “{currentQ.promptMain}”
            </div>
            <div className="text-xs text-[var(--ink-secondary)]">{currentQ.promptSub}</div>
          </>
        )}

        {/* Optional Hint Trigger */}
        {currentQ.hint && answered === 'none' && (
          <div className="pt-1">
            {showHint ? (
              <div className="rounded-2xl bg-amber-500/12 border border-amber-500/20 px-3 py-2 text-xs text-amber-900 dark:text-amber-200 animate-pop">
                {currentQ.hint}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink-secondary)] hover:text-[#D94126]"
              >
                <Lightbulb className="w-3.5 h-3.5" /> Need a hint?
              </button>
            )}
          </div>
        )}
      </div>

      {/* Answer Interaction Area */}
      {currentQ.options ? (
        <div className="grid grid-cols-2 gap-2.5">
          {currentQ.options.map((opt, idx) => {
            const isPicked = pickedOptionIdx === idx;
            let stateStyle = 'bg-[var(--bg-card)] border-[var(--border-soft)] text-[var(--ink-primary)]';
            if (answered !== 'none') {
              if (opt.isCorrect) {
                stateStyle = 'bg-[#2E7D5B] text-white border-transparent shadow-md';
              } else if (isPicked && !opt.isCorrect) {
                stateStyle = 'bg-[#D94126] text-white border-transparent animate-shake';
              } else {
                stateStyle = 'bg-[var(--bg-card)] border-[var(--border-soft)] opacity-50';
              }
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={answered !== 'none'}
                onClick={() => handleMultipleChoice(idx)}
                className={`rounded-2xl border p-4 text-center transition active:scale-[0.97] ${stateStyle}`}
              >
                <div className={currentQ.kind === 'kana-mc' ? 'text-2xl font-black' : 'text-sm font-extrabold leading-snug'}>
                  {opt.label}
                </div>
                {answered !== 'none' && opt.sub && (
                  <div className="font-jp text-[11px] opacity-85 mt-1">{opt.sub}</div>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        /* Sentence LEGO Builder Workspace */
        <div className="space-y-3">
          {/* Drop / Assembly Zone */}
          <div className="min-h-[76px] rounded-3xl border-2 border-dashed border-[var(--border-soft)] bg-[var(--bg-card)] p-3 flex flex-wrap items-center gap-2">
            {placedTokenIds.length === 0 ? (
              <span className="text-xs text-[var(--ink-secondary)] mx-auto">
                Tap Japanese tiles below in order to build the sentence...
              </span>
            ) : (
              placedTokenIds.map((tid) => {
                const tok = currentQ.shuffledTokens?.find((t) => t.id === tid);
                if (!tok) return null;
                return (
                  <button
                    key={tid}
                    type="button"
                    disabled={answered !== 'none'}
                    onClick={() => setPlacedTokenIds((ids) => ids.filter((id) => id !== tid))}
                    className="rounded-2xl bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A] px-3.5 py-2 text-left shadow-sm active:scale-95 transition animate-pop"
                  >
                    <div className="font-jp text-sm font-black leading-none">{tok.jp}</div>
                    {progress.romajiMode !== 'kana' && (
                      <div className="text-[10px] opacity-80 mt-0.5">{tok.romaji}</div>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Available Tile Tray */}
          <div className="flex flex-wrap justify-center gap-2">
            {currentQ.shuffledTokens?.map((tok) => {
              const used = placedTokenIds.includes(tok.id);
              return (
                <button
                  key={tok.id}
                  type="button"
                  disabled={used || answered !== 'none'}
                  onClick={() => {
                    playSfx('tap', progress.soundEffects);
                    speakJapanese(tok.jp);
                    setPlacedTokenIds((ids) => [...ids, tok.id]);
                  }}
                  className={`rounded-2xl border px-3.5 py-2.5 text-left transition active:scale-95 ${
                    used
                      ? 'opacity-25 border-dashed border-[var(--border-soft)] bg-transparent'
                      : 'bg-[var(--bg-card)] border-[var(--border-soft)] shadow-sm'
                  }`}
                >
                  <div className="font-jp text-base font-black leading-none">{tok.jp}</div>
                  {progress.romajiMode !== 'kana' && (
                    <div className="text-[10px] font-bold text-[#D94126] dark:text-[#F05A3F] mt-0.5">
                      {tok.romaji}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {answered === 'none' && (
            <button
              type="button"
              disabled={placedTokenIds.length === 0}
              onClick={handleCheckBuilder}
              className="w-full rounded-2xl bg-[#D94126] disabled:opacity-40 text-white py-3.5 text-sm font-extrabold shadow active:scale-[0.98] transition"
            >
              Check Sentence
            </button>
          )}
        </div>
      )}

      {/* Feedback Drawer + Continue Button */}
      {answered !== 'none' && (
        <div
          className={`rounded-3xl p-4 space-y-3 animate-pop ${
            answered === 'correct'
              ? 'bg-[#2E7D5B]/15 border border-[#2E7D5B]/30'
              : 'bg-[#D94126]/12 border border-[#D94126]/30'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              {answered === 'correct' ? (
                <CheckCircle2 className="w-5 h-5 text-[#2E7D5B] dark:text-[#46B081] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-[#D94126] dark:text-[#F05A3F] shrink-0 mt-0.5" />
              )}
              <div>
                <div className="text-sm font-extrabold">
                  {answered === 'correct' ? 'Nice one, Joe!' : 'Good catch — lock this in!'}
                </div>
                <div className="font-jp text-xs text-[var(--ink-primary)] mt-0.5">
                  {currentQ.explanation}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => speakJapanese(currentQ.audioText)}
              className="w-9 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--border-soft)] flex items-center justify-center shrink-0 text-[#D94126] active:scale-95"
              aria-label="Replay pronunciation"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="w-full rounded-2xl bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A] py-3 text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
          >
            {qIdx + 1 >= questions.length ? 'See Dojo Results' : 'Next Question'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
