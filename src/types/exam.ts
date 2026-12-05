export type SubjectId =
  | 'ipas'
  | 'matematika'
  | 'bahasa_indonesia'
  | 'pancasila'
  | 'bahasa_inggris'
  | 'pai'
  | 'bahasa_arab'
  | 'tryout';

export type ExamMode = 'ujian' | 'latihan';

export type AppView = 'home' | 'exam' | 'result' | 'history' | 'guide';

export type QuestionType =
  | 'multiple_choice'
  | 'short_answer'
  | 'matching'
  | 'essay';

export type QuestionDiagramType =
  | 'ear_anatomy'
  | 'sound_wave'
  | 'factor_tree'
  | 'fraction_compare'
  | 'person_body_shape'
  | 'person_hair'
  | 'person_face';

export interface DiagramParams {
  /** Highlighted part number (1..6) on ear_anatomy diagram */
  earHighlight?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Sound wave mode: pitch (frekuensi) or loudness (amplitudo) */
  waveMode?: 'pitch' | 'loudness';
  /** Dynamic factor tree root and prime steps */
  factorRoot?: number;
  factorPairs?: Array<[number, number]>;
  /** Hide the final composite/prime box as '?' if true */
  hideLastFactor?: boolean;
  /** Two fractions to compare visually: [numerator, denominator] */
  fracA?: [number, number];
  fracB?: [number, number];
  /** Bahasa Inggris Describing People variants */
  bodyVariant?: 'tall_short' | 'thin_fat' | 'tall' | 'short' | 'fat' | 'thin';
  hairVariant?:
    | 'long_straight_blonde'
    | 'short_curly_brunette'
    | 'bald'
    | 'long_curly_brunette'
    | 'short_straight_blonde';
  faceVariant?:
    | 'round_beard_moustache'
    | 'oval_small_eyes_light'
    | 'round_tan_moustache'
    | 'oval_medium_beard';
}

export interface MatchingPair {
  prompt: string;
  answer: string;
}

export interface Question {
  id: string;
  subjectId: Exclude<SubjectId, 'tryout'>;
  subjectLabel: string;
  topic: string;
  type: QuestionType;
  passage?: string;
  diagram?: QuestionDiagramType;
  diagramParams?: DiagramParams;
  prompt: string;
  /** Multiple choice options */
  options?: [string, string, string, string];
  correctIndex?: number;
  /** Short answer accepted answers (case & punctuation insensitive) */
  acceptedAnswers?: string[];
  inputPlaceholder?: string;
  /** Matching pairs (prompt -> answer) */
  matchingPairs?: MatchingPair[];
  /** Essay model answer and concept keyword groups (each inner array = synonyms for 1 concept) */
  sampleAnswer?: string;
  keywordGroups?: string[][];
  minKeywordsToPass?: number;
  explanation: string;
}

export type AnswerValue =
  | { type: 'multiple_choice'; selectedIndex: number }
  | { type: 'short_answer'; text: string }
  | { type: 'matching'; matches: Record<number, string> }
  | { type: 'essay'; text: string };

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  shortName: string;
  babLabel: string;
  description: string;
  topics: string[];
  questionCount: number;
  durationMinutes: number;
  accentColor: string;
}

export interface TopicSummary {
  topic: string;
  subjectLabel: string;
  correct: number;
  total: number;
  percentage: number;
}

export type PredicateLabel =
  | 'Sangat Baik'
  | 'Baik'
  | 'Cukup'
  | 'Perlu Bimbingan';

export type QuestionGradeStatus = 'correct' | 'incorrect' | 'unanswered';

export interface ExamResult {
  id: string;
  studentName: string;
  subjectId: SubjectId;
  subjectName: string;
  mode: ExamMode;
  completedAt: string;
  score: number;
  predicate: PredicateLabel;
  feedbackMessage: string;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  durationSeconds: number;
  answers: Record<string, AnswerValue>;
  questionIds: string[];
  /** Snapshot of exact questions (including dynamic math values & shuffled options) for faithful review */
  questionsSnapshot?: Question[];
  topicBreakdown: TopicSummary[];
}
