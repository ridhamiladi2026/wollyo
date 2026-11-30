import type { Lesson, Unit } from '../../../../shared/models';
import {
  dialogue,
  img,
  pic,
  audio,
  fix,
  gap,
  match,
  mc,
  multi,
  order,
  short,
  speaking,
  spot,
  translate,
  writing,
} from '../build';

/* French A1, authored lessons. Explanations are in English; examples in French. */

const sounds: Lesson = {
  id: 'fr-a1-sounds',
  language: 'fr',
  level: 'A1',
  title: 'The sounds of French',
  objectives: [
    'Recognise silent final letters',
    'Pronounce the nasal vowels an / en, on, in / un',
    'Make a liaison where it is required (les amis, vous avez)',
  ],
  minutes: 30,
  difficulty: 1,
  prerequisites: [],
  intro: [
    'French spelling contains many letters you don’t pronounce. The good news: the rules are regular, so after this lesson you can read most words aloud.',
    'French words are not stressed the way English words are: every syllable gets similar weight, and the voice rises slightly on the LAST syllable of a group of words.',
    'Three features make French sound French: silent final consonants, nasal vowels and liaison (linking a final consonant to the next vowel).',
  ],
  vocabulary: [
    { term: 'le chat', translation: 'the cat', example: 'Le chat dort.', exampleTranslation: 'The cat is sleeping.', pron: 'luh SHA: final t silent' },
    { term: 'grand', translation: 'big, tall', example: 'Il est grand.', exampleTranslation: 'He is tall.', pron: 'grahn (nasal), d silent' },
    { term: 'le pain', translation: 'bread', example: 'Je voudrais du pain.', exampleTranslation: 'I’d like some bread.', pron: 'pan (nasal “in”)' },
    { term: 'bon', translation: 'good', example: 'C’est bon !', exampleTranslation: 'It’s good!', pron: 'nasal “on”, n not pronounced' },
    { term: 'un', translation: 'a, one', example: 'un café', exampleTranslation: 'a coffee', pron: 'nasal, like “in”' },
    { term: 'tu', translation: 'you (informal)', example: 'Tu es là ?', exampleTranslation: 'Are you there?', pron: 'say “ee” with rounded lips' },
    { term: 'vous', translation: 'you (formal / plural)', example: 'Vous êtes prêts ?', exampleTranslation: 'Are you ready?', pron: 'voo' },
    { term: 'les amis', translation: 'the friends', example: 'Les amis arrivent.', exampleTranslation: 'The friends are arriving.', pron: 'lay-za-MEE (liaison)' },
    { term: 'l’eau', translation: 'water', example: 'De l’eau, s’il vous plaît.', exampleTranslation: 'Some water, please.', pron: 'loh: eau = o' },
    { term: 'merci', translation: 'thank you', example: 'Merci beaucoup !', exampleTranslation: 'Thank you very much!', pron: 'mair-SEE, French r in the throat' },
  ],
  grammar: [
    {
      title: 'Silent letters',
      steps: [
        'A final e without an accent is silent: table, rue, chose.',
        'Most final consonants are silent: petit, grand, trop, les, chats.',
        'Exceptions you hear: c, r, f, l (think of the English word CaReFuL): avec, bonjour, neuf, avril. But -er at the end of verbs is “ay”: parler.',
        'The -ent ending of verbs in the plural is silent: ils parlent sounds like “il parl”.',
        'h is always silent: l’hôtel, l’homme.',
      ],
      table: {
        head: ['Spelling', 'Sound', 'Examples'],
        rows: [
          ['eau / au', 'o', 'beau, auto'],
          ['ou', 'oo', 'vous, rouge'],
          ['oi', 'wa', 'moi, trois'],
          ['ai / è / ê', 'e (bed)', 'lait, mère, fête'],
          ['é / -er / -ez', 'ay', 'café, parler, vous parlez'],
          ['u', 'ee with round lips', 'tu, rue'],
          ['gn', 'ny', 'montagne'],
          ['ch', 'sh', 'chat, chez'],
        ],
      },
      examples: [
        { text: 'Les petits chats', translation: 'The little cats: “lay ptee sha”' },
        { text: 'Ils parlent avec moi.', translation: 'They speak with me.' },
      ],
    },
    {
      title: 'Nasal vowels and liaison',
      steps: [
        'A vowel + n or m at the end of a syllable becomes nasal; the n / m itself is not pronounced: an, en, on, in, un.',
        'an and en sound the same: enfant, dans. on: bon, nom. in / ain / ein / un: vin, pain, plein, un (most speakers say un like in).',
        'If n is followed by a vowel or doubled (nn), the vowel is NOT nasal: bonne, une, ami.',
        'Liaison: a silent final consonant is pronounced before a word starting with a vowel or silent h, in fixed groups: les‿amis (z), vous‿avez (z), un‿homme (n), petit‿enfant (t).',
        'Liaison is required after articles (les, des, un), pronouns (nous, vous, ils, elles) and short adjectives before nouns. It is forbidden after “et”.',
      ],
      examples: [
        { text: 'un bon vin blanc', translation: 'a good white wine: four nasal vowels' },
        { text: 'Vous‿avez des‿enfants ?', translation: 'Do you have children? (two z liaisons)' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Pronouncing the s in “les chats”', right: '“lay sha”', why: 'Final s is silent, unless there is a liaison with a vowel.' },
    { wrong: 'Saying “ils parlent” as “il parl-ENT”', right: '“il parl”', why: 'The verb ending -ent is silent.' },
    { wrong: 'Pronouncing the n in “bon”', right: 'bon = nasal vowel only', why: 'In a nasal vowel, the n is not pronounced. In “bonne” it is.' },
  ],
  compare: [
    { a: 'bon (nasal)', b: 'bonne (o + n)', note: 'Feminine adjectives often lose the nasal vowel.' },
    { a: 'tu (rounded ee)', b: 'tout (oo)', note: 'The French u doesn’t exist in English: say “ee” with your lips pushed forward.' },
  ],
  reading: {
    title: 'At the café',
    kind: 'dialogue',
    setting: 'Read aloud, paying attention to silent letters and liaison.',
    lines: [
      { speaker: 'Serveur', text: 'Bonjour ! Vous‿êtes combien ?', translation: 'Hello! How many are you?' },
      { speaker: 'Inès', text: 'Nous sommes trois.', translation: 'We are three.' },
      { speaker: 'Serveur', text: 'Très bien. Qu’est-ce que vous‿aimeriez ?', translation: 'Very good. What would you like?' },
      { speaker: 'Inès', text: 'Trois cafés et un grand‿orange pressé, s’il vous plaît.', translation: 'Three coffees and a large fresh orange juice, please.' },
      { speaker: 'Serveur', text: 'Avec plaisir !', translation: 'With pleasure!' },
    ],
  },
  listening: {
    title: 'Ordering at a bakery',
    focus: 'detail',
    setting: 'A customer buys bread.',
    script: [
      { speaker: 'Boulangère', text: 'Bonjour madame !' },
      { speaker: 'Cliente', text: 'Bonjour ! Deux baguettes et un pain au chocolat, s’il vous plaît.' },
      { speaker: 'Boulangère', text: 'Voilà. Ça fait trois euros vingt.' },
    ],
    questions: [
      mc('fr-a1-sounds-l1', 'listening', 'How many baguettes does she buy?', '2', ['1', '3', '20'], '“Deux baguettes”.'),
      mc('fr-a1-sounds-l2', 'listening', 'What else does she buy?', 'A pain au chocolat', ['A croissant', 'A cake', 'Water'], '“un pain au chocolat”.'),
      mc('fr-a1-sounds-l3', 'listening', 'How much does it cost?', '€3.20', ['€2.20', '€3.00', '€20'], '“trois euros vingt”: liaison troi(s)‿euros = “trwa-zeuro”.'),
    ],
  },
  pronunciation: {
    tips: [
      'French r is made at the back of the throat, close to a light gargle, not with the tongue tip.',
      'For u: say “ee” and push your lips forward as if whistling.',
      'Keep the rhythm even and lift your voice slightly at the end of each group of words.',
    ],
    drills: [
      { text: 'tu – tout – tu – tout', note: 'u vs ou' },
      { text: 'un bon vin blanc', note: 'four nasal vowels, no n sound' },
      { text: 'les‿amis, vous‿avez, nous‿habitons', note: 'z liaisons' },
    ],
  },
  guided: [
    {
      task: 'Read “Ils ont deux enfants” aloud.',
      steps: [
        'Ils‿ont: liaison z → “il-zon”.',
        'ont: nasal on, t silent.',
        'deux‿enfants: liaison z → “deu-zan-fan”.',
        'enfants: two nasal vowels, final ts silent.',
      ],
      answer: '“il-zon deu-zan-fan”',
    },
  ],
  exercises: [
    multi('fr-a1-sounds-e1', 'vocabulary', 'In which words is the final consonant pronounced?', ['avec', 'bonjour'], ['petit', 'trop'], 'c and r (CaReFuL) are usually pronounced at the end.', { objective: 0 }),
    mc('fr-a1-sounds-e2', 'vocabulary', 'Which word does NOT have a nasal vowel?', 'bonne', ['bon', 'vin', 'grand'], 'In “bonne”, the n is doubled and followed by e: no nasal.', { objective: 1 }),
    match('fr-a1-sounds-e3', 'Match the spelling with the sound.', [['eau', 'o'], ['oi', 'wa'], ['ou', 'oo'], ['é', 'ay']], 'These spellings are regular.', { objective: 0 }),
    mc('fr-a1-sounds-e4', 'vocabulary', 'Where is there a liaison?', 'les amis', ['les chats', 'et ici', 'un livre'], 'Liaison before a vowel. Never after “et”.', { objective: 2 }),
    mc('fr-a1-sounds-e5', 'vocabulary', 'How do you pronounce “ils parlent”?', '“il parl”', ['“il parlent”', '“il parlé”', '“ils parlant”'], 'The verb ending -ent is silent.', { objective: 0 }),
    speaking('fr-a1-sounds-s1', 'Read aloud: “Bonjour ! Vous avez un bon vin blanc ?”', 'Bonjour ! Vous‿avez un bon vin blanc ?', ['liaison vous‿avez', 'four nasal vowels in “un bon vin blanc”', 'rising tone for the question']),
  ],
  summary: [
    'Final e and most final consonants are silent (except often c, r, f, l).',
    'Nasal vowels: an/en, on, in/ain/un: the n is not pronounced.',
    'Liaison after les, des, un, nous, vous, ils before a vowel; never after “et”.',
    'Key spellings: eau = o, oi = wa, ou = oo, é/-er/-ez = ay.',
  ],
  quiz: [
    mc('fr-a1-sounds-q1', 'vocabulary', 'Is the t pronounced in “petit”?', 'No', ['Yes'], 'Final t is silent.', { objective: 0 }),
    mc('fr-a1-sounds-q2', 'vocabulary', 'Which word has the same vowel as “dans”?', 'enfant', ['bon', 'vin', 'une'], 'an and en sound the same.', { objective: 1 }),
    mc('fr-a1-sounds-q3', 'vocabulary', '“vous avez” is pronounced…', '“voo-za-vay”', ['“voo-a-vay”', '“voos-a-vez”', '“voo-sa-vay”'], 'z liaison, -ez = ay.', { objective: 2 }),
  ],
};

const greetings: Lesson = {
  id: 'fr-a1-greetings',
  language: 'fr',
  level: 'A1',
  title: 'Bonjour ! Greetings, tu and vous',
  objectives: [
    'Greet and say goodbye at any time of day',
    'Choose between “tu” and “vous”',
    'Ask how someone is and reply',
  ],
  minutes: 30,
  difficulty: 1,
  prerequisites: ['fr-a1-sounds'],
  intro: [
    'In France, Belgium, Switzerland and much of North and West Africa, saying “Bonjour” when you enter a shop, a bus or an office is essential. Starting a request without “Bonjour” is considered rude.',
    'French has two words for “you”: “tu” (informal, one person) and “vous” (formal, OR any group of people). Use “vous” with strangers, older people, at work and in shops. Use “tu” with friends, family, children and usually with other students.',
    'In formal situations, add “monsieur” or “madame”: “Bonjour, madame.” Unlike English, you don’t need a surname.',
  ],
  vocabulary: [
    { term: 'Bonjour', translation: 'Hello / Good morning', example: 'Bonjour, monsieur !', exampleTranslation: 'Hello, sir!', definition: 'Used all day until the evening.' },
    { term: 'Bonsoir', translation: 'Good evening', example: 'Bonsoir, madame.', exampleTranslation: 'Good evening, madam.', definition: 'From about 6 p.m.' },
    { term: 'Salut', translation: 'Hi / Bye', example: 'Salut, Léa !', exampleTranslation: 'Hi, Léa!', definition: 'Informal, for hello AND goodbye.' },
    { term: 'Au revoir', translation: 'Goodbye', example: 'Au revoir et merci !', exampleTranslation: 'Goodbye and thank you!' },
    { term: 'Bonne journée', translation: 'Have a nice day', example: 'Merci, bonne journée !', exampleTranslation: 'Thanks, have a nice day!' },
    { term: 'Bonne nuit', translation: 'Good night', example: 'Bonne nuit, à demain.', exampleTranslation: 'Good night, see you tomorrow.', definition: 'Only before going to bed.' },
    { term: 'À bientôt', translation: 'See you soon', example: 'À bientôt, Karim !', exampleTranslation: 'See you soon, Karim!' },
    { term: 'Comment allez-vous ?', translation: 'How are you? (formal)', example: 'Bonjour madame, comment allez-vous ?', exampleTranslation: 'Hello madam, how are you?' },
    { term: 'Ça va ?', translation: 'How are you? / Are you OK? (informal)', example: 'Salut Tom, ça va ?', exampleTranslation: 'Hi Tom, how’s it going?' },
    { term: 's’il vous plaît / s’il te plaît', translation: 'please (formal / informal)', example: 'Un café, s’il vous plaît.', exampleTranslation: 'A coffee, please.' },
    { term: 'merci', translation: 'thank you', example: 'Merci beaucoup.', exampleTranslation: 'Thanks a lot.' },
    { term: 'de rien', translation: 'you’re welcome', example: 'Merci ! – De rien.', exampleTranslation: 'Thanks! – You’re welcome.' },
  ],
  grammar: [
    {
      title: '“tu” or “vous”?',
      steps: [
        '“tu” = one person you know well, a child, a friend, a family member.',
        '“vous” = one person you address politely, OR several people (formal or not).',
        'Questions change with the form: Comment vas-tu ? / Comment allez-vous ? Informal: Ça va ?',
        '“And you?” = Et toi ? (tu) / Et vous ? (vous).',
        '“Please” = s’il te plaît (tu) / s’il vous plaît (vous).',
      ],
      table: {
        head: ['', 'informal (tu)', 'formal (vous)'],
        rows: [
          ['Hello', 'Salut !', 'Bonjour, madame / monsieur.'],
          ['How are you?', 'Ça va ? / Comment vas-tu ?', 'Comment allez-vous ?'],
          ['And you?', 'Et toi ?', 'Et vous ?'],
          ['Please', 's’il te plaît', 's’il vous plaît'],
          ['Goodbye', 'Salut ! / À plus !', 'Au revoir, madame / monsieur.'],
        ],
      },
      examples: [
        { text: 'Salut Inès, ça va ? – Ça va bien, merci. Et toi ?', translation: 'Hi Inès, how are you? – Fine, thanks. And you?' },
        { text: 'Bonjour monsieur, comment allez-vous ? – Très bien, merci. Et vous ?', translation: 'Hello sir, how are you? – Very well, thanks. And you?' },
      ],
    },
    {
      title: 'Answering “Ça va ?”',
      steps: [
        'Very positive to negative: très bien – bien – ça va – pas mal – bof (informal: meh) – pas très bien – mal.',
        '“Ça va ?” is a question (rising voice); “Ça va.” is the answer (falling voice).',
      ],
      examples: [
        { text: 'Ça va ? – Oui, ça va. Et toi ?', translation: 'You OK? – Yes, fine. And you?' },
        { text: 'Pas très bien, je suis malade.', translation: 'Not very well, I’m ill.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Bonne nuit ! (when arriving at a party at 9 p.m.)', right: 'Bonsoir !', why: '“Bonne nuit” is only for going to bed.' },
    { wrong: 'Et tu ?', right: 'Et toi ?', why: 'After “et” use the stressed pronoun toi.' },
    { wrong: 'Asking a shop assistant something without saying “Bonjour” first', right: 'Bonjour madame, je voudrais…', why: 'In French-speaking cultures, the greeting is part of a polite request.' },
  ],
  compare: [
    { a: 'Bonne journée / Bonne soirée', b: 'Bonjour / Bonsoir', note: '“Bonne journée” is said when LEAVING (have a nice day); “Bonjour” when arriving.' },
    { a: 'Salut', b: 'Au revoir', note: 'Salut = informal hello and goodbye. Au revoir = neutral goodbye.' },
  ],
  reading: {
    title: 'Morning and evening',
    kind: 'dialogue',
    setting: 'At 9 a.m. Youssef meets his new manager. At 8 p.m. he meets his friend Clara.',
    lines: [
      { speaker: 'Youssef', text: 'Bonjour, madame Martin.', translation: 'Good morning, Ms Martin.' },
      { speaker: 'Mme Martin', text: 'Bonjour, Youssef. Comment allez-vous ?', translation: 'Good morning, Youssef. How are you?' },
      { speaker: 'Youssef', text: 'Très bien, merci. Et vous ?', translation: 'Very well, thank you. And you?' },
      { speaker: 'Mme Martin', text: 'Bien, merci. Bonne journée !', translation: 'Fine, thanks. Have a nice day!' },
      { speaker: 'Clara', text: 'Salut Youssef ! Ça va ?', translation: 'Hi Youssef! How’s it going?' },
      { speaker: 'Youssef', text: 'Bof, je suis fatigué. Et toi ?', translation: 'Meh, I’m tired. And you?' },
      { speaker: 'Clara', text: 'Super ! On prend un thé ?', translation: 'Great! Shall we have a tea?' },
    ],
  },
  listening: {
    title: 'At the pharmacy',
    focus: 'gist',
    setting: 'A customer goes into a pharmacy in the evening.',
    script: [
      { speaker: 'Client', text: 'Bonsoir, madame.' },
      { speaker: 'Pharmacienne', text: 'Bonsoir, monsieur. Je peux vous aider ?' },
      { speaker: 'Client', text: 'Oui, du paracétamol, s’il vous plaît.' },
      { speaker: 'Pharmacienne', text: 'Voilà. Merci, bonne soirée !' },
      { speaker: 'Client', text: 'Merci, au revoir !' },
    ],
    questions: [
      mc('fr-a1-greet-l1', 'listening', 'What time of day is it?', 'Evening', ['Morning', 'Midday', 'Night'], '“Bonsoir” and “bonne soirée”.'),
      mc('fr-a1-greet-l2', 'listening', 'Do they use tu or vous?', 'vous', ['tu', 'both'], '“Je peux vous aider ?”, “s’il vous plaît”.'),
      mc('fr-a1-greet-l3', 'listening', 'What does the pharmacist say at the end?', 'Have a nice evening', ['Good night', 'See you tomorrow', 'You’re welcome'], '“Bonne soirée”.'),
    ],
  },
  pronunciation: {
    tips: [
      '“Bonjour”: nasal on, then “zhoor” with a throaty r.',
      '“Comment allez-vous” has a t liaison: “ko-man-ta-lay-voo”.',
      '“Ça va ?” rises at the end; “Ça va.” falls.',
    ],
    drills: [
      { text: 'Bonjour ! Bonsoir ! Au revoir !', note: 'nasal on, silent final letters' },
      { text: 'Comment‿allez-vous ?', note: 't liaison' },
    ],
  },
  guided: [
    {
      task: 'You enter a bakery at 10 a.m. and want a croissant. What do you say?',
      steps: [
        'Greeting first: Bonjour (+ madame / monsieur).',
        'Polite request: Un croissant, …',
        'In a shop → vous form: s’il vous plaît.',
      ],
      answer: 'Bonjour madame ! Un croissant, s’il vous plaît.',
    },
  ],
  exercises: [
    mc('fr-a1-greet-e1', 'vocabulary', 'It is 8 p.m. You arrive at a dinner. You say…', 'Bonsoir !', ['Bonne nuit !', 'Bonne soirée !', 'Bonjour !'], 'Arriving in the evening → Bonsoir.', { objective: 0 }),
    mc('fr-a1-greet-e2', 'grammar', 'To your new manager: …', 'Comment allez-vous ?', ['Ça va, toi ?', 'Comment vas-tu ?'], 'Manager → vous.', { objective: 1, ref: 'tu or vous?' }),
    match('fr-a1-greet-e3', 'Match the French with the English.', [['À bientôt', 'See you soon'], ['De rien', 'You’re welcome'], ['Bonne journée', 'Have a nice day'], ['Salut', 'Hi / Bye']], 'Review the vocabulary list if needed.', { objective: 0 }),
    dialogue('fr-a1-greet-e4', [['Léa', 'Salut ! Ça va ?'], ['Toi', '…']], 1, 'Ça va bien, et toi ?', ['Ça va bien, et vous ?', 'Bonne nuit !', 'De rien.'], 'Léa uses the informal form → Et toi ?', { objective: 2 }),
    gap('fr-a1-greet-e5', 'Très bien, merci. Et ___ ?', [['vous']], 'Formal question → Et vous ?', { objective: 2, context: 'Monsieur Dubois : Comment allez-vous ?' }),
    fix('fr-a1-greet-e6', 'Salut ! Ça va ? – Bien, merci. Et tu ?', ['Salut ! Ça va ? – Bien, merci. Et toi ?'], 'After “et”: toi, not tu.', { objective: 2 }),
    translate('fr-a1-greet-e7', 'A coffee, please. (in a café)', ['Un café, s’il vous plaît.', "Un café, s'il vous plaît.", 'Un café s’il vous plaît.', "Un café s'il vous plaît."], 'With a waiter: s’il vous plaît.', { objective: 1 }),
    speaking('fr-a1-greet-s1', 'Enter a shop, greet the shop assistant, ask for a bottle of water and say goodbye.', 'Bonjour madame ! Une bouteille d’eau, s’il vous plaît. … Merci, au revoir !', ['Start with Bonjour', 'vous form', 'End with merci + au revoir']),
  ],
  summary: [
    'Bonjour (day) / Bonsoir (evening) to greet; Bonne nuit only before bed.',
    'tu = one close person; vous = polite OR several people.',
    'Ça va ? / Comment allez-vous ? → Et toi ? / Et vous ?',
    'Always greet before asking for something.',
  ],
  quiz: [
    mc('fr-a1-greet-q1', 'vocabulary', 'Which is a goodbye, not a greeting?', 'Bonne journée', ['Bonjour', 'Bonsoir'], 'Bonne journée = have a nice day (when leaving).', { objective: 0 }),
    mc('fr-a1-greet-q2', 'grammar', 'You speak to two friends. You use…', 'vous', ['tu'], 'Several people → vous, even informally.', { objective: 1 }),
    gap('fr-a1-greet-q3', 'Salut Ali, ça va ? – Oui, et ___ ?', ['toi'], 'Informal → toi.', { objective: 2 }),
  ],
};

const introductions: Lesson = {
  id: 'fr-a1-introductions',
  language: 'fr',
  level: 'A1',
  title: 'Je m’appelle… Introducing yourself',
  objectives: [
    'Say your name, nationality and where you live',
    'Use à / en / au / aux with cities and countries',
    'Ask someone the same questions with tu and vous',
  ],
  minutes: 35,
  difficulty: 1,
  prerequisites: ['fr-a1-greetings'],
  intro: [
    'To introduce yourself in French you need: s’appeler (to be called), être (to be), habiter (to live) and parler (to speak).',
    'French countries have a gender: la France, le Maroc, les États-Unis. The gender decides the preposition: en France, au Maroc, aux États-Unis. Cities always take “à”: à Paris, à Tunis.',
    'Nationality adjectives agree with the person: il est français, elle est française. They are NOT capitalised in French.',
  ],
  vocabulary: [
    { term: 'Je m’appelle…', translation: 'My name is…', example: 'Je m’appelle Salma.', exampleTranslation: 'My name is Salma.' },
    { term: 'Je suis…', translation: 'I am…', example: 'Je suis tunisienne.', exampleTranslation: 'I am Tunisian (f).' },
    { term: 'J’habite à / en / au…', translation: 'I live in…', example: 'J’habite à Lyon, en France.', exampleTranslation: 'I live in Lyon, in France.' },
    { term: 'Je parle…', translation: 'I speak…', example: 'Je parle arabe et anglais.', exampleTranslation: 'I speak Arabic and English.' },
    { term: 'Je viens de / du…', translation: 'I come from…', example: 'Je viens du Sénégal.', exampleTranslation: 'I come from Senegal.' },
    { term: 'français / française', translation: 'French (m / f)', example: 'Elle est française.', exampleTranslation: 'She is French.' },
    { term: 'marocain / marocaine', translation: 'Moroccan (m / f)', example: 'Il est marocain.', exampleTranslation: 'He is Moroccan.' },
    { term: 'algérien / algérienne', translation: 'Algerian (m / f)', example: 'Elle est algérienne.', exampleTranslation: 'She is Algerian.' },
    { term: 'belge', translation: 'Belgian (m / f)', example: 'Il est belge, elle est belge.', exampleTranslation: 'He / she is Belgian.' },
    { term: 'un peu', translation: 'a little', example: 'Je parle un peu français.', exampleTranslation: 'I speak a little French.' },
    { term: 'Comment tu t’appelles ?', translation: 'What’s your name? (informal)', example: 'Salut ! Comment tu t’appelles ?', exampleTranslation: 'Hi! What’s your name?' },
    { term: 'Où habitez-vous ?', translation: 'Where do you live? (formal)', example: 'Madame, où habitez-vous ?', exampleTranslation: 'Madam, where do you live?' },
  ],
  grammar: [
    {
      title: 'Prepositions with cities and countries',
      steps: [
        'City → à: à Paris, à Alger, à Montréal.',
        'Feminine country (most end in -e) → en: en France, en Tunisie, en Algérie, en Belgique.',
        'Masculine country → au: au Maroc, au Sénégal, au Canada, au Japon.',
        'Plural country → aux: aux États-Unis, aux Pays-Bas.',
        'Country starting with a vowel → en, whatever its gender: en Iran, en Irak.',
        'To say where you come FROM: de (feminine) / du (masculine) / des (plural): Je viens de Tunisie, du Maroc, des États-Unis.',
      ],
      table: {
        head: ['Country', 'live in…', 'come from…'],
        rows: [
          ['la France (f)', 'en France', 'de France'],
          ['le Maroc (m)', 'au Maroc', 'du Maroc'],
          ['les États-Unis (pl)', 'aux États-Unis', 'des États-Unis'],
          ['Paris (city)', 'à Paris', 'de Paris'],
        ],
      },
      examples: [
        { text: 'J’habite à Casablanca, au Maroc.', translation: 'I live in Casablanca, in Morocco.' },
        { text: 'Elle vient de Belgique mais elle habite au Canada.', translation: 'She comes from Belgium but lives in Canada.' },
      ],
    },
    {
      title: 'Nationalities: masculine and feminine',
      steps: [
        'Add -e for the feminine: français → française, allemand → allemande. The final consonant is now pronounced.',
        '-ien → -ienne: tunisien → tunisienne, italien → italienne.',
        'If the masculine already ends in -e, nothing changes: belge, suisse, russe.',
        'No capital letter for nationality adjectives or languages: Je suis marocain. Je parle français.',
      ],
      examples: [
        { text: 'Karim est tunisien. Sa sœur est tunisienne aussi.', translation: 'Karim is Tunisian. His sister is Tunisian too.' },
        { text: 'Nous parlons français et espagnol.', translation: 'We speak French and Spanish.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'J’habite en Maroc.', right: 'J’habite au Maroc.', why: 'le Maroc is masculine → au.' },
    { wrong: 'Je suis Française.', right: 'Je suis française.', why: 'Nationality adjectives are not capitalised in French.' },
    { wrong: 'Je m’appelle est Salma. / Mon nom m’appelle Salma.', right: 'Je m’appelle Salma.', why: '“m’appelle” is already the verb. Alternative: Mon nom est Salma (less common).' },
    { wrong: 'J’ai 20 ans tunisien.', right: 'Je suis tunisien. J’ai 20 ans.', why: 'Nationality goes with être; age goes with avoir.' },
  ],
  compare: [
    { a: 'Il est français.', b: 'Il parle français.', note: 'Same word: nationality (adjective) and language (noun). Context tells you which.' },
    { a: 'J’habite en Tunisie.', b: 'Je viens de Tunisie.', note: 'en = in; de = from.' },
  ],
  reading: {
    title: 'A language-exchange profile',
    kind: 'text',
    lines: [
      { speaker: '', text: 'Bonjour à tous ! Je m’appelle Lina, j’ai vingt-deux ans.', translation: 'Hello everyone! My name is Lina, I am twenty-two.' },
      { speaker: '', text: 'Je suis algérienne. Je viens d’Oran, mais j’habite à Montréal, au Canada.', translation: 'I am Algerian. I come from Oran, but I live in Montreal, Canada.' },
      { speaker: '', text: 'Je parle arabe, français et anglais.', translation: 'I speak Arabic, French and English.' },
      { speaker: '', text: 'J’apprends l’espagnol et je cherche un partenaire d’échange.', translation: 'I’m learning Spanish and I’m looking for an exchange partner.' },
    ],
  },
  listening: {
    title: 'Meeting at a conference',
    focus: 'detail',
    setting: 'Two participants meet at a conference.',
    script: [
      { speaker: 'Marc', text: 'Bonjour, je m’appelle Marc. Et vous ?' },
      { speaker: 'Aïcha', text: 'Enchantée, je suis Aïcha Diallo. Je viens du Sénégal.' },
      { speaker: 'Marc', text: 'Vous habitez à Dakar ?' },
      { speaker: 'Aïcha', text: 'Non, j’habite en Belgique, à Bruxelles.' },
    ],
    questions: [
      mc('fr-a1-intro-l1', 'listening', 'Where does Aïcha come from?', 'Senegal', ['Belgium', 'France', 'Mali'], '“Je viens du Sénégal.”'),
      mc('fr-a1-intro-l2', 'listening', 'Where does she live?', 'Brussels', ['Dakar', 'Paris', 'Montreal'], '“j’habite en Belgique, à Bruxelles”.'),
      mc('fr-a1-intro-l3', 'listening', 'Why does Marc use “vous”?', 'They have just met at a professional event', ['Aïcha is a child', 'There are several people'], 'Strangers at a conference → vous.'),
    ],
  },
  pronunciation: {
    tips: [
      'Feminine forms make the final consonant audible: françai(s) → françai-SE.',
      '-ien sounds nasal; -ienne is not nasal: tunisi-in / tunisi-ENN.',
      '“Enchanté(e)” (nice to meet you) has two nasal vowels.',
    ],
    drills: [
      { text: 'français / française – marocain / marocaine', note: 'hear the final consonant in the feminine' },
      { text: 'Je m’appelle… J’habite à…', note: '“zhuh ma-PEL”, “zha-BEET”' },
    ],
  },
  guided: [
    {
      task: 'Say that you live in Rabat, in Morocco.',
      steps: [
        'Rabat is a city → à Rabat.',
        'le Maroc is masculine → au Maroc.',
        'habiter starts with silent h → j’habite.',
      ],
      answer: 'J’habite à Rabat, au Maroc.',
    },
  ],
  exercises: [
    pic('fr-a1-intro-p1', 'listening', 'Listen. Where does Moussa live?', img('🇨🇦', 'Canada'), [img('🇸🇳', 'Senegal'), img('🇫🇷', 'France'), img('🇧🇪', 'Belgium')], '“Je viens du Sénégal, mais j’habite au Canada.”', { objective: 1, media: audio(['Moussa', 'Bonjour ! Je m’appelle Moussa. Je viens du Sénégal, mais j’habite au Canada, à Montréal.']) }),
    mc('fr-a1-intro-e1', 'grammar', 'J’habite ___ Tunisie.', 'en', ['au', 'à', 'aux'], 'la Tunisie is feminine → en.', { objective: 1 }),
    mc('fr-a1-intro-e2', 'grammar', 'Il travaille ___ Canada.', 'au', ['en', 'à', 'aux'], 'le Canada → au.', { objective: 1 }),
    gap('fr-a1-intro-e3', 'Nous habitons ___ Paris, ___ France.', [['à'], ['en']], 'City → à; feminine country → en.', { objective: 1 }),
    gap('fr-a1-intro-e4', 'Fatima est ___ (marocain).', ['marocaine'], 'Feminine → add -e.', { objective: 0 }),
    match('fr-a1-intro-e5', 'Match the masculine and feminine forms.', [['italien', 'italienne'], ['allemand', 'allemande'], ['suisse', 'suisse'], ['espagnol', 'espagnole']], '-ien → -ienne; -e stays the same.', { objective: 0 }),
    order('fr-a1-intro-e6', 'Je viens du Sénégal', 'venir de + du for a masculine country.', { objective: 1 }),
    spot('fr-a1-intro-e7', 'Elle est Française et elle habite à Lyon .', 2, 'française', 'No capital letter for nationalities.', { objective: 0 }),
    translate('fr-a1-intro-e8', 'What’s your name? Where do you live? (formal)', ['Comment vous appelez-vous ? Où habitez-vous ?', 'Comment vous appelez-vous ? Vous habitez où ?', 'Comment vous vous appelez ? Où est-ce que vous habitez ?', 'Comment vous appelez-vous ? Où est-ce que vous habitez ?'], 'Formal questions with vous.', { objective: 2 }),
    writing('fr-a1-intro-w1', 'Write your profile for a language-exchange website: name, age, nationality, city and country, languages.', [25, 50], ['I give my name and age', 'I give my nationality (agreed with me)', 'I use à + city and en/au/aux + country', 'I list my languages without capitals'], 'Bonjour ! Je m’appelle Mehdi, j’ai vingt ans. Je suis tunisien. J’habite à Sousse, en Tunisie. Je parle arabe, français et un peu anglais. J’apprends l’allemand.', { objective: 0 }),
    speaking('fr-a1-intro-s1', 'Introduce yourself in four sentences: name, nationality, where you live, languages.', 'Je m’appelle Mehdi. Je suis tunisien. J’habite à Sousse, en Tunisie. Je parle arabe, français et un peu anglais.', ['à + city', 'en / au + country']),
  ],
  summary: [
    'Je m’appelle… / Je suis + nationality / J’habite à + city / Je parle…',
    'en + feminine country, au + masculine, aux + plural, à + city.',
    'Nationalities agree (tunisien / tunisienne) and are not capitalised.',
    'Formal: Comment vous appelez-vous ? Informal: Comment tu t’appelles ?',
  ],
  quiz: [
    mc('fr-a1-intro-q1', 'grammar', 'Ils habitent ___ États-Unis.', 'aux', ['en', 'au', 'à'], 'Plural country → aux.', { objective: 1 }),
    gap('fr-a1-intro-q2', 'Elle est ___ (italien).', ['italienne'], '-ien → -ienne.', { objective: 0 }),
    mc('fr-a1-intro-q3', 'grammar', 'To a child: “What’s your name?”', 'Comment tu t’appelles ?', ['Comment vous appelez-vous ?'], 'A child → tu.', { objective: 2 }),
    short('fr-a1-intro-q4', 'Answer in French: Où habites-tu ? (You live in Tunis.)', ['J’habite à Tunis.', "J'habite à Tunis.", 'À Tunis.'], 'City → à.', { objective: 1 }),
  ],
};

const pronouns: Lesson = {
  id: 'fr-a1-pronouns-etre',
  language: 'fr',
  level: 'A1',
  title: 'Je, tu, il, elle… Subject pronouns, être and -er verbs',
  objectives: [
    'Use the subject pronouns je, tu, il, elle, on, nous, vous, ils, elles',
    'Conjugate être (to be) in the present',
    'Conjugate regular -er verbs in the present',
  ],
  minutes: 40,
  difficulty: 2,
  prerequisites: ['fr-a1-introductions'],
  intro: [
    'French has nine subject pronouns. Two need special attention: “on” (very common in speech, meaning “we” or “people in general”) and “ils / elles” (they): ils is used for any group containing at least one masculine element.',
    'Things are “il” or “elle” according to their grammatical gender: le livre → il, la table → elle.',
    'About 90% of French verbs end in -er and follow one regular pattern. Four of the six forms sound exactly the same!',
  ],
  vocabulary: [
    { term: 'je / j’', translation: 'I', example: 'J’aime le thé.', exampleTranslation: 'I like tea.' },
    { term: 'tu', translation: 'you (informal)', example: 'Tu es en retard.', exampleTranslation: 'You are late.' },
    { term: 'il / elle', translation: 'he, it / she, it', example: 'Elle est médecin.', exampleTranslation: 'She is a doctor.' },
    { term: 'on', translation: 'we (spoken) / people', example: 'On mange ensemble ?', exampleTranslation: 'Shall we eat together?' },
    { term: 'nous', translation: 'we', example: 'Nous sommes étudiants.', exampleTranslation: 'We are students.' },
    { term: 'vous', translation: 'you (formal / plural)', example: 'Vous êtes prêts ?', exampleTranslation: 'Are you ready?' },
    { term: 'ils / elles', translation: 'they (m or mixed / f only)', example: 'Elles travaillent à Lille.', exampleTranslation: 'They (f) work in Lille.' },
    { term: 'travailler', translation: 'to work', example: 'Je travaille dans une banque.', exampleTranslation: 'I work in a bank.' },
    { term: 'aimer', translation: 'to like, to love', example: 'Nous aimons le sport.', exampleTranslation: 'We like sport.' },
    { term: 'étudiant / étudiante', translation: 'student', example: 'Il est étudiant.', exampleTranslation: 'He is a student.' },
  ],
  grammar: [
    {
      title: 'The verb être (to be)',
      steps: [
        'être is irregular: learn every form.',
        'With jobs, no article: Je suis ingénieur. Elle est infirmière.',
        'Liaison: vous‿êtes (z), ils‿ont is avoir! Don’t confuse ils sont (s sound) and ils ont (z sound).',
      ],
      table: {
        head: ['Pronoun', 'être', 'English'],
        rows: [
          ['je', 'suis', 'I am'],
          ['tu', 'es', 'you are'],
          ['il / elle / on', 'est', 'he / she / one is'],
          ['nous', 'sommes', 'we are'],
          ['vous', 'êtes', 'you are'],
          ['ils / elles', 'sont', 'they are'],
        ],
      },
      examples: [
        { text: 'Tu es d’où ? – Je suis de Sfax.', translation: 'Where are you from? – I’m from Sfax.' },
        { text: 'On est en retard !', translation: 'We’re late!' },
      ],
    },
    {
      title: 'Regular -er verbs',
      steps: [
        'Remove -er: parler → parl-.',
        'Endings: je -e, tu -es, il/elle/on -e, nous -ons, vous -ez, ils/elles -ent.',
        'je, tu, il and ils forms sound identical: “parl”. Only nous (-ons) and vous (-ez) sound different.',
        'Before a vowel or silent h, je becomes j’: j’aime, j’habite.',
      ],
      table: {
        head: ['Pronoun', 'parler', 'habiter', 'aimer'],
        rows: [
          ['je / j’', 'parle', 'habite', 'aime'],
          ['tu', 'parles', 'habites', 'aimes'],
          ['il / elle / on', 'parle', 'habite', 'aime'],
          ['nous', 'parlons', 'habitons', 'aimons'],
          ['vous', 'parlez', 'habitez', 'aimez'],
          ['ils / elles', 'parlent', 'habitent', 'aiment'],
        ],
      },
      examples: [
        { text: 'Nous habitons à Nantes.', translation: 'We live in Nantes.' },
        { text: 'Elles parlent trois langues.', translation: 'They speak three languages.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Je suis un étudiant.', right: 'Je suis étudiant.', why: 'No article before a job or status after être.' },
    { wrong: 'Je aime le café.', right: 'J’aime le café.', why: 'je → j’ before a vowel.' },
    { wrong: 'Ils parlons français.', right: 'Ils parlent français.', why: 'ils → -ent; -ons is only for nous.' },
    { wrong: 'Elles sont (for a group of 4 women and 1 man)', right: 'Ils sont', why: 'One masculine element makes the group ils.' },
  ],
  compare: [
    { a: 'nous parlons', b: 'on parle', note: 'Same meaning (we speak). “on” is more common in speech and uses the il form.' },
    { a: 'ils sont (they are)', b: 'ils ont (they have)', note: 'sont = “s” sound; ont = liaison “z”: il-zon.' },
  ],
  reading: {
    title: 'A flatshare in Lyon',
    kind: 'text',
    lines: [
      { speaker: '', text: 'Nous sommes quatre dans l’appartement.', translation: 'There are four of us in the flat.' },
      { speaker: '', text: 'Hugo est français, il travaille dans un restaurant.', translation: 'Hugo is French, he works in a restaurant.' },
      { speaker: '', text: 'Mariam et Sofia sont étudiantes. Elles étudient la médecine.', translation: 'Mariam and Sofia are students. They study medicine.' },
      { speaker: '', text: 'Moi, je suis tunisien et je travaille dans une banque.', translation: 'Me, I am Tunisian and I work in a bank.' },
      { speaker: '', text: 'Le soir, on mange ensemble et on parle français, arabe et italien !', translation: 'In the evening we eat together and speak French, Arabic and Italian!' },
    ],
  },
  listening: {
    title: 'Introductions at work',
    focus: 'detail',
    setting: 'A manager introduces the team to a new colleague.',
    script: [
      { speaker: 'Manager', text: 'Voici l’équipe. Paul et Nadia sont développeurs. Ils travaillent à Paris.' },
      { speaker: 'Manager', text: 'Et voici Laura. Elle est designer et elle parle espagnol.' },
      { speaker: 'Manager', text: 'Vous êtes prêt ? On commence !' },
    ],
    questions: [
      mc('fr-a1-pron-l1', 'listening', 'What are Paul and Nadia?', 'Developers', ['Designers', 'Managers', 'Students'], '“sont développeurs”.'),
      mc('fr-a1-pron-l2', 'listening', 'Why does the manager say “ils” for Paul and Nadia?', 'The group includes a man', ['Nadia is a man', 'It’s formal'], 'Mixed group → ils.'),
      mc('fr-a1-pron-l3', 'listening', 'What language does Laura speak?', 'Spanish', ['Italian', 'German', 'English'], '“elle parle espagnol”.'),
    ],
  },
  pronunciation: {
    tips: [
      'je parle, tu parles, il parle, ils parlent: all pronounced “parl”.',
      'vous‿êtes: z liaison, “voo-zet”.',
    ],
    drills: [{ text: 'je suis, tu es, il est, nous sommes, vous êtes, ils sont', note: 'say the table rhythmically' }],
  },
  guided: [
    {
      task: 'Complete: “Lina et moi, nous ___ (habiter) à Lille.”',
      steps: ['Subject: nous.', 'Stem: habit-.', 'nous → -ons.'],
      answer: 'nous habitons',
    },
  ],
  exercises: [
    match('fr-a1-pron-e1', 'Match the pronoun with the form of être.', [['je', 'suis'], ['tu', 'es'], ['nous', 'sommes'], ['vous', 'êtes']], 'Learn the table by heart.', { objective: 1 }),
    gap('fr-a1-pron-e2', 'Ils ___ (être) au bureau.', ['sont'], 'ils sont.', { objective: 1, ref: 'être' }),
    gap('fr-a1-pron-e3', 'Vous ___ (parler) anglais ?', ['parlez'], 'vous → -ez.', { objective: 2, ref: '-er verbs' }),
    gap('fr-a1-pron-e4', 'Nous ___ (travailler) le samedi.', ['travaillons'], 'nous → -ons.', { objective: 2 }),
    mc('fr-a1-pron-e5', 'grammar', 'La maison est grande. ___ est belle.', 'Elle', ['Il', 'On'], 'la maison is feminine → elle.', { objective: 0 }),
    mc('fr-a1-pron-e6', 'grammar', 'Sara, Lina et Tom → ___', 'ils', ['elles', 'on'], 'Mixed group → ils.', { objective: 0 }),
    spot('fr-a1-pron-e7', 'Je aime la musique .', 0, 'J’', 'je → j’ before a vowel.', { objective: 2 }),
    fix('fr-a1-pron-e8', 'Elle est une avocate.', ['Elle est avocate.'], 'No article before a job after être.', { objective: 1 }),
    translate('fr-a1-pron-e9', 'We are students and we live in Tunis.', ['Nous sommes étudiants et nous habitons à Tunis.', 'On est étudiants et on habite à Tunis.', 'Nous sommes étudiantes et nous habitons à Tunis.', 'On est étudiantes et on habite à Tunis.'], 'nous sommes / nous habitons, or on est / on habite.', { objective: 0 }),
  ],
  summary: [
    'Pronouns: je, tu, il, elle, on, nous, vous, ils, elles.',
    'être: suis, es, est, sommes, êtes, sont.',
    '-er verbs: -e, -es, -e, -ons, -ez, -ent (je/tu/il/ils sound the same).',
    'Things are il / elle according to their gender; a mixed group is ils.',
  ],
  quiz: [
    gap('fr-a1-pron-q1', 'Tu ___ (être) fatigué ?', ['es'], 'tu es.', { objective: 1 }),
    gap('fr-a1-pron-q2', 'Elles ___ (aimer) le cinéma.', ['aiment'], 'elles → -ent.', { objective: 2 }),
    mc('fr-a1-pron-q3', 'grammar', '“On” uses the same verb form as…', 'il / elle', ['nous', 'ils'], 'on parle, on est.', { objective: 0 }),
  ],
};

export const FR_A1_UNITS: Record<string, Unit[]> = {
  'A1-1': [
    {
      id: 'fr-a1-u-sounds',
      title: 'Les sons du français',
      lessons: [sounds],
      assessment: [
        mc('fr-a1-ua1-1', 'vocabulary', 'Which final letter is pronounced?', 'the r in “bonjour”', ['the t in “petit”', 'the s in “les”', 'the d in “grand”'], 'Final r is usually pronounced.'),
        mc('fr-a1-ua1-2', 'vocabulary', '“oi” sounds like…', 'wa', ['oy', 'o', 'ee'], 'moi = mwa.'),
        mc('fr-a1-ua1-3', 'vocabulary', 'Which word contains a nasal vowel?', 'pain', ['une', 'bonne', 'ami'], 'ain is nasal.'),
        mc('fr-a1-ua1-4', 'vocabulary', 'Where is liaison forbidden?', 'et un', ['les enfants', 'vous avez', 'un ami'], 'Never after “et”.'),
        match('fr-a1-ua1-5', 'Match the word with its sound.', [['beau', 'bo'], ['vous', 'voo'], ['café', 'ka-fay'], ['trois', 'trwa']], 'eau = o, ou = oo, é = ay, oi = wa.'),
        mc('fr-a1-ua1-6', 'vocabulary', 'How many syllables do you hear in “elles parlent”?', '2 (el-parl)', ['3', '4'], '-ent is silent.'),
      ],
    },
  ],
  'A1-2': [
    {
      id: 'fr-a1-u-hello',
      title: 'Bonjour ! Premiers échanges',
      lessons: [greetings, introductions],
      assessment: [
        mc('fr-a1-ua2-1', 'vocabulary', 'You leave a shop at 11 a.m. You say…', 'Au revoir, bonne journée !', ['Bonne nuit !', 'Bonsoir !', 'Bonjour !'], 'Leaving during the day.'),
        mc('fr-a1-ua2-2', 'grammar', 'To your grandmother’s doctor (first meeting): …', 'Comment allez-vous ?', ['Ça va, toi ?', 'Comment vas-tu ?'], 'Polite → vous.'),
        gap('fr-a1-ua2-3', 'Merci ! – De ___ .', ['rien'], 'De rien = you’re welcome.'),
        mc('fr-a1-ua2-4', 'grammar', 'Je vis ___ Japon.', 'au', ['en', 'à', 'aux'], 'le Japon → au.'),
        gap('fr-a1-ua2-5', 'Elle vient ___ Algérie.', [['d’', "d'"]], 'de + vowel → d’Algérie.'),
        gap('fr-a1-ua2-6', 'Ahmed est ___ (égyptien).', ['égyptien'], 'Ahmed is a man → égyptien.'),
        dialogue('fr-a1-ua2-7', [['Mme Roux', 'Bonjour ! Comment vous appelez-vous ?'], ['Vous', '…']], 1, 'Je m’appelle Nour.', ['Je suis appelle Nour.', 'Salut !', 'Et toi ?'], 'Je m’appelle + name.'),
        translate('fr-a1-ua2-8', 'I am Moroccan (m) and I live in Paris.', ['Je suis marocain et j’habite à Paris.', "Je suis marocain et j'habite à Paris."], 'No capital for nationality; à + city.'),
        fix('fr-a1-ua2-9', 'J’habite en Sénégal.', ['J’habite au Sénégal.', "J'habite au Sénégal."], 'le Sénégal → au.'),
      ],
    },
  ],
  'A1-8': [
    {
      id: 'fr-a1-u-pronouns',
      title: 'Je, tu, nous : pronoms et verbes',
      lessons: [pronouns],
      assessment: [
        gap('fr-a1-ua8-1', 'Nous ___ (être) amis.', ['sommes'], 'nous sommes.'),
        gap('fr-a1-ua8-2', 'Vous ___ (être) français ?', ['êtes'], 'vous êtes.'),
        gap('fr-a1-ua8-3', 'Tu ___ (habiter) où ?', ['habites'], 'tu → -es.'),
        gap('fr-a1-ua8-4', 'Ils ___ (aimer) le football.', ['aiment'], 'ils → -ent.'),
        mc('fr-a1-ua8-5', 'grammar', 'le livre → ___', 'il', ['elle', 'on'], 'masculine → il.'),
        mc('fr-a1-ua8-6', 'grammar', 'Which sentence is correct?', 'Il est professeur.', ['Il est un professeur.', 'Il es professeur.', 'Il sont professeur.'], 'No article; il est.'),
        fix('fr-a1-ua8-7', 'Nous parlez arabe.', ['Nous parlons arabe.'], 'nous → -ons.'),
        spot('fr-a1-ua8-8', 'Mes parents est à Sousse .', 2, 'sont', 'Mes parents = ils → sont.'),
      ],
    },
  ],
};
