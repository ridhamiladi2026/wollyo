import type {
  CourseLanguage,
  CourseLevel,
  ExamPassage,
  GradedExercise,
  LevelExamBank,
  WritingTask,
} from '../../../shared/models';
import { gap, mc, order } from './build';

/*
 * Level examination banks. Each level exam combines:
 *  - passages and items written for the examination (below),
 *  - the placement-test items calibrated for the same level (merged at load time),
 *  - one writing task drawn from WRITING_TASKS.
 * Exam items never reuse lesson or unit-assessment items, so practice doesn't leak the answers.
 */

const NAMES: Record<CourseLanguage, string> = {
  en: 'English',
  fr: 'French',
  de: 'German',
  es: 'Spanish',
};

/** Writing tasks per level, answered in the target language. Two per level, one drawn per attempt. */
function writingTasks(language: CourseLanguage, level: CourseLevel): WritingTask[] {
  const lang = NAMES[language];
  const tasks: Record<CourseLevel, WritingTask[]> = {
    A1: [
      {
        id: `${language}-a1-w1`,
        prompt: `Write a short message in ${lang} to a new pen friend.`,
        points: ['your name and age', 'where you are from and where you live', 'the languages you speak', 'one question for your pen friend'],
        minWords: 30,
        maxWords: 60,
      },
      {
        id: `${language}-a1-w2`,
        prompt: `Fill in your profile for an international student club, in ${lang}, in full sentences.`,
        points: ['your name and nationality', 'your city', 'what you study or your job', 'one thing you like'],
        minWords: 30,
        maxWords: 60,
      },
    ],
    A2: [
      {
        id: `${language}-a2-w1`,
        prompt: `Write an email in ${lang} to a friend about your last weekend.`,
        points: ['where you went', 'what you did', 'who you were with', 'your plan for next weekend'],
        minWords: 60,
        maxWords: 90,
      },
      {
        id: `${language}-a2-w2`,
        prompt: `You can’t attend a meeting at your language school. Write a message in ${lang} to the teacher.`,
        points: ['apologise', 'explain why', 'suggest another day', 'ask about homework'],
        minWords: 60,
        maxWords: 90,
      },
    ],
    B1: [
      {
        id: `${language}-b1-w1`,
        prompt: `Write an email in ${lang} applying for a summer job in a hotel abroad.`,
        points: ['which job you are applying for', 'your relevant experience', 'your languages and skills', 'your availability'],
        minWords: 120,
        maxWords: 150,
      },
      {
        id: `${language}-b1-w2`,
        prompt: `Write a forum post in ${lang}: “Is it better to study abroad or in your own country?” Give your opinion with reasons.`,
        points: ['your opinion', 'two reasons with examples', 'one disadvantage of your choice', 'a conclusion'],
        minWords: 120,
        maxWords: 150,
      },
    ],
    B2: [
      {
        id: `${language}-b2-w1`,
        prompt: `Write an essay in ${lang}: “Remote work does more good than harm.” Discuss both sides and give your view.`,
        points: ['introduction to the topic', 'arguments for, with evidence', 'arguments against, with evidence', 'a reasoned conclusion'],
        minWords: 180,
        maxWords: 220,
      },
      {
        id: `${language}-b2-w2`,
        prompt: `Write a formal complaint in ${lang} to a training provider whose online course did not match its description.`,
        points: ['what you booked and what was promised', 'the problems, precisely', 'the impact on you', 'what you expect them to do'],
        minWords: 180,
        maxWords: 220,
      },
    ],
    C1: [
      {
        id: `${language}-c1-w1`,
        prompt: `Write a report in ${lang} for a university committee evaluating a proposal to make one semester abroad compulsory.`,
        points: ['purpose of the report', 'benefits and risks, weighed', 'equity and funding issues', 'clear recommendations'],
        minWords: 250,
        maxWords: 300,
      },
      {
        id: `${language}-c1-w2`,
        prompt: `Write an argumentative essay in ${lang}: “Artificial intelligence will make language learning unnecessary.”`,
        points: ['nuanced thesis', 'counter-arguments acknowledged and answered', 'examples and evidence', 'conclusion with implications'],
        minWords: 250,
        maxWords: 300,
      },
    ],
  };
  return tasks[level];
}

type Authored = { reading: ExamPassage[]; listening: ExamPassage[]; grammar: GradedExercise[] };

const passage = (
  id: string,
  title: string,
  lines: [string, string][],
  questions: ExamPassage['questions'],
): ExamPassage => ({ id, title, lines: lines.map(([speaker, text]) => ({ speaker, text })), questions });

const AUTHORED: Partial<Record<`${CourseLanguage}-${CourseLevel}`, Authored>> = {
  'de-A1': {
    reading: [
      passage('de-a1-x-r1', 'Eine E-Mail', [['', 'Hallo Paula, ich heiße Karim und ich bin dein neuer Kollege. Ich komme aus Ägypten, aus Kairo. Jetzt wohne ich in Frankfurt. Ich spreche Arabisch, Englisch und ein bisschen Deutsch. Am Montag beginne ich um neun Uhr. Bis Montag! Karim']], [
        mc('de-a1-x-r1-1', 'reading', 'Woher kommt Karim?', 'Aus Ägypten', ['Aus Frankfurt', 'Aus England', 'Aus Deutschland'], '“Ich komme aus Ägypten.”'),
        mc('de-a1-x-r1-2', 'reading', 'Wo wohnt Karim jetzt?', 'In Frankfurt', ['In Kairo', 'In Berlin', 'Bei Paula'], '“Jetzt wohne ich in Frankfurt.”'),
        mc('de-a1-x-r1-3', 'reading', 'Wann beginnt Karim?', 'Am Montag um 9 Uhr', ['Am Montag um 10 Uhr', 'Heute', 'Am Freitag'], '“Am Montag … um neun Uhr.”'),
      ]),
      passage('de-a1-x-r2', 'Ein Schild', [['', 'Bäckerei Sommer – Öffnungszeiten: Montag bis Freitag 6 bis 18 Uhr, Samstag 7 bis 13 Uhr. Sonntag geschlossen.']], [
        mc('de-a1-x-r2-1', 'reading', 'Wann ist die Bäckerei geschlossen?', 'Am Sonntag', ['Am Samstag', 'Am Montag', 'Nie'], '“Sonntag geschlossen.”'),
        mc('de-a1-x-r2-2', 'reading', 'Bis wann ist sie am Samstag offen?', 'Bis 13 Uhr', ['Bis 18 Uhr', 'Bis 7 Uhr', 'Bis 12 Uhr'], '“Samstag 7 bis 13 Uhr.”'),
      ]),
    ],
    listening: [
      passage('de-a1-x-l1', 'Am Telefon', [['Frau', 'Hallo, hier ist Maria. Ich bin im Café am Bahnhof. Kommst du auch? Ich warte bis vier Uhr.'], ['Mann', 'Ja, ich komme um halb vier.']], [
        mc('de-a1-x-l1-1', 'listening', 'Wo ist Maria?', 'Im Café am Bahnhof', ['Zu Hause', 'Im Büro', 'In der Schule'], '“im Café am Bahnhof”.'),
        mc('de-a1-x-l1-2', 'listening', 'Wann kommt der Mann?', 'Um halb vier', ['Um vier', 'Um drei', 'Um halb drei'], '“um halb vier” = 3:30.'),
      ]),
      passage('de-a1-x-l2', 'Vorstellung', [['Mann', 'Guten Tag! Mein Name ist Leon Wagner. Ich bin Lehrer und wohne in Bremen. Ich spreche Deutsch und Französisch.']], [
        mc('de-a1-x-l2-1', 'listening', 'Was ist Leon von Beruf?', 'Lehrer', ['Arzt', 'Student', 'Koch'], '“Ich bin Lehrer.”'),
        mc('de-a1-x-l2-2', 'listening', 'Welche Sprachen spricht er?', 'Deutsch und Französisch', ['Deutsch und Englisch', 'Nur Deutsch', 'Französisch und Spanisch'], 'He lists two.'),
      ]),
    ],
    grammar: [
      gap('de-a1-x-g1', 'Wir ___ aus Marokko.', ['kommen'], 'wir → -en.'),
      gap('de-a1-x-g2', '___ du Deutsch?', ['Sprichst'], 'du sprichst.'),
      mc('de-a1-x-g3', 'grammar', 'Das ist ___ Tisch.', 'der', ['die', 'das'], 'der Tisch.'),
      mc('de-a1-x-g4', 'grammar', 'Ich habe ___ Auto.', 'kein', ['nicht', 'keine', 'nein'], 'kein + neuter noun (das Auto).'),
      mc('de-a1-x-g5', 'vocabulary', 'Was trinkt man? ', 'Kaffee', ['Brot', 'Käse', 'Apfel'], 'You drink coffee.'),
      mc('de-a1-x-g6', 'grammar', 'Heute ___ ich ins Kino.', 'gehe', ['gehen', 'geht', 'gehst'], 'ich → gehe; verb in position 2.'),
      order('de-a1-x-g7', 'Am Samstag arbeite ich nicht', 'Time first, verb second, subject third.', { alternatives: ['Ich arbeite am Samstag nicht'] }),
      gap('de-a1-x-g8', 'Ihr ___ (sein) sehr nett.', ['seid'], 'ihr seid.'),
    ],
  },
  'fr-A1': {
    reading: [
      passage('fr-a1-x-r1', 'Un message', [['', 'Salut Hugo ! Je m’appelle Rania, je suis ta nouvelle voisine. Je suis tunisienne, de Monastir, mais j’habite maintenant à Lille. Je suis étudiante en architecture. Samedi, je fais une petite fête chez moi à 19 h. Tu viens ? Rania']], [
        mc('fr-a1-x-r1-1', 'reading', 'Qui est Rania ?', 'La nouvelle voisine de Hugo', ['La sœur de Hugo', 'Une collègue', 'Une professeure'], '“je suis ta nouvelle voisine”.'),
        mc('fr-a1-x-r1-2', 'reading', 'Qu’est-ce qu’elle étudie ?', 'L’architecture', ['Le droit', 'La médecine', 'Le français'], '“étudiante en architecture”.'),
        mc('fr-a1-x-r1-3', 'reading', 'Quand est la fête ?', 'Samedi à 19 h', ['Dimanche à 19 h', 'Samedi à 9 h', 'Vendredi soir'], '“Samedi … à 19 h”.'),
      ]),
      passage('fr-a1-x-r2', 'Une affiche', [['', 'Piscine municipale – Ouverte du lundi au samedi, de 8 h à 20 h. Fermée le dimanche. Entrée : 3 €, gratuite pour les enfants de moins de 6 ans.']], [
        mc('fr-a1-x-r2-1', 'reading', 'Quand la piscine est-elle fermée ?', 'Le dimanche', ['Le lundi', 'Le samedi', 'Le soir'], '“Fermée le dimanche”.'),
        mc('fr-a1-x-r2-2', 'reading', 'Qui ne paie pas ?', 'Les enfants de moins de 6 ans', ['Les étudiants', 'Tout le monde le lundi', 'Les adultes'], '“gratuite pour les enfants de moins de 6 ans”.'),
      ]),
    ],
    listening: [
      passage('fr-a1-x-l1', 'Au téléphone', [['Femme', 'Allô Sami ? C’est Julie. Je suis devant le cinéma. Le film commence à vingt heures trente.'], ['Homme', 'D’accord, j’arrive dans dix minutes.']], [
        mc('fr-a1-x-l1-1', 'listening', 'Où est Julie ?', 'Devant le cinéma', ['Au restaurant', 'À la gare', 'Chez elle'], '“devant le cinéma”.'),
        mc('fr-a1-x-l1-2', 'listening', 'À quelle heure commence le film ?', '20 h 30', ['20 h', '21 h 30', '10 h'], '“vingt heures trente”.'),
      ]),
      passage('fr-a1-x-l2', 'Présentation', [['Homme', 'Bonjour à tous ! Je m’appelle Moussa. Je suis sénégalais et j’habite à Marseille. Je suis cuisinier dans un restaurant.']], [
        mc('fr-a1-x-l2-1', 'listening', 'Quelle est la nationalité de Moussa ?', 'Sénégalaise', ['Française', 'Malienne', 'Marocaine'], '“Je suis sénégalais”.'),
        mc('fr-a1-x-l2-2', 'listening', 'Quel est son métier ?', 'Cuisinier', ['Serveur', 'Professeur', 'Chauffeur'], '“Je suis cuisinier”.'),
      ]),
    ],
    grammar: [
      gap('fr-a1-x-g1', 'Nous ___ (habiter) à Nice.', ['habitons'], 'nous → -ons.'),
      gap('fr-a1-x-g2', 'Vous ___ (être) d’où ?', ['êtes'], 'vous êtes.'),
      mc('fr-a1-x-g3', 'grammar', 'J’habite ___ Canada.', 'au', ['en', 'à', 'aux'], 'le Canada → au.'),
      mc('fr-a1-x-g4', 'grammar', 'Elle n’a pas ___ voiture.', 'de', ['une', 'la', 'des'], 'After a negation: pas de.'),
      mc('fr-a1-x-g5', 'vocabulary', 'On mange une ___ .', 'pomme', ['chaise', 'fenêtre', 'clé'], 'You eat an apple.'),
      mc('fr-a1-x-g6', 'grammar', 'C’est ___ livre de Marie.', 'le', ['la', 'les', 'un'], 'le livre: a specific book.'),
      order('fr-a1-x-g7', 'Je ne parle pas allemand', 'ne + verb + pas.'),
      gap('fr-a1-x-g8', 'Ils ___ (avoir) deux enfants.', ['ont'], 'ils ont.'),
    ],
  },
  'es-A1': {
    reading: [
      passage('es-a1-x-r1', 'Un correo', [['', '¡Hola, Marta! Me llamo Omar y soy tu nuevo compañero de piso. Soy de Argelia, de Orán. Estudio Medicina en la universidad. Hablo árabe, francés y un poco de español. Llego el domingo por la tarde. ¡Hasta pronto! Omar']], [
        mc('es-a1-x-r1-1', 'reading', '¿Quién es Omar?', 'El nuevo compañero de piso de Marta', ['El hermano de Marta', 'Un profesor', 'Un vecino'], '“soy tu nuevo compañero de piso”.'),
        mc('es-a1-x-r1-2', 'reading', '¿Qué estudia Omar?', 'Medicina', ['Español', 'Derecho', 'Arquitectura'], '“Estudio Medicina”.'),
        mc('es-a1-x-r1-3', 'reading', '¿Cuándo llega?', 'El domingo por la tarde', ['El sábado por la mañana', 'Hoy', 'El lunes'], '“Llego el domingo por la tarde”.'),
      ]),
      passage('es-a1-x-r2', 'Un cartel', [['', 'Biblioteca municipal. Horario: de lunes a viernes, de 9:00 a 21:00. Sábados, de 10:00 a 14:00. Domingos y festivos: cerrado.']], [
        mc('es-a1-x-r2-1', 'reading', '¿Cuándo está cerrada la biblioteca?', 'Los domingos', ['Los sábados', 'Los lunes', 'Por la mañana'], '“Domingos y festivos: cerrado”.'),
        mc('es-a1-x-r2-2', 'reading', '¿A qué hora cierra el sábado?', 'A las 14:00', ['A las 21:00', 'A las 10:00', 'A las 9:00'], '“Sábados, de 10:00 a 14:00”.'),
      ]),
    ],
    listening: [
      passage('es-a1-x-l1', 'Por teléfono', [['Mujer', 'Hola, Pedro, soy Clara. Estoy en la cafetería de la plaza. ¿Vienes? Te espero hasta las seis.'], ['Hombre', 'Sí, llego a las cinco y media.']], [
        mc('es-a1-x-l1-1', 'listening', '¿Dónde está Clara?', 'En la cafetería de la plaza', ['En casa', 'En la universidad', 'En el parque'], '“en la cafetería de la plaza”.'),
        mc('es-a1-x-l1-2', 'listening', '¿A qué hora llega Pedro?', 'A las cinco y media', ['A las seis', 'A las cinco', 'A las seis y media'], '“llego a las cinco y media”.'),
      ]),
      passage('es-a1-x-l2', 'Presentación', [['Mujer', 'Buenos días. Me llamo Valentina, soy colombiana y vivo en Bilbao. Soy enfermera en un hospital.']], [
        mc('es-a1-x-l2-1', 'listening', '¿De dónde es Valentina?', 'De Colombia', ['De España', 'De México', 'De Chile'], '“soy colombiana”.'),
        mc('es-a1-x-l2-2', 'listening', '¿Cuál es su profesión?', 'Enfermera', ['Médica', 'Profesora', 'Camarera'], '“Soy enfermera”.'),
      ]),
    ],
    grammar: [
      gap('es-a1-x-g1', 'Nosotros ___ (hablar) inglés.', ['hablamos'], 'nosotros → -amos.'),
      gap('es-a1-x-g2', '¿De dónde ___ (ser) ustedes?', ['son'], 'ustedes son.'),
      mc('es-a1-x-g3', 'grammar', '___ casa es grande.', 'La', ['El', 'Los', 'Un'], 'la casa.'),
      mc('es-a1-x-g4', 'grammar', 'Madrid ___ en el centro de España.', 'está', ['es', 'hay', 'son'], 'Location → estar.'),
      mc('es-a1-x-g5', 'vocabulary', '¿Qué se bebe?', 'agua', ['pan', 'queso', 'arroz'], 'You drink water.'),
      mc('es-a1-x-g6', 'grammar', 'En mi calle ___ dos farmacias.', 'hay', ['están', 'es', 'son'], 'There are → hay.'),
      order('es-a1-x-g7', 'No tengo coche', 'no before the verb.'),
      gap('es-a1-x-g8', 'Yo ___ (tener) veinte años.', ['tengo'], 'tener → tengo.'),
    ],
  },
  'en-A1': {
    reading: [
      passage('en-a1-x-r1', 'An email', [['', 'Hi Lucy, I’m Hamza, your new classmate. I’m from Tunisia, from Nabeul, but now I live in Dublin. I’m a student of computer science. I speak Arabic, French and English. On Friday there’s a party at my flat at 8 p.m. Can you come? Hamza']], [
        mc('en-a1-x-r1-1', 'reading', 'Who is Hamza?', 'Lucy’s new classmate', ['Lucy’s brother', 'A teacher', 'A neighbour'], '“your new classmate”.'),
        mc('en-a1-x-r1-2', 'reading', 'Where does Hamza live now?', 'In Dublin', ['In Nabeul', 'In London', 'In Tunis'], '“now I live in Dublin”.'),
        mc('en-a1-x-r1-3', 'reading', 'When is the party?', 'On Friday at 8 p.m.', ['On Saturday at 8 p.m.', 'On Friday at 6 p.m.', 'Today'], '“On Friday … at 8 p.m.”'),
      ]),
      passage('en-a1-x-r2', 'A notice', [['', 'City Gym – Open Monday to Friday 6 a.m. – 10 p.m., Saturday 8 a.m. – 6 p.m. Closed on Sundays. Students: half price with a student card.']], [
        mc('en-a1-x-r2-1', 'reading', 'When is the gym closed?', 'On Sundays', ['On Saturdays', 'On Mondays', 'In the evening'], '“Closed on Sundays”.'),
        mc('en-a1-x-r2-2', 'reading', 'Who pays less?', 'Students with a student card', ['Children', 'Everyone on Saturday', 'New members'], '“half price with a student card”.'),
      ]),
    ],
    listening: [
      passage('en-a1-x-l1', 'On the phone', [['Woman', 'Hi Adam, it’s Sara. I’m at the bus station. The bus leaves at a quarter past five.'], ['Man', 'OK, I’m coming. See you in ten minutes.']], [
        mc('en-a1-x-l1-1', 'listening', 'Where is Sara?', 'At the bus station', ['At home', 'At the train station', 'At work'], '“at the bus station”.'),
        mc('en-a1-x-l1-2', 'listening', 'When does the bus leave?', '5:15', ['5:45', '4:15', '5:50'], '“a quarter past five” = 5:15.'),
      ]),
      passage('en-a1-x-l2', 'Introducing yourself', [['Man', 'Hello everyone. My name is Daniel. I’m Canadian and I live in Toronto. I’m a nurse in a children’s hospital.']], [
        mc('en-a1-x-l2-1', 'listening', 'What nationality is Daniel?', 'Canadian', ['American', 'British', 'Australian'], '“I’m Canadian”.'),
        mc('en-a1-x-l2-2', 'listening', 'What is his job?', 'Nurse', ['Doctor', 'Teacher', 'Driver'], '“I’m a nurse”.'),
      ]),
    ],
    grammar: [
      gap('en-a1-x-g1', 'My brother ___ (work) in a bank.', ['works'], 'he → -s.'),
      gap('en-a1-x-g2', '___ you from Egypt?', ['Are'], 'Are you…?'),
      mc('en-a1-x-g3', 'grammar', 'She’s ___ architect.', 'an', ['a', '—'], 'an + vowel sound.'),
      mc('en-a1-x-g4', 'grammar', 'They ___ like fish.', 'don’t', ['doesn’t', 'aren’t', 'isn’t'], 'they → don’t.'),
      mc('en-a1-x-g5', 'vocabulary', 'You drink ___ .', 'tea', ['bread', 'cheese', 'rice'], 'tea is a drink.'),
      mc('en-a1-x-g6', 'grammar', 'There ___ two banks in my street.', 'are', ['is', 'be', 'has'], 'There are + plural.'),
      order('en-a1-x-g7', 'I don’t have a car', 'do not + have.'),
      gap('en-a1-x-g8', 'Where ___ she live?', ['does'], 'Present simple question with she.'),
    ],
  },
};

/** The authored part of a level exam bank (placement items are merged by the caller). */
export function authoredExamBank(language: CourseLanguage, level: CourseLevel): LevelExamBank {
  const a = AUTHORED[`${language}-${level}`];
  return {
    language,
    level,
    reading: a?.reading ?? [],
    listening: a?.listening ?? [],
    grammar: a?.grammar ?? [],
    writing: writingTasks(language, level),
  };
}
