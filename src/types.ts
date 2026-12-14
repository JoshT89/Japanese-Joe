export type RomajiMode = 'full' | 'hint' | 'kana';

export type TabId = 'home' | 'kana' | 'phrases' | 'sound' | 'quiz';

export interface KanaItem {
  id: string;
  char: string;
  katakana: string;
  romaji: string;
  row: string;
  rowLabel: string;
  soundTip: string;
  mnemonicTitle: string;
  mnemonicStory: string;
  visualEmoji: string;
  strokeCount: number;
  strokeHint: string;
  exampleWord: {
    jp: string;
    romaji: string;
    meaning: string;
  };
}

export interface PhraseToken {
  jp: string;
  romaji: string;
  gloss: string;
  isParticle?: boolean;
}

export interface PhraseItem {
  id: string;
  packId: string;
  jp: string;
  kana: string;
  romaji: string;
  english: string;
  literal: string;
  pitchPattern: ('H' | 'L')[];
  morae: string[];
  culturalTip: string;
  formality: 'casual' | 'polite' | 'universal';
  tokens: PhraseToken[];
}

export interface PhrasePack {
  id: string;
  title: string;
  jpTitle: string;
  subtitle: string;
  emoji: string;
  accentColor: string;
}

export interface PitchPair {
  id: string;
  category: 'pitch' | 'long-vowel' | 'double-consonant';
  categoryLabel: string;
  lessonTitle: string;
  explanation: string;
  a: {
    jp: string;
    kana: string;
    romaji: string;
    meaning: string;
    morae: string[];
    pitch: ('H' | 'L')[];
    emoji: string;
  };
  b: {
    jp: string;
    kana: string;
    romaji: string;
    meaning: string;
    morae: string[];
    pitch: ('H' | 'L')[];
    emoji: string;
  };
}

export interface RoleplayStep {
  speaker: 'partner' | 'joe';
  partnerName?: string;
  partnerEmoji?: string;
  jp: string;
  kana: string;
  romaji: string;
  english: string;
  choices?: {
    jp: string;
    kana: string;
    romaji: string;
    english: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface RoleplayScenario {
  id: string;
  title: string;
  jpTitle: string;
  setting: string;
  emoji: string;
  steps: RoleplayStep[];
}

export interface ParticleLesson {
  id: string;
  particle: string;
  pronounced: string;
  nickname: string;
  tagline: string;
  color: string;
  analogy: string;
  exampleJp: string;
  exampleKana: string;
  exampleRomaji: string;
  exampleEnglish: string;
  commonMistake: string;
}

export interface SrsRecord {
  id: string;
  level: number; // 0 = new, 1..5 mastery
  correctCount: number;
  wrongCount: number;
  lastReviewed: number;
  nextReview: number;
}

export interface UserProgress {
  learnerName: string;
  xp: number;
  streakDays: number;
  lastStudyDate: string;
  dailyXp: number;
  dailyGoal: number;
  romajiMode: RomajiMode;
  darkMode: boolean;
  soundEffects: boolean;
  slowAudioDefault: boolean;
  srs: Record<string, SrsRecord>;
  completedRoleplays: string[];
  quizzesCompleted: number;
  bestBlitzScore: number;
}
