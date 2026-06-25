export interface KeyConcept {
  title: string;
  explanation: string;
}

export interface Definition {
  term: string;
  definition: string;
  example: string;
}

export interface Formula {
  name: string;
  expression: string;
  explanation: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface MCQQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface ShortAnswerQuestion {
  question: string;
  sampleAnswer: string;
}

export interface RevisionDay {
  day: string;
  topic: string;
  tasks: string[];
}

export interface StudyGuide {
  summary: string;
  keyConcepts: KeyConcept[];
  definitions: Definition[];
  formulas: Formula[];
  flashcards: Flashcard[];
  mcq: MCQQuestion[];
  shortAnswers: ShortAnswerQuestion[];
  examTips: string[];
  revisionPlan: RevisionDay[];
}
