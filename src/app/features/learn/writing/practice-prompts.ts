import type { CourseLanguage, CourseLevel } from '../../../shared/models';

export interface PracticePrompt {
  id: string;
  level: CourseLevel;
  kind: 'message' | 'email' | 'story' | 'opinion' | 'essay' | 'report' | 'profile';
  title: string;
  task: string;
  points: string[];
  words: [number, number];
  /** Suggested plan, paragraph by paragraph. */
  plan: string[];
}

/** Practice tasks per level, written once and answered in the language being learned. */
export const PRACTICE_PROMPTS: PracticePrompt[] = [
  { id: 'a1-profile', level: 'A1', kind: 'profile', title: 'About me', task: 'Write a short profile for a language-exchange website.', points: ['your name, age and nationality', 'where you live', 'your languages', 'one hobby'], words: [30, 60], plan: ['Greeting + name and age', 'Where you are from and live', 'Languages and a hobby', 'Goodbye'] },
  { id: 'a1-family', level: 'A1', kind: 'message', title: 'My family', task: 'Write a message to a new friend about your family.', points: ['how many people', 'names and ages', 'jobs or studies', 'one question for your friend'], words: [30, 60], plan: ['Greeting', 'Who is in your family', 'Their jobs or studies', 'A question + goodbye'] },
  { id: 'a1-day', level: 'A1', kind: 'message', title: 'My day', task: 'Describe a normal day.', points: ['when you get up', 'what you do in the morning', 'what you do in the afternoon', 'what you do in the evening'], words: [30, 60], plan: ['Morning', 'Afternoon', 'Evening'] },
  { id: 'a2-weekend', level: 'A2', kind: 'email', title: 'Last weekend', task: 'Write an email to a friend about your last weekend.', points: ['where you went', 'what you did', 'who you were with', 'your plans for next weekend'], words: [60, 90], plan: ['Greeting + question', 'Where and with whom', 'What you did and liked', 'Next weekend + goodbye'] },
  { id: 'a2-invite', level: 'A2', kind: 'message', title: 'An invitation', task: 'Invite a classmate to your birthday party.', points: ['the date, time and place', 'what you will do', 'what to bring', 'how to reply'], words: [60, 90], plan: ['Invitation', 'Details', 'What to bring', 'Ask for a reply'] },
  { id: 'a2-complaint', level: 'A2', kind: 'email', title: 'A problem at the hotel', task: 'Write to a hotel about a problem with your room.', points: ['your room and dates', 'the problem', 'what you want them to do', 'polite ending'], words: [60, 90], plan: ['Who you are', 'The problem', 'Your request', 'Polite closing'] },
  { id: 'b1-job', level: 'B1', kind: 'email', title: 'Applying for a summer job', task: 'Write an email applying for a summer job in a hotel abroad.', points: ['the job', 'your experience', 'your languages and skills', 'your availability'], words: [120, 150], plan: ['Why you are writing', 'Experience', 'Skills and languages', 'Availability + formal closing'] },
  { id: 'b1-opinion', level: 'B1', kind: 'opinion', title: 'Study abroad?', task: 'Is it better to study abroad or in your own country? Give your opinion.', points: ['your opinion', 'two reasons with examples', 'one disadvantage', 'a conclusion'], words: [120, 150], plan: ['Introduce the question + your opinion', 'Reason 1 with an example', 'Reason 2 + a disadvantage', 'Conclusion'] },
  { id: 'b1-story', level: 'B1', kind: 'story', title: 'An unexpected day', task: 'Write a story that begins: “I had never expected that day to change everything.”', points: ['setting', 'what happened', 'how you felt', 'how it ended'], words: [120, 150], plan: ['Setting the scene', 'The event', 'Feelings and reactions', 'Ending'] },
  { id: 'b2-remote', level: 'B2', kind: 'essay', title: 'Remote work', task: 'Essay: “Remote work does more good than harm.” Discuss both sides and give your view.', points: ['introduction', 'arguments for, with evidence', 'arguments against, with evidence', 'reasoned conclusion'], words: [180, 220], plan: ['Introduction + thesis', 'Advantages', 'Disadvantages', 'Conclusion weighing both'] },
  { id: 'b2-formal', level: 'B2', kind: 'email', title: 'A formal complaint', task: 'Complain formally to a training provider whose course did not match its description.', points: ['what was promised', 'the problems, precisely', 'the impact on you', 'what you expect'], words: [180, 220], plan: ['Purpose', 'Facts and problems', 'Impact', 'Expected action + formal closing'] },
  { id: 'b2-review', level: 'B2', kind: 'opinion', title: 'A review', task: 'Write a review of an app, book or film for an international student magazine.', points: ['what it is', 'strengths', 'weaknesses', 'recommendation'], words: [180, 220], plan: ['Hook + presentation', 'Strengths', 'Weaknesses', 'Recommendation'] },
  { id: 'c1-report', level: 'C1', kind: 'report', title: 'A semester abroad', task: 'Report for a university committee on making one semester abroad compulsory.', points: ['purpose', 'benefits and risks, weighed', 'equity and funding', 'recommendations'], words: [250, 300], plan: ['Introduction and purpose', 'Findings: benefits and risks', 'Equity and funding', 'Recommendations'] },
  { id: 'c1-ai', level: 'C1', kind: 'essay', title: 'AI and language learning', task: 'Argumentative essay: “Artificial intelligence will make language learning unnecessary.”', points: ['nuanced thesis', 'counter-arguments answered', 'examples and evidence', 'conclusion with implications'], words: [250, 300], plan: ['Introduction + nuanced thesis', 'Strongest counter-argument and rebuttal', 'Evidence and examples', 'Conclusion and implications'] },
  { id: 'c1-letter', level: 'C1', kind: 'email', title: 'A motivation letter', task: 'Write a motivation letter for a competitive master’s programme or scholarship.', points: ['why this programme', 'relevant achievements', 'what you will contribute', 'future plans'], words: [250, 300], plan: ['Opening: motivation', 'Achievements', 'Contribution', 'Plans + formal closing'] },
];

export interface PhraseGroup {
  label: string;
  phrases: string[];
}

type Band = 'basic' | 'B1' | 'advanced';
const band = (l: CourseLevel): Band => (l === 'A1' || l === 'A2' ? 'basic' : l === 'B1' ? 'B1' : 'advanced');

/** Useful phrases to help learners write, per language and level band. */
const PHRASES: Record<CourseLanguage, Record<Band, PhraseGroup[]>> = {
  en: {
    basic: [
      { label: 'Start', phrases: ['Hi …,', 'Dear …,', 'My name is …', 'I’m writing to …'] },
      { label: 'Link', phrases: ['and', 'but', 'because', 'so', 'then', 'after that'] },
      { label: 'Finish', phrases: ['See you soon!', 'Write back soon.', 'Best wishes,', 'Love,'] },
    ],
    B1: [
      { label: 'Opinion', phrases: ['In my opinion, …', 'I think that …', 'I believe …', 'For me, …'] },
      { label: 'Organise', phrases: ['First of all, …', 'Secondly, …', 'For example, …', 'Finally, …'] },
      { label: 'Contrast', phrases: ['However, …', 'Although …', 'On the one hand … on the other hand …'] },
      { label: 'Formal email', phrases: ['I am writing to apply for …', 'I would be grateful if …', 'I look forward to hearing from you.', 'Yours sincerely,'] },
    ],
    advanced: [
      { label: 'Argue', phrases: ['It could be argued that …', 'There is little doubt that …', 'This raises the question of whether …'] },
      { label: 'Link ideas', phrases: ['Moreover, …', 'Nevertheless, …', 'As a result, …', 'By contrast, …', 'In light of this, …'] },
      { label: 'Hedge', phrases: ['To a certain extent, …', 'It would appear that …', 'arguably', 'This is not to say that …'] },
      { label: 'Conclude', phrases: ['On balance, …', 'All things considered, …', 'It is therefore recommended that …'] },
    ],
  },
  fr: {
    basic: [
      { label: 'Commencer', phrases: ['Salut …,', 'Bonjour …,', 'Je m’appelle …', 'Je t’écris pour …'] },
      { label: 'Relier', phrases: ['et', 'mais', 'parce que', 'donc', 'puis', 'après'] },
      { label: 'Terminer', phrases: ['À bientôt !', 'Bisous,', 'Bonne journée,', 'Cordialement,'] },
    ],
    B1: [
      { label: 'Opinion', phrases: ['À mon avis, …', 'Je pense que …', 'Selon moi, …', 'Il me semble que …'] },
      { label: 'Organiser', phrases: ['D’abord, …', 'Ensuite, …', 'Par exemple, …', 'Enfin, …'] },
      { label: 'Opposer', phrases: ['Cependant, …', 'Pourtant, …', 'Bien que + subjonctif', 'D’un côté … de l’autre …'] },
      { label: 'Courriel formel', phrases: ['Madame, Monsieur,', 'Je me permets de vous écrire afin de …', 'Je vous prie d’agréer, Madame, Monsieur, mes salutations distinguées.'] },
    ],
    advanced: [
      { label: 'Argumenter', phrases: ['Force est de constater que …', 'On pourrait objecter que …', 'Il convient de souligner que …'] },
      { label: 'Relier', phrases: ['En outre, …', 'Néanmoins, …', 'Par conséquent, …', 'En revanche, …', 'Dès lors, …'] },
      { label: 'Nuancer', phrases: ['Dans une certaine mesure, …', 'Certes …, mais …', 'Il n’en demeure pas moins que …'] },
      { label: 'Conclure', phrases: ['En définitive, …', 'Tout bien considéré, …', 'Il est donc recommandé de …'] },
    ],
  },
  de: {
    basic: [
      { label: 'Anfang', phrases: ['Hallo …,', 'Liebe … / Lieber …,', 'Ich heiße …', 'Ich schreibe dir, weil …'] },
      { label: 'Verbinden', phrases: ['und', 'aber', 'weil … (Verb am Ende)', 'dann', 'danach'] },
      { label: 'Schluss', phrases: ['Bis bald!', 'Viele Grüße', 'Liebe Grüße', 'Schreib mir bald!'] },
    ],
    B1: [
      { label: 'Meinung', phrases: ['Meiner Meinung nach …', 'Ich finde, dass …', 'Ich glaube, …'] },
      { label: 'Ordnen', phrases: ['Zuerst …', 'Außerdem …', 'Zum Beispiel …', 'Zum Schluss …'] },
      { label: 'Gegensatz', phrases: ['Aber …', 'Trotzdem …', 'Obwohl … (Verb am Ende)', 'Einerseits … andererseits …'] },
      { label: 'Formelle E-Mail', phrases: ['Sehr geehrte Damen und Herren,', 'ich interessiere mich für …', 'Ich freue mich auf Ihre Antwort.', 'Mit freundlichen Grüßen'] },
    ],
    advanced: [
      { label: 'Argumentieren', phrases: ['Es lässt sich nicht leugnen, dass …', 'Dem könnte man entgegenhalten, dass …', 'Hinzu kommt, dass …'] },
      { label: 'Verbinden', phrases: ['Darüber hinaus …', 'Dennoch …', 'Folglich …', 'Im Gegensatz dazu …', 'Infolgedessen …'] },
      { label: 'Abwägen', phrases: ['In gewisser Hinsicht …', 'Zwar …, aber …', 'Nichtsdestotrotz …'] },
      { label: 'Schluss', phrases: ['Alles in allem …', 'Abschließend lässt sich sagen, dass …', 'Es wird daher empfohlen, …'] },
    ],
  },
  es: {
    basic: [
      { label: 'Empezar', phrases: ['¡Hola …!', 'Querido/a …:', 'Me llamo …', 'Te escribo para …'] },
      { label: 'Unir', phrases: ['y', 'pero', 'porque', 'entonces', 'luego', 'después'] },
      { label: 'Terminar', phrases: ['¡Hasta pronto!', 'Un abrazo,', 'Escríbeme pronto.', 'Saludos,'] },
    ],
    B1: [
      { label: 'Opinión', phrases: ['En mi opinión, …', 'Creo que …', 'Para mí, …', 'Me parece que …'] },
      { label: 'Ordenar', phrases: ['En primer lugar, …', 'Además, …', 'Por ejemplo, …', 'Por último, …'] },
      { label: 'Contraste', phrases: ['Sin embargo, …', 'Aunque …', 'Por un lado … por otro …'] },
      { label: 'Correo formal', phrases: ['Estimados señores:', 'Me dirijo a ustedes para …', 'Quedo a la espera de su respuesta.', 'Atentamente,'] },
    ],
    advanced: [
      { label: 'Argumentar', phrases: ['Cabe destacar que …', 'Se podría objetar que …', 'No cabe duda de que …'] },
      { label: 'Conectar', phrases: ['Asimismo, …', 'No obstante, …', 'Por consiguiente, …', 'En cambio, …', 'Dado que …'] },
      { label: 'Matizar', phrases: ['Hasta cierto punto, …', 'Si bien es cierto que …, …', 'Con todo, …'] },
      { label: 'Concluir', phrases: ['En definitiva, …', 'A modo de conclusión, …', 'Por lo tanto, se recomienda …'] },
    ],
  },
};

export function phrasesFor(language: CourseLanguage, level: CourseLevel): PhraseGroup[] {
  return PHRASES[language][band(level)];
}
