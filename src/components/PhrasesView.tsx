import React, { useState } from 'react';
import {
  Volume2,
  Turtle,
  CheckCircle2,
  Sparkles,
  MessageCircle,
  Blocks,
  Compass,
  RotateCcw,
  Eye,
} from 'lucide-react';
import {
  PHRASE_PACKS,
  PHRASES_DATA,
  PARTICLE_LESSONS,
  ROLEPLAY_SCENARIOS,
} from '../data/phrasesData';
import { UserProgress, PhraseItem, RoleplayScenario } from '../types';
import { speakJapanese, playSfx } from '../utils/audio';
import { PitchVisualizer } from './PitchVisualizer';

interface PhrasesViewProps {
  progress: UserProgress;
  onMarkItem: (itemId: string, isCorrect: boolean, xp?: number) => void;
  onCompleteRoleplay: (scenarioId: string) => void;
}

type SubTab = 'packs' | 'particles' | 'roleplay';

export const PhrasesView: React.FC<PhrasesViewProps> = ({
  progress,
  onMarkItem,
  onCompleteRoleplay,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('packs');
  const [selectedPackId, setSelectedPackId] = useState<string>('survival');
  const [expandedId, setExpandedId] = useState<string | null>('phr-joe-desu');
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Roleplay state
  const [activeScenario, setActiveScenario] = useState<RoleplayScenario>(ROLEPLAY_SCENARIOS[0]);
  const [rpStepIdx, setRpStepIdx] = useState(0);
  const [rpHistory, setRpHistory] = useState<
    { speaker: 'partner' | 'joe'; jp: string; romaji: string; english: string; feedback?: string }[]
  >([]);
  const [rpFeedback, setRpFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [rpShowPartnerEn, setRpShowPartnerEn] = useState(false);
  const [rpFinished, setRpFinished] = useState(false);

  const packPhrases = PHRASES_DATA.filter((p) => p.packId === selectedPackId);

  const playPhrase = (text: string, id: string, slow = false) => {
    playSfx('tap', progress.soundEffects);
    speakJapanese(text, {
      slow,
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId(null),
    });
  };

  const renderRomaji = (id: string, romaji: string) => {
    if (progress.romajiMode === 'full') {
      return <span className="text-xs font-bold text-[#D94126] dark:text-[#F05A3F]">{romaji}</span>;
    }
    if (progress.romajiMode === 'hint') {
      const shown = !!revealedHints[id];
      return shown ? (
        <span className="text-xs font-bold text-[#D94126] dark:text-[#F05A3F]">{romaji}</span>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setRevealedHints((prev) => ({ ...prev, [id]: true }));
          }}
          className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]"
        >
          <Eye className="w-3 h-3" /> Tap for romaji
        </button>
      );
    }
    return null;
  };

  const resetRoleplay = (scenario: RoleplayScenario) => {
    setActiveScenario(scenario);
    setRpStepIdx(0);
    setRpHistory([]);
    setRpFeedback(null);
    setRpShowPartnerEn(false);
    setRpFinished(false);
    playPhrase(scenario.steps[0].jp, 'rp-init', progress.slowAudioDefault);
  };

  const handleRoleplayChoice = (choice: NonNullable<RoleplayScenario['steps'][0]['choices']>[0]) => {
    const step = activeScenario.steps[rpStepIdx];
    playPhrase(choice.jp, 'rp-choice', false);

    if (!choice.isCorrect) {
      playSfx('wrong', progress.soundEffects);
      setRpFeedback({ ok: false, text: choice.feedback });
      return;
    }

    playSfx('correct', progress.soundEffects);
    setRpFeedback({ ok: true, text: choice.feedback });

    const nextHistory = [
      ...rpHistory,
      { speaker: 'partner' as const, jp: step.jp, romaji: step.romaji, english: step.english },
      { speaker: 'joe' as const, jp: choice.jp, romaji: choice.romaji, english: choice.english, feedback: choice.feedback },
    ];
    setRpHistory(nextHistory);

    if (rpStepIdx + 1 < activeScenario.steps.length) {
      setTimeout(() => {
        const nextStep = activeScenario.steps[rpStepIdx + 1];
        setRpStepIdx((i) => i + 1);
        setRpShowPartnerEn(false);
        setRpFeedback(null);
        playPhrase(nextStep.jp, `rp-step-${rpStepIdx + 1}`, progress.slowAudioDefault);
      }, 1350);
    } else {
      setTimeout(() => {
        setRpFinished(true);
        playSfx('levelup', progress.soundEffects);
        onCompleteRoleplay(activeScenario.id);
      }, 900);
    }
  };

  return (
    <div className="space-y-4 pb-6 animate-float-up">
      {/* Sub-tab Segmented Bar */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-1.5 shadow-sm">
        {(
          [
            { id: 'packs', label: 'Survival', icon: Compass },
            { id: 'particles', label: 'LEGO Glue', icon: Blocks },
            { id: 'roleplay', label: 'Roleplay', icon: MessageCircle },
          ] as { id: SubTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
        ).map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playSfx('tap', progress.soundEffects);
                setSubTab(t.id);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
                active
                  ? 'bg-[#D94126] text-white shadow-sm'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: SURVIVAL PHRASE PACKS */}
      {subTab === 'packs' && (
        <div className="space-y-3.5">
          {/* Pack Selector Cards */}
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {PHRASE_PACKS.map((pack) => {
              const active = selectedPackId === pack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => {
                    playSfx('tap', progress.soundEffects);
                    setSelectedPackId(pack.id);
                  }}
                  className={`shrink-0 w-36 rounded-2xl p-3 text-left border transition active:scale-95 ${
                    active
                      ? 'bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A] border-transparent shadow-md'
                      : 'bg-[var(--bg-card)] border-[var(--border-soft)] text-[var(--ink-primary)]'
                  }`}
                >
                  <div className="text-xl">{pack.emoji}</div>
                  <div className="mt-1.5 text-xs font-extrabold leading-tight">{pack.title}</div>
                  <div className={`font-jp text-[11px] mt-0.5 ${active ? 'opacity-75' : 'text-[var(--ink-secondary)]'}`}>
                    {pack.jpTitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Phrases List */}
          <div className="space-y-3">
            {packPhrases.map((phrase: PhraseItem) => {
              const isExpanded = expandedId === phrase.id;
              const level = progress.srs[phrase.id]?.level || 0;
              return (
                <div
                  key={phrase.id}
                  className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] overflow-hidden shadow-sm transition"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setExpandedId(isExpanded ? null : phrase.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setExpandedId(isExpanded ? null : phrase.id);
                    }}
                    className="p-4 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--ink-secondary)]">
                            {phrase.formality}
                          </span>
                          {level >= 2 && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2E7D5B] dark:text-[#46B081]">
                              <CheckCircle2 className="w-3 h-3" /> Practiced
                            </span>
                          )}
                        </div>

                        <div className="font-jp text-xl font-black tracking-tight text-[var(--ink-primary)] leading-snug">
                          {phrase.jp}
                        </div>

                        <div className="mt-1">{renderRomaji(phrase.id, phrase.romaji)}</div>
                        <div className="mt-1 text-sm font-bold text-[var(--ink-primary)]">
                          {phrase.english}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playPhrase(phrase.jp, phrase.id, false);
                          }}
                          aria-label={`Play ${phrase.english}`}
                          className={`w-11 h-11 rounded-2xl bg-[#D94126] text-white flex items-center justify-center shadow active:scale-95 transition ${
                            speakingId === phrase.id ? 'animate-pulse-ring' : ''
                          }`}
                        >
                          <Volume2 className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playPhrase(phrase.jp, phrase.id + '-slow', true);
                          }}
                          aria-label="Play slowly"
                          title="Slow tutor speed"
                          className="w-11 h-8 rounded-xl bg-[var(--bg-subtle)] text-[var(--ink-secondary)] flex items-center justify-center active:scale-95 transition"
                        >
                          <Turtle className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {!isExpanded && (
                      <div className="mt-2 text-[11px] font-semibold text-[#2B4C7E] dark:text-[#6A9BE0]">
                        Tap card for word breakdown, pitch contour & cultural tip →
                      </div>
                    )}
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-3 border-t border-[var(--border-soft)] bg-[var(--bg-subtle)]/35 space-y-3 animate-float-up">
                      {/* Word-by-word LEGO Breakdown */}
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                          Word-by-Word LEGO Breakdown · Literal: “{phrase.literal}”
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {phrase.tokens.map((tok, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => playPhrase(tok.jp, `${phrase.id}-tok-${i}`, false)}
                              className={`rounded-xl px-2.5 py-1.5 text-left border active:scale-95 transition ${
                                tok.isParticle
                                  ? 'bg-[#D94126]/10 border-[#D94126]/30'
                                  : 'bg-[var(--bg-card)] border-[var(--border-soft)]'
                              }`}
                            >
                              <div className="font-jp text-sm font-black leading-none">{tok.jp}</div>
                              {progress.romajiMode !== 'kana' && (
                                <div className="text-[10px] font-bold text-[#D94126] dark:text-[#F05A3F] mt-0.5">
                                  {tok.romaji}
                                </div>
                              )}
                              <div className="text-[10px] text-[var(--ink-secondary)]">{tok.gloss}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Pitch Contour */}
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1">
                          Natural Pitch Melody
                        </div>
                        <PitchVisualizer morae={phrase.morae} pitch={phrase.pitchPattern} compact />
                      </div>

                      {/* Cultural Insight */}
                      <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-3 text-xs leading-relaxed">
                        <span className="font-extrabold text-[#2E7D5B] dark:text-[#46B081]">Sensei Tip: </span>
                        <span className="text-[var(--ink-primary)]">{phrase.culturalTip}</span>
                      </div>

                      {/* Mark as Practiced */}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('correct', progress.soundEffects);
                            onMarkItem(phrase.id, true, 12);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E7D5B] text-white px-3.5 py-2 text-xs font-extrabold shadow-sm active:scale-95 transition"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          I Can Say This! (+12 XP)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 2: VISUAL PARTICLE LEGOS */}
      {subTab === 'particles' && (
        <div className="space-y-3">
          <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 shadow-sm">
            <h2 className="text-base font-extrabold">The 5 Magic Glue Words (Particles)</h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
              Once Joe knows these 5 tiny 1-syllable stickers, Japanese sentence order stops feeling weird — they snap words together like LEGO bricks!
            </p>
          </div>

          {PARTICLE_LESSONS.map((p) => (
            <div
              key={p.id}
              className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 shadow-sm space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl text-white font-jp text-2xl font-black flex items-center justify-center shadow-sm shrink-0"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.particle}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold flex items-center gap-1.5">
                      <span>{p.nickname}</span>
                      <span className="text-xs font-bold text-[var(--ink-secondary)]">
                        (said “{p.pronounced}”)
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)]">{p.tagline}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[var(--bg-subtle)]/70 p-3 text-xs leading-relaxed">
                <div className="font-semibold text-[var(--ink-primary)]">💡 {p.analogy}</div>
              </div>

              <button
                type="button"
                onClick={() => playPhrase(p.exampleJp, p.id, progress.slowAudioDefault)}
                className="w-full flex items-center justify-between rounded-2xl border border-[var(--border-soft)] p-3 text-left active:scale-[0.99] transition"
              >
                <div>
                  <div className="font-jp text-base font-black">{p.exampleJp}</div>
                  {progress.romajiMode !== 'kana' && (
                    <div className="text-xs font-bold text-[#D94126] dark:text-[#F05A3F]">{p.exampleRomaji}</div>
                  )}
                  <div className="text-xs text-[var(--ink-secondary)]">{p.exampleEnglish}</div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-[#D94126]/12 text-[#D94126] dark:text-[#F05A3F] flex items-center justify-center shrink-0">
                  <Volume2 className="w-4 h-4" />
                </div>
              </button>

              <p className="text-[11px] text-[var(--ink-secondary)]">
                <strong className="text-[var(--ink-primary)]">Watch out:</strong> {p.commonMistake}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 3: INTERACTIVE TOKYO ROLEPLAY */}
      {subTab === 'roleplay' && (
        <div className="space-y-3.5">
          {/* Scenario Picker */}
          <div className="grid grid-cols-2 gap-2.5">
            {ROLEPLAY_SCENARIOS.map((sc) => {
              const selected = activeScenario.id === sc.id;
              const done = progress.completedRoleplays.includes(sc.id);
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => resetRoleplay(sc)}
                  className={`rounded-2xl p-3 text-left border transition active:scale-95 ${
                    selected
                      ? 'bg-[#1B1F2A] dark:bg-[#F5F1E8] text-[#FAF6EF] dark:text-[#1B1F2A] border-transparent shadow-md'
                      : 'bg-[var(--bg-card)] border-[var(--border-soft)] text-[var(--ink-primary)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl">{sc.emoji}</span>
                    {done && <CheckCircle2 className="w-4 h-4 text-[#46B081]" />}
                  </div>
                  <div className="mt-1 text-xs font-extrabold">{sc.title}</div>
                  <div className={`font-jp text-[11px] ${selected ? 'opacity-75' : 'text-[var(--ink-secondary)]'}`}>
                    {sc.jpTitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Roleplay Stage */}
          <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-soft)] p-4 shadow-sm space-y-3.5">
            <div className="flex items-start justify-between gap-2 pb-2 border-b border-[var(--border-soft)]">
              <div>
                <div className="text-sm font-extrabold flex items-center gap-1.5">
                  <span>{activeScenario.emoji}</span>
                  <span>{activeScenario.title}</span>
                </div>
                <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5">{activeScenario.setting}</p>
              </div>
              <button
                type="button"
                onClick={() => resetRoleplay(activeScenario)}
                className="inline-flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--ink-secondary)] active:scale-95"
              >
                <RotateCcw className="w-3 h-3" /> Restart
              </button>
            </div>

            {/* Completed Turns History */}
            <div className="space-y-2.5">
              {rpHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.speaker === 'joe' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs ${
                      msg.speaker === 'joe'
                        ? 'bg-[#D94126] text-white rounded-br-sm'
                        : 'bg-[var(--bg-subtle)] text-[var(--ink-primary)] rounded-bl-sm'
                    }`}
                  >
                    <div className="font-jp text-sm font-bold">{msg.jp}</div>
                    <div className={`text-[11px] mt-0.5 ${msg.speaker === 'joe' ? 'text-white/85' : 'text-[var(--ink-secondary)]'}`}>
                      {msg.english}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {!rpFinished ? (
              <div className="space-y-3">
                {/* Active Partner Prompt */}
                {(() => {
                  const step = activeScenario.steps[rpStepIdx];
                  return (
                    <>
                      <div className="rounded-2xl bg-[var(--bg-subtle)]/85 p-3.5 border border-[var(--border-soft)] animate-pop">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-xs font-extrabold flex items-center gap-1.5">
                            <span>{step.partnerEmoji}</span>
                            <span>{step.partnerName} says:</span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => playPhrase(step.jp, 'rp-cur', false)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#D94126] text-white px-2.5 py-1 text-[11px] font-bold active:scale-95"
                            >
                              <Volume2 className="w-3.5 h-3.5" /> Hear
                            </button>
                            <button
                              type="button"
                              onClick={() => playPhrase(step.jp, 'rp-cur-slow', true)}
                              className="inline-flex items-center rounded-lg bg-[var(--bg-card)] border border-[var(--border-soft)] p-1.5 text-[var(--ink-secondary)] active:scale-95"
                              aria-label="Hear slowly"
                            >
                              <Turtle className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="font-jp text-lg font-black leading-snug">{step.jp}</div>
                        {progress.romajiMode !== 'kana' && (
                          <div className="text-xs font-bold text-[#D94126] dark:text-[#F05A3F] mt-0.5">
                            {step.romaji}
                          </div>
                        )}

                        <div className="mt-2">
                          {rpShowPartnerEn ? (
                            <div className="text-xs font-semibold text-[var(--ink-secondary)]">
                              “{step.english}”
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setRpShowPartnerEn(true)}
                              className="text-[11px] font-bold text-[#2B4C7E] dark:text-[#6A9BE0] underline"
                            >
                              Peek English translation
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Feedback Banner */}
                      {rpFeedback && (
                        <div
                          className={`rounded-2xl p-3 text-xs font-bold animate-pop ${
                            rpFeedback.ok
                              ? 'bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#46B081]'
                              : 'bg-[#D94126]/12 text-[#D94126] dark:text-[#F05A3F] animate-shake'
                          }`}
                        >
                          {rpFeedback.text}
                        </div>
                      )}

                      {/* Joe's Reply Choices */}
                      <div className="space-y-2">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--ink-secondary)]">
                          How should Joe reply? (Step {rpStepIdx + 1}/{activeScenario.steps.length})
                        </div>
                        {step.choices?.map((ch, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleRoleplayChoice(ch)}
                            className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] hover:border-[#D94126] p-3 text-left transition active:scale-[0.98]"
                          >
                            <div className="font-jp text-base font-black">{ch.jp}</div>
                            {progress.romajiMode !== 'kana' && (
                              <div className="text-xs font-bold text-[#D94126] dark:text-[#F05A3F] mt-0.5">
                                {ch.romaji}
                              </div>
                            )}
                            <div className="text-xs text-[var(--ink-secondary)] mt-0.5">{ch.english}</div>
                          </button>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : (
              <div className="rounded-3xl bg-gradient-to-br from-[#2E7D5B] to-[#1F5E43] text-white p-5 text-center space-y-2 animate-pop">
                <div className="text-4xl">🎉</div>
                <div className="font-jp text-xl font-black">すごいね、ジョー！</div>
                <p className="text-xs text-white/90">
                  You nailed the entire {activeScenario.title} conversation! +40 XP earned.
                </p>
                <button
                  type="button"
                  onClick={() => resetRoleplay(activeScenario)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-white text-[#1F5E43] px-4 py-2 text-xs font-extrabold active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Play Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
