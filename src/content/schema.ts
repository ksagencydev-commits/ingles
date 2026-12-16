import { z } from "zod";
const text = z.string().trim().min(1),
  id = text.regex(/^[a-z0-9-]+$/),
  list = z.array(text),
  items = list.min(1),
  base = z.object({ id, version: z.literal(1) }),
  level = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  entry = base.extend({ level }),
  pair = base.extend({ en: text, pt: text });
export const Unit = entry.extend({
  title: text,
  topics: list.length(5),
  lessons: z.array(id).max(5),
});
export const Level = base.extend({ level, title: text, units: z.array(Unit) });
export const TheorySection = base.extend({ title: text, body: text });
export const Example = pair;
export const VocabularyItem = pair.extend({
  level,
  ipa: text,
  pronunciation: text,
  definition: text,
  pos: text,
  category: text,
  example: id,
  synonyms: list,
  antonyms: list,
  family: items,
  collocation: text,
  usage: text,
  error: text,
  tts: text,
});
export const ExerciseAnswer = base.extend({
  value: text,
  variants: list,
  why: text,
});
export const Exercise = entry.extend({
  unit: id,
  lesson: id,
  kind: text,
  prompt: text,
  difficulty: z.number().int().min(1).max(5),
  options: list,
  answer: ExerciseAnswer,
  skill: text,
  tags: items,
});
export const MeaningUnit = pair.extend({
  alternatives: items,
  english: items,
  synonyms: z.array(items),
  required: list,
  negative: z.boolean(),
  numbers: list,
  weight: z.number().positive(),
  why: text,
});
export const TranslationText = entry.extend({
  title: text,
  theme: text,
  genre: text,
  size: text,
  direction: text,
  difficulty: text,
  words: z.number().int().positive(),
  paragraphs: z.array(z.array(MeaningUnit).min(1)).min(1),
  vocabulary: items,
  idioms: list,
  questions: z.array(ExerciseAnswer.extend({ prompt: text })).min(1),
});
export const WritingModel = pair.extend({
  intro: text,
  development: text,
  ending: text,
  grammar: text,
  rewrite: text,
});
export const WritingTask = entry.extend({
  topic: text,
  objective: text,
  words: z.number().positive(),
  questions: items,
  vocabulary: items,
  connectors: items,
  outline: items,
  starters: items,
  criteria: items,
  model: WritingModel,
});
const passage = pair.extend({ level, question: text, answer: ExerciseAnswer });
export const ReadingText = passage.extend({
  title: text,
  genre: text,
  synopsis: text,
  minutes: z.number().positive(),
  vocabulary: items,
});
export const ListeningActivity = passage.extend({
  seconds: z.number().positive(),
  difficulty: text,
});
export const SpeakingActivity = pair.extend({
  level,
  prompt: text,
  seconds: z.number().positive(),
  criteria: items,
  vocabulary: items,
});
export const ConversationNode = pair.extend({
  speaker: text,
  next: z.array(id),
});
export const Conversation = entry.extend({
  context: text,
  objective: text,
  nodes: z.array(ConversationNode).min(3),
});
export const Flashcard = entry.extend({
  lesson: id,
  word: id,
  example: id,
  front: text,
  back: text,
  category: text,
  why: text,
});
export const PronunciationActivity = pair.extend({
  title: text,
  answer: text,
  level,
  ipa: text,
  instructions: text,
  practice: text,
});
export const skills = [
  "Grammar",
  "Vocabulary",
  "Reading",
  "Writing",
  "Translation",
  "Listening",
  "Speaking",
] as const;
export const Assessment = entry.extend({
  scope: z.enum(["lesson", "unit", "level"]),
  target: id,
  questions: z
    .array(
      base.extend({
        skill: z.enum(skills),
        weight: z.number().positive(),
        prompt: text,
        mode: z.enum(["auto", "self"]),
        source: text.optional(),
        options: list.optional(),
        answer: ExerciseAnswer,
      }),
    )
    .min(7),
});
export const Lesson = entry.extend({
  unit: id,
  title: text,
  pt: text,
  objectives: items,
  requires: z.array(id),
  minutes: z.number().positive(),
  theory: z.array(TheorySection).min(3),
  table: z.array(z.tuple([text, text])).min(2),
  summary: text,
  mistakes: items,
  expressions: items,
  examples: z.array(Example).min(10).max(15),
  words: z.array(VocabularyItem).min(10).max(20),
  cards: z.array(Flashcard).min(10),
  exercises: z.array(Exercise).min(15),
  translation: pair,
  reading: ReadingText,
  listening: ListeningActivity,
  speaking: SpeakingActivity,
  dialogue: Conversation,
  assessment: Assessment,
});
export type Unit = z.infer<typeof Unit>;
export type Level = z.infer<typeof Level>;
export type TheorySection = z.infer<typeof TheorySection>;
export type Example = z.infer<typeof Example>;
export type VocabularyItem = z.infer<typeof VocabularyItem>;
export type ExerciseAnswer = z.infer<typeof ExerciseAnswer>;
export type Exercise = z.infer<typeof Exercise>;
export type MeaningUnit = z.infer<typeof MeaningUnit>;
export type TranslationText = z.infer<typeof TranslationText>;
export type WritingModel = z.infer<typeof WritingModel>;
export type WritingTask = z.infer<typeof WritingTask>;
export type ReadingText = z.infer<typeof ReadingText>;
export type ListeningActivity = z.infer<typeof ListeningActivity>;
export type SpeakingActivity = z.infer<typeof SpeakingActivity>;
export type ConversationNode = z.infer<typeof ConversationNode>;
export type Conversation = z.infer<typeof Conversation>;
export type Flashcard = z.infer<typeof Flashcard>;
export type PronunciationActivity = z.infer<typeof PronunciationActivity>;
export type Assessment = z.infer<typeof Assessment>;
export type Lesson = z.infer<typeof Lesson>;
export const Workshop = entry.extend({
  key: id,
  name: text,
  title: text,
  theory: text,
  en: text,
  pt: text,
  question: text,
  model: text,
  why: text,
});
export type Workshop = z.infer<typeof Workshop>;
