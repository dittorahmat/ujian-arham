import { Question } from '../types/exam';
import { ARAB_QUESTIONS } from './arabQuestions';
import { BINDO_QUESTIONS } from './bindoQuestions';
import { ENGLISH_QUESTIONS } from './englishQuestions';
import { IPAS_QUESTIONS } from './ipasQuestions';
import { PAI_QUESTIONS } from './paiQuestions';
import { PANCASILA_QUESTIONS } from './pancasilaQuestions';
import { SUBJECTS } from './subjects';

export { SUBJECTS };

export const QUESTIONS: Question[] = [
  ...IPAS_QUESTIONS,
  ...BINDO_QUESTIONS,
  ...PANCASILA_QUESTIONS,
  ...ENGLISH_QUESTIONS,
  ...PAI_QUESTIONS,
  ...ARAB_QUESTIONS,
];
