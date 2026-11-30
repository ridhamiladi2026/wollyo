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

/*
 * English A1, authored lessons. Explanations are in simple English; translations of words and
 * examples are given in French (the most widely shared second language of WOLLYO's learners).
 */

const sounds: Lesson = {
  id: 'en-a1-sounds',
  language: 'en',
  level: 'A1',
  glossLanguage: 'French',
  title: 'The sounds of English',
  objectives: [
    'Pronounce the two “th” sounds',
    'Recognise silent letters and the weak vowel “schwa”',
    'Put the stress on the right syllable',
  ],
  minutes: 30,
  difficulty: 1,
  prerequisites: [],
  intro: [
    'English spelling is not a reliable guide to pronunciation: the letters “ough” are pronounced differently in though, through and tough. So learn every new word with its sound.',
    'Two features are especially important for being understood: word stress (one syllable is louder and longer: PHO-to, pho-TO-gra-pher) and the weak vowel “schwa” /ə/, the most common sound in English, used in unstressed syllables (the “a” in “about”, the “er” in “teacher”).',
    'English also has the “th” sounds, which don’t exist in Arabic dialects, French, German or Spanish (Castilian Spanish has one of them).',
  ],
  vocabulary: [
    { term: 'think', translation: 'penser', example: 'I think so.', exampleTranslation: 'Je pense que oui.', pron: 'unvoiced th: tongue between the teeth, blow air' },
    { term: 'this', translation: 'ceci, ce', example: 'This is my brother.', exampleTranslation: 'C’est mon frère.', pron: 'voiced th: same position, add your voice' },
    { term: 'three', translation: 'trois', example: 'I have three sisters.', exampleTranslation: 'J’ai trois sœurs.', pron: 'unvoiced th + r' },
    { term: 'mother', translation: 'mère', example: 'My mother is a nurse.', exampleTranslation: 'Ma mère est infirmière.', pron: 'MU-thə: voiced th, schwa at the end' },
    { term: 'know', translation: 'savoir, connaître', example: 'I don’t know.', exampleTranslation: 'Je ne sais pas.', pron: 'NOH: the k is silent' },
    { term: 'write', translation: 'écrire', example: 'Write your name here.', exampleTranslation: 'Écrivez votre nom ici.', pron: 'RITE: the w is silent' },
    { term: 'listen', translation: 'écouter', example: 'Listen to the dialogue.', exampleTranslation: 'Écoutez le dialogue.', pron: 'LIS-ən: the t is silent' },
    { term: 'banana', translation: 'banane', example: 'A banana, please.', exampleTranslation: 'Une banane, s’il vous plaît.', pron: 'bə-NAH-nə: two schwas' },
    { term: 'photographer', translation: 'photographe', example: 'She is a photographer.', exampleTranslation: 'Elle est photographe.', pron: 'fə-TOG-rə-fə' },
    { term: 'hotel', translation: 'hôtel', example: 'The hotel is near the station.', exampleTranslation: 'L’hôtel est près de la gare.', pron: 'hoh-TEL: the h IS pronounced' },
  ],
  grammar: [
    {
      title: 'Th, h and silent letters',
      steps: [
        'Unvoiced th /θ/: put the tip of your tongue between your teeth and blow: think, three, bath. Don’t replace it with “s” or “t”.',
        'Voiced th /ð/: same position, but use your voice (feel a vibration): this, the, mother.',
        'h is pronounced in most English words: hello, house, hotel. It is silent only in a few words: hour, honest.',
        'Silent letters appear in common patterns: kn- (know, knife), wr- (write), -mb (climb), -stle / -sten (castle, listen), gh (night, daughter).',
      ],
      table: {
        head: ['Pattern', 'Silent letter', 'Examples'],
        rows: [
          ['kn-', 'k', 'know, knee, knife'],
          ['wr-', 'w', 'write, wrong'],
          ['-mb', 'b', 'climb, thumb'],
          ['-igh', 'gh', 'night, light, right'],
          ['-sten / -stle', 't', 'listen, castle'],
        ],
      },
      examples: [
        { text: 'I think this is the right answer.', translation: 'Je pense que c’est la bonne réponse.' },
        { text: 'I know his daughter.', translation: 'Je connais sa fille.' },
      ],
    },
    {
      title: 'Word stress and schwa',
      steps: [
        'Every word with two or more syllables has one stressed syllable: TEA-cher, MO-ther, ho-TEL, com-PU-ter.',
        'Most two-syllable nouns and adjectives are stressed on the first syllable: TA-ble, HAP-py.',
        'Most two-syllable verbs are stressed on the second: be-GIN, re-PEAT.',
        'Unstressed syllables are often reduced to schwa /ə/: ba-NA-na = bə-NAH-nə.',
        'Small grammar words are weak in sentences: “a cup of tea” sounds like “ə CUP əv TEA”.',
      ],
      examples: [
        { text: 'A PHO-to, a pho-TO-gra-pher, pho-to-GRA-phic.', translation: 'Stress moves in word families.' },
        { text: 'I’d like a CUP of TEA.', translation: 'Je voudrais une tasse de thé.' },
      ],
    },
  ],
  mistakes: [
    { wrong: '“I sink so.” / “I tink so.”', right: 'I think so.', why: 'sink = couler; think = penser. Practise the tongue-between-teeth th.' },
    { wrong: 'Saying the k in “know”', right: '“noh”', why: 'kn- at the start: the k is silent.' },
    { wrong: 'Dropping the h: “I am ’appy”', right: 'I am happy.', why: 'English h is pronounced (unlike French).' },
    { wrong: 'Stressing every syllable equally', right: 'com-PU-ter', why: 'English rhythm needs strong and weak syllables.' },
  ],
  compare: [
    { a: 'think (θ)', b: 'sink (s) / tink (t)', note: 'Minimal pairs: changing th changes the word.' },
    { a: 'live /lɪv/ (habiter)', b: 'leave /liːv/ (partir)', note: 'Short i vs long ee changes the meaning.' },
  ],
  reading: {
    title: 'Spelling your name',
    kind: 'dialogue',
    setting: 'A phone call to book a course.',
    lines: [
      { speaker: 'Receptionist', text: 'Good morning, City Language School.', translation: 'Bonjour, École de langues City.' },
      { speaker: 'Rayen', text: 'Hello, I’d like to book a course, please.', translation: 'Bonjour, je voudrais réserver un cours, s’il vous plaît.' },
      { speaker: 'Receptionist', text: 'Of course. What’s your name?', translation: 'Bien sûr. Comment vous appelez-vous ?' },
      { speaker: 'Rayen', text: 'Rayen Trabelsi.', translation: 'Rayen Trabelsi.' },
      { speaker: 'Receptionist', text: 'How do you spell your surname?', translation: 'Comment s’écrit votre nom de famille ?' },
      { speaker: 'Rayen', text: 'T-R-A-B-E-L-S-I.', translation: 'T-R-A-B-E-L-S-I.' },
      { speaker: 'Receptionist', text: 'Thank you. And your phone number?', translation: 'Merci. Et votre numéro de téléphone ?' },
    ],
  },
  listening: {
    title: 'Numbers with th',
    focus: 'detail',
    setting: 'A shop assistant gives a price and a room number.',
    script: [
      { speaker: 'Assistant', text: 'That’s thirteen pounds thirty, please.' },
      { speaker: 'Customer', text: 'Thirteen thirty? Here you are.' },
      { speaker: 'Assistant', text: 'Thank you. The fitting room is on the third floor.' },
    ],
    questions: [
      mc('en-a1-sounds-l1', 'listening', 'How much is it?', '£13.30', ['£30.13', '£3.30', '£13.13'], '“thirteen pounds thirty”.'),
      mc('en-a1-sounds-l2', 'listening', 'Which floor is the fitting room on?', 'The third', ['The first', 'The thirteenth', 'The fourth'], '“on the third floor”.'),
    ],
  },
  pronunciation: {
    tips: [
      'Look in a mirror: for th, you should see the tip of your tongue.',
      'Thirteen (thir-TEEN) vs thirty (THIR-ty): the stress tells them apart.',
      'Don’t pronounce every letter: “Wednesday” is “WENZ-day”.',
    ],
    drills: [
      { text: 'think – sink, three – tree, thank – tank', note: 'unvoiced th vs s / t' },
      { text: 'this, that, the, mother, brother', note: 'voiced th' },
      { text: 'thirTEEN – THIRty, fifTEEN – FIFty', note: 'stress' },
    ],
  },
  guided: [
    {
      task: 'Pronounce “knowledge” (connaissance).',
      steps: [
        'kn- → silent k: start with “n”.',
        'ow here is short “o” as in “hot”: “nol”.',
        '-edge → “ij”, with schwa-like short i.',
        'Stress the first syllable: NOL-ij.',
      ],
      answer: 'NOL-ij',
    },
  ],
  exercises: [
    multi('en-a1-sounds-e1', 'vocabulary', 'Which words contain a silent letter?', ['knife', 'write', 'night'], ['hand', 'stop'], 'kn-, wr-, -igh.', { objective: 1 }),
    mc('en-a1-sounds-e2', 'vocabulary', 'Which word has the VOICED th (with vibration)?', 'mother', ['think', 'three', 'bath'], 'mother, this, the: voiced.', { objective: 0 }),
    mc('en-a1-sounds-e3', 'vocabulary', 'Where is the stress in “computer”?', 'com-PU-ter', ['COM-pu-ter', 'com-pu-TER'], 'Second syllable.', { objective: 2 }),
    mc('en-a1-sounds-e4', 'vocabulary', 'Where is the stress in “fourteen”?', 'four-TEEN', ['FOUR-teen'], '-teen numbers: stress on -TEEN; -ty numbers: on the first syllable.', { objective: 2 }),
    match('en-a1-sounds-e5', 'Match the word and the silent letter.', [['know', 'k'], ['listen', 't'], ['climb', 'b'], ['write', 'w']], 'Common silent-letter patterns.', { objective: 1 }),
    mc('en-a1-sounds-e6', 'vocabulary', 'Is the h pronounced in “hotel”?', 'Yes', ['No'], 'Yes. Silent h only in a few words like hour and honest.', { objective: 1 }),
    speaking('en-a1-sounds-s1', 'Say: “I think these three things are mine.”', 'I think these three things are mine.', ['four th sounds: think (unvoiced), these (voiced), three (unvoiced), things (unvoiced)']),
  ],
  summary: [
    'th: unvoiced (think) and voiced (this), tongue between the teeth.',
    'Silent letters: kn-, wr-, -mb, -igh, -sten. h is usually pronounced.',
    'One stressed syllable per word; unstressed syllables often become schwa /ə/.',
    'Learn each new word with its pronunciation.',
  ],
  quiz: [
    mc('en-a1-sounds-q1', 'vocabulary', 'Which pair differs only by the th sound?', 'think / sink', ['this / these', 'three / tree house'], 'Minimal pair.', { objective: 0 }),
    mc('en-a1-sounds-q2', 'vocabulary', 'Which letter is silent in “listen”?', 't', ['l', 's', 'n'], '-sten.', { objective: 1 }),
    mc('en-a1-sounds-q3', 'vocabulary', 'Which is stressed on the first syllable?', 'thirty', ['thirteen', 'begin', 'hotel'], 'THIR-ty.', { objective: 2 }),
  ],
};

const greetings: Lesson = {
  id: 'en-a1-greetings',
  language: 'en',
  level: 'A1',
  glossLanguage: 'French',
  title: 'Hello! Greetings and polite phrases',
  objectives: [
    'Greet people and say goodbye in formal and informal situations',
    'Ask “How are you?” and answer naturally',
    'Use please, thank you, sorry and excuse me correctly',
  ],
  minutes: 30,
  difficulty: 1,
  prerequisites: ['en-a1-sounds'],
  intro: [
    'English has only one word for “you”, so formality is shown by WORD CHOICE, titles and polite phrases instead: “Hi, Tom!” (informal) vs “Good morning, Mr Smith.” (formal).',
    'In English, “How are you?” is often a greeting, not a real question. The usual answer is short and positive: “Fine, thanks. And you?”',
    'English speakers say “please”, “thank you” and “sorry” very often. Forgetting “please” in a request can sound rude.',
  ],
  vocabulary: [
    { term: 'Hi / Hello', translation: 'Salut / Bonjour', example: 'Hi, Sam! – Hello, everyone.', exampleTranslation: 'Salut, Sam ! – Bonjour à tous.', definition: '“Hi” is informal; “hello” is neutral.' },
    { term: 'Good morning', translation: 'Bonjour (le matin)', example: 'Good morning, Ms Brown.', exampleTranslation: 'Bonjour, Mme Brown.', definition: 'Until 12 p.m.' },
    { term: 'Good afternoon', translation: 'Bonjour (l’après-midi)', example: 'Good afternoon, how can I help?', exampleTranslation: 'Bonjour, que puis-je pour vous ?', definition: '12 p.m. to about 6 p.m.' },
    { term: 'Good evening', translation: 'Bonsoir', example: 'Good evening, ladies and gentlemen.', exampleTranslation: 'Bonsoir, mesdames et messieurs.' },
    { term: 'Good night', translation: 'Bonne nuit', example: 'Good night, sleep well.', exampleTranslation: 'Bonne nuit, dors bien.', definition: 'Only when leaving at night or going to bed.' },
    { term: 'Goodbye / Bye', translation: 'Au revoir / Salut', example: 'Bye! See you tomorrow.', exampleTranslation: 'Salut ! À demain.' },
    { term: 'See you later', translation: 'À plus tard', example: 'See you later, Ali!', exampleTranslation: 'À plus tard, Ali !' },
    { term: 'How are you?', translation: 'Comment allez-vous ? / Comment vas-tu ?', example: 'Hello, Anna. How are you?', exampleTranslation: 'Bonjour, Anna. Comment vas-tu ?' },
    { term: 'Nice to meet you', translation: 'Enchanté(e)', example: 'I’m Leila. – Nice to meet you, Leila.', exampleTranslation: 'Je suis Leila. – Enchanté, Leila.' },
    { term: 'Excuse me', translation: 'Excusez-moi (pour attirer l’attention)', example: 'Excuse me, where is the station?', exampleTranslation: 'Excusez-moi, où est la gare ?' },
    { term: 'Sorry', translation: 'Pardon / Désolé(e)', example: 'Sorry, I’m late.', exampleTranslation: 'Désolé, je suis en retard.' },
    { term: 'You’re welcome', translation: 'De rien', example: 'Thank you! – You’re welcome.', exampleTranslation: 'Merci ! – De rien.' },
  ],
  grammar: [
    {
      title: 'Formal and informal English',
      steps: [
        'Informal: Hi / Hey, How’s it going?, Bye, See you!, with first names.',
        'Formal: Good morning / afternoon / evening, How are you?, Goodbye, with titles: Mr (man), Ms (woman, neutral), Mrs (married woman), Dr + SURNAME.',
        'Never use a title with a first name: “Mr John” is wrong; say “Mr Smith” or “John”.',
        'Polite requests: “Can I have a coffee, please?” or more formal “Could I have…?”',
      ],
      table: {
        head: ['', 'informal', 'formal'],
        rows: [
          ['Hello', 'Hi! / Hey!', 'Good morning / Hello'],
          ['How are you?', 'How’s it going? / How are things?', 'How are you?'],
          ['Answer', 'Not bad! / Great!', 'Very well, thank you. And you?'],
          ['Goodbye', 'Bye! / See you!', 'Goodbye. Have a nice day.'],
        ],
      },
      examples: [
        { text: 'Hey Jack, how’s it going? – Not bad, you?', translation: 'Salut Jack, ça va ? – Pas mal, et toi ?' },
        { text: 'Good afternoon, Dr Patel. How are you? – Very well, thank you.', translation: 'Bonjour, Dr Patel. Comment allez-vous ? – Très bien, merci.' },
      ],
    },
    {
      title: 'Excuse me, sorry and please',
      steps: [
        '“Excuse me” BEFORE you interrupt or ask a stranger something: “Excuse me, is this seat free?”',
        '“Sorry” AFTER a small mistake, or when you didn’t hear: “Sorry? Can you repeat that, please?”',
        '“Please” goes at the end or after the subject: “A tea, please.” / “Can you please help me?”',
        '“Thank you” (neutral) / “Thanks” (informal) → answer “You’re welcome” / “No problem”.',
      ],
      examples: [
        { text: 'Excuse me, can you help me, please?', translation: 'Excusez-moi, pouvez-vous m’aider, s’il vous plaît ?' },
        { text: 'Oh, sorry! – That’s OK.', translation: 'Oh, pardon ! – Ce n’est pas grave.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Good night! (arriving at a party at 8 p.m.)', right: 'Good evening! / Hi!', why: '“Good night” is only for leaving or going to bed.' },
    { wrong: 'Hello Mr Ahmed (when Ahmed is his first name)', right: 'Hello Mr Mansour / Hello Ahmed', why: 'Titles go with surnames.' },
    { wrong: 'How are you? – I’m fine, thanks, and I have a headache because…', right: 'Fine, thanks. And you?', why: 'In casual situations “How are you?” is a greeting; keep the answer short.' },
    { wrong: 'Give me a coffee.', right: 'Can I have a coffee, please?', why: 'Commands without “please” sound rude in English.' },
  ],
  compare: [
    { a: 'Excuse me', b: 'Sorry', note: 'Excuse me = before disturbing someone. Sorry = apology, or to ask for repetition.' },
    { a: 'Nice to meet you (first meeting)', b: 'Nice to see you (again)', note: 'Use “meet” only the first time.' },
  ],
  reading: {
    title: 'At the office and at the café',
    kind: 'dialogue',
    setting: 'In the morning Amine meets a client; in the evening he meets a friend.',
    lines: [
      { speaker: 'Amine', text: 'Good morning, Ms Carter. Nice to meet you.', translation: 'Bonjour, Mme Carter. Enchanté.' },
      { speaker: 'Ms Carter', text: 'Nice to meet you too. How are you?', translation: 'Enchantée également. Comment allez-vous ?' },
      { speaker: 'Amine', text: 'Very well, thank you. And you?', translation: 'Très bien, merci. Et vous ?' },
      { speaker: 'Ms Carter', text: 'Fine, thanks. Shall we start?', translation: 'Bien, merci. On commence ?' },
      { speaker: 'Zoe', text: 'Hey Amine! How’s it going?', translation: 'Salut Amine ! Ça va ?' },
      { speaker: 'Amine', text: 'Not bad, a bit tired. You?', translation: 'Pas mal, un peu fatigué. Et toi ?' },
      { speaker: 'Zoe', text: 'Great! Coffee?', translation: 'Super ! Un café ?' },
    ],
  },
  listening: {
    title: 'On the train',
    focus: 'gist',
    setting: 'A passenger talks to someone on a train.',
    script: [
      { speaker: 'Passenger', text: 'Excuse me, is this seat free?' },
      { speaker: 'Woman', text: 'Sorry? It’s very noisy.' },
      { speaker: 'Passenger', text: 'Is this seat free, please?' },
      { speaker: 'Woman', text: 'Oh yes, of course.' },
      { speaker: 'Passenger', text: 'Thank you very much.' },
      { speaker: 'Woman', text: 'You’re welcome.' },
    ],
    questions: [
      mc('en-a1-greet-l1', 'listening', 'What does the passenger want?', 'To sit down', ['A ticket', 'A coffee', 'Directions'], '“Is this seat free?”'),
      mc('en-a1-greet-l2', 'listening', 'Why does the woman say “Sorry?”', 'She didn’t hear', ['She is apologising', 'She is angry'], '“Sorry? It’s very noisy.”'),
      mc('en-a1-greet-l3', 'listening', 'Is the conversation polite?', 'Yes', ['No'], 'excuse me, please, thank you very much, you’re welcome.'),
    ],
  },
  pronunciation: {
    tips: [
      '“How are you?” is linked: “how-wa-you”.',
      '“Nice to meet you” sounds like “nice-tə-MEE-chu” in fast speech.',
      '“Thank you”: th (tongue out) + “ank-yu”.',
    ],
    drills: [
      { text: 'Good MORning. Good afterNOON. Good EVEning.', note: 'stress' },
      { text: 'Nice to MEET you. – Nice to meet YOU too.', note: 'the stress moves in the reply' },
    ],
  },
  guided: [
    {
      task: 'You want to ask a stranger in the street for the time.',
      steps: ['Get their attention first → Excuse me.', 'Polite question → Can you tell me the time, please? / What time is it, please?', 'Finish with Thank you.'],
      answer: 'Excuse me, what time is it, please? … Thank you!',
    },
  ],
  exercises: [
    mc('en-a1-greet-e1', 'vocabulary', 'It is 3 p.m. at a business meeting. You say…', 'Good afternoon.', ['Good morning.', 'Good night.', 'Hey!'], '3 p.m. + formal.', { objective: 0 }),
    mc('en-a1-greet-e2', 'vocabulary', 'You step on someone’s foot. You say…', 'Sorry!', ['Excuse me!', 'Please!', 'You’re welcome!'], 'Apology → sorry.', { objective: 2 }),
    match('en-a1-greet-e3', 'Match each phrase with its reply.', [['Thank you!', 'You’re welcome.'], ['How are you?', 'Fine, thanks.'], ['Nice to meet you.', 'Nice to meet you too.'], ['Bye!', 'See you!']], 'Common pairs.', { objective: 1 }),
    dialogue('en-a1-greet-e4', [['Dr Lee', 'Good morning. How are you?'], ['You', '…']], 1, 'Very well, thank you. And you?', ['Not bad, mate!', 'Good night!', 'You’re welcome.'], 'Formal context → a formal reply.', { objective: 1 }),
    gap('en-a1-greet-e5', '___ me, where is the bank?', ['Excuse'], 'Before asking a stranger → Excuse me.', { objective: 2 }),
    fix('en-a1-greet-e6', 'Hello, Mr Karim! (Karim is his first name.)', ['Hello, Karim!', 'Hello Karim!', 'Hi, Karim!', 'Hi Karim!'], 'No title with a first name.', { objective: 0 }),
    translate('en-a1-greet-e7', 'Bonjour (14 h), comment allez-vous ?', ['Good afternoon, how are you?', 'Good afternoon. How are you?', 'Hello, how are you?'], '2 p.m. → good afternoon.', { objective: 0, prompt: 'Translate into English.' }),
    speaking('en-a1-greet-s1', 'You meet a new colleague. Greet her, say your name and say “nice to meet you”.', 'Hello, I’m Sami. Nice to meet you.', ['Hello / Hi', 'I’m + name', 'Nice to meet you']),
  ],
  summary: [
    'Formality comes from word choice and titles (Mr / Ms / Dr + surname).',
    'Good morning / afternoon / evening; Good night only when leaving at night.',
    'How are you? → Fine, thanks. And you?',
    'Excuse me (before), sorry (after / to ask again), please, thank you → you’re welcome.',
  ],
  quiz: [
    mc('en-a1-greet-q1', 'vocabulary', 'Which is informal?', 'How’s it going?', ['Good afternoon.', 'How do you do?'], 'Informal greeting.', { objective: 0 }),
    mc('en-a1-greet-q2', 'vocabulary', 'You didn’t hear. You say…', 'Sorry?', ['Excuse me?', 'Please?', 'Welcome?'], '“Sorry?” = can you repeat?', { objective: 2 }),
    gap('en-a1-greet-q3', 'Thanks a lot! – You’re ___.', ['welcome'], 'You’re welcome.', { objective: 1 }),
  ],
};

const introductions: Lesson = {
  id: 'en-a1-introductions',
  language: 'en',
  level: 'A1',
  glossLanguage: 'French',
  title: 'I’m… Introducing yourself',
  objectives: [
    'Say your name, nationality, city and job',
    'Use a / an with jobs and capital letters with nationalities',
    'Ask “Where are you from?” and “What do you do?”',
  ],
  minutes: 35,
  difficulty: 1,
  prerequisites: ['en-a1-greetings'],
  intro: [
    'Key structures: I’m (= I am) + name; I’m from + country / city; I’m + nationality; I live in + city; I’m a / an + job; I speak + languages.',
    'Two differences from French, German and Spanish: nationalities and languages ALWAYS take a capital letter in English (Tunisian, French), and jobs need “a” or “an” (I’m a nurse, she’s an engineer).',
    '“What do you do?” means “What is your job?”',
  ],
  vocabulary: [
    { term: 'I’m from…', translation: 'Je viens de…', example: 'I’m from Tunisia.', exampleTranslation: 'Je viens de Tunisie.' },
    { term: 'I live in…', translation: 'J’habite à / en…', example: 'I live in London.', exampleTranslation: 'J’habite à Londres.' },
    { term: 'Tunisian', translation: 'tunisien(ne)', example: 'I’m Tunisian.', exampleTranslation: 'Je suis tunisien(ne).' },
    { term: 'Moroccan', translation: 'marocain(e)', example: 'She’s Moroccan.', exampleTranslation: 'Elle est marocaine.' },
    { term: 'British', translation: 'britannique', example: 'He’s British.', exampleTranslation: 'Il est britannique.' },
    { term: 'American', translation: 'américain(e)', example: 'They’re American.', exampleTranslation: 'Ils sont américains.' },
    { term: 'engineer', translation: 'ingénieur(e)', example: 'I’m an engineer.', exampleTranslation: 'Je suis ingénieur.' },
    { term: 'student', translation: 'étudiant(e)', example: 'I’m a student.', exampleTranslation: 'Je suis étudiant(e).' },
    { term: 'nurse', translation: 'infirmier / infirmière', example: 'My sister is a nurse.', exampleTranslation: 'Ma sœur est infirmière.' },
    { term: 'What do you do?', translation: 'Que faites-vous dans la vie ?', example: 'What do you do? – I’m a teacher.', exampleTranslation: 'Que faites-vous ? – Je suis professeur.' },
    { term: 'Where are you from?', translation: 'D’où venez-vous ?', example: 'Where are you from? – Algeria.', exampleTranslation: 'D’où venez-vous ? – D’Algérie.' },
  ],
  grammar: [
    {
      title: 'a / an with jobs',
      steps: [
        'With one job, always use a or an: I’m a doctor. He’s an architect.',
        '“a” before a consonant SOUND: a teacher, a university (you-), a European.',
        '“an” before a vowel SOUND: an engineer, an artist, an hour (silent h).',
        'Plural: no article: They’re students.',
      ],
      table: {
        head: ['a + consonant sound', 'an + vowel sound'],
        rows: [
          ['a nurse', 'an engineer'],
          ['a developer', 'an accountant'],
          ['a university student', 'an IT manager (“eye-tee”)'],
        ],
      },
      examples: [
        { text: 'I’m an IT student and my brother is a pilot.', translation: 'Je suis étudiant en informatique et mon frère est pilote.' },
      ],
    },
    {
      title: 'Countries, nationalities and languages',
      steps: [
        'Always capital letters: Tunisia, Tunisian, Arabic; France, French.',
        'Common endings: -an / -ian (Moroccan, Italian), -ish (British, Spanish, Turkish), -ese (Japanese, Chinese), irregular (French, Greek, Dutch).',
        'Use “from” + country / city: I’m from Egypt. I’m from Cairo.',
        'Nationalities don’t change for men / women or plural: He’s Tunisian, she’s Tunisian, they’re Tunisian.',
      ],
      examples: [
        { text: 'I’m from Algeria. I’m Algerian and I speak Arabic, French and English.', translation: 'Je viens d’Algérie. Je suis algérien(ne) et je parle arabe, français et anglais.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'I am engineer.', right: 'I’m an engineer.', why: 'Jobs need a / an in English.' },
    { wrong: 'I am tunisian and I speak french.', right: 'I’m Tunisian and I speak French.', why: 'Capital letters for nationalities and languages.' },
    { wrong: 'I have 20 years.', right: 'I’m 20 (years old).', why: 'Age uses “be” in English, not “have”.' },
    { wrong: 'I live at Paris.', right: 'I live in Paris.', why: 'in + city / country.' },
  ],
  compare: [
    { a: 'What do you do? (job)', b: 'What are you doing? (now)', note: 'Different questions: job vs current action.' },
    { a: 'I’m from Spain.', b: 'I’m Spanish.', note: 'Country with “from”, nationality without.' },
  ],
  reading: {
    title: 'A profile on a job platform',
    kind: 'text',
    lines: [
      { speaker: '', text: 'Hi, I’m Nadia Bouzid. I’m 24 and I’m from Tunis.', translation: 'Bonjour, je suis Nadia Bouzid. J’ai 24 ans et je viens de Tunis.' },
      { speaker: '', text: 'I live in Lyon now. I’m a software developer.', translation: 'J’habite à Lyon maintenant. Je suis développeuse.' },
      { speaker: '', text: 'I speak Arabic, French and English, and I’m learning German.', translation: 'Je parle arabe, français et anglais, et j’apprends l’allemand.' },
      { speaker: '', text: 'I’m looking for an internship in an international company.', translation: 'Je cherche un stage dans une entreprise internationale.' },
    ],
  },
  listening: {
    title: 'At a welcome event',
    focus: 'detail',
    setting: 'Two new employees meet.',
    script: [
      { speaker: 'Tom', text: 'Hi, I’m Tom. I’m from Manchester.' },
      { speaker: 'Salma', text: 'Nice to meet you, Tom. I’m Salma. I’m from Casablanca, in Morocco.' },
      { speaker: 'Tom', text: 'What do you do, Salma?' },
      { speaker: 'Salma', text: 'I’m an accountant. And you?' },
      { speaker: 'Tom', text: 'I’m a designer.' },
    ],
    questions: [
      mc('en-a1-intro-l1', 'listening', 'Where is Salma from?', 'Casablanca', ['Manchester', 'Tunis', 'Rabat'], '“I’m from Casablanca”.'),
      mc('en-a1-intro-l2', 'listening', 'What is Salma’s job?', 'Accountant', ['Designer', 'Engineer', 'Teacher'], '“I’m an accountant”.'),
      mc('en-a1-intro-l3', 'listening', 'What is Tom’s job?', 'Designer', ['Accountant', 'Developer', 'Nurse'], '“I’m a designer”.'),
    ],
  },
  pronunciation: {
    tips: [
      'Contractions sound natural: I’m, you’re, he’s, she’s, they’re.',
      '“an engineer” is linked: “a-nen-ji-NEER”.',
      'Nationalities are stressed before the ending: Tu-NI-sian, Mo-ROC-can, A-ME-rican.',
    ],
    drills: [{ text: 'I’m an engineer. She’s a nurse. They’re students.', note: 'link the words' }],
  },
  guided: [
    {
      task: 'Say that your brother is an architect in Dubai.',
      steps: ['Subject: My brother + is.', 'Job: an (vowel sound) + architect.', 'Place: in Dubai.'],
      answer: 'My brother is an architect in Dubai.',
    },
  ],
  exercises: [
    pic('en-a1-intro-p1', 'listening', 'Listen. What is Daniel’s job?', img('👨‍🍳', 'a cook'), [img('👨‍⚕️', 'a doctor'), img('👨‍🏫', 'a teacher'), img('👨‍✈️', 'a pilot')], '“I’m a cook in a restaurant.”', { objective: 1, media: audio(['Daniel', 'Hi, I’m Daniel. I’m from Canada and I’m a cook in a restaurant.']) }),
    mc('en-a1-intro-e1', 'grammar', 'She’s ___ engineer.', 'an', ['a', '—', 'the'], 'Vowel sound → an.', { objective: 1 }),
    mc('en-a1-intro-e2', 'grammar', 'He’s ___ university teacher.', 'a', ['an', '—'], '“university” starts with a “you” sound → a.', { objective: 1 }),
    gap('en-a1-intro-e3', 'I’m ___ Egypt. I live ___ Cairo.', [['from'], ['in']], 'from + origin; in + city.', { objective: 0 }),
    spot('en-a1-intro-e4', 'My friend is moroccan and he speaks Arabic .', 3, 'Moroccan', 'Nationalities have a capital letter.', { objective: 1 }),
    match('en-a1-intro-e5', 'Match the country and the nationality.', [['Spain', 'Spanish'], ['Japan', 'Japanese'], ['Italy', 'Italian'], ['France', 'French']], 'Different endings.', { objective: 0 }),
    order('en-a1-intro-e6', 'What do you do', 'Question about jobs.', { objective: 2 }),
    fix('en-a1-intro-e7', 'I have 22 years.', ['I’m 22.', "I'm 22.", 'I am 22.', 'I’m 22 years old.', "I'm 22 years old.", 'I am 22 years old.'], 'Age with “be”.', { objective: 0 }),
    translate('en-a1-intro-e8', 'Je suis tunisienne et je suis étudiante.', ['I’m Tunisian and I’m a student.', "I'm Tunisian and I'm a student.", 'I am Tunisian and I am a student.'], 'Capital T; a + student.', { objective: 1, prompt: 'Translate into English.' }),
    writing('en-a1-intro-w1', 'Write your profile for an international job platform: name, age, origin, city, job or studies, languages.', [30, 60], ['name and age (with “be”)', 'origin with “from”', 'job with a / an', 'nationalities and languages with capital letters'], 'Hi, I’m Youssef. I’m 23 and I’m from Sousse, in Tunisia. I live in Tunis. I’m a computer science student. I speak Arabic, French and English.', { objective: 0 }),
    speaking('en-a1-intro-s1', 'Introduce yourself: name, origin, job, languages.', 'Hi, I’m Youssef. I’m from Tunisia. I’m a student. I speak Arabic, French and English.', ['use contractions: I’m', 'a / an + job']),
  ],
  summary: [
    'I’m + name / nationality; I’m from + place; I live in + place; I’m a / an + job.',
    'a + consonant sound, an + vowel sound (an hour, a university).',
    'Capital letters: countries, nationalities, languages.',
    'Age: I’m 20. Questions: Where are you from? What do you do?',
  ],
  quiz: [
    mc('en-a1-intro-q1', 'grammar', 'Which is correct?', 'I’m an architect.', ['I’m architect.', 'I’m a architect.'], 'an + vowel sound.', { objective: 1 }),
    mc('en-a1-intro-q2', 'vocabulary', '“What do you do?” asks about…', 'your job', ['your current activity', 'your hobbies'], 'Job question.', { objective: 2 }),
    short('en-a1-intro-q3', 'Answer: Where are you from? (You are from Algeria.)', ['I’m from Algeria.', "I'm from Algeria.", 'I am from Algeria.', 'From Algeria.', 'Algeria.'], 'I’m from Algeria.', { objective: 0 }),
  ],
};

const pronouns: Lesson = {
  id: 'en-a1-pronouns-be',
  language: 'en',
  level: 'A1',
  glossLanguage: 'French',
  title: 'I, you, he, she… The verb “to be” and the present simple',
  objectives: [
    'Use subject pronouns, including “it” and “they”',
    'Use “to be” in positive, negative and question forms',
    'Form the present simple with -s for he / she / it',
  ],
  minutes: 40,
  difficulty: 2,
  prerequisites: ['en-a1-introductions'],
  intro: [
    'English verbs change very little: in the present simple, only he / she / it adds -s. But English always needs a subject: you can’t drop “I” or “it” as in Spanish (“It’s raining”, never “Is raining”).',
    '“It” is used for things, animals (usually) and for weather, time and distance: It’s 5 o’clock. It’s cold.',
    '“To be” is irregular and very frequent; its contractions (I’m, you’re, isn’t) are used in speech and informal writing.',
  ],
  vocabulary: [
    { term: 'I / you / he / she / it', translation: 'je / tu, vous / il / elle / il, elle (choses)', example: 'It’s a good idea.', exampleTranslation: 'C’est une bonne idée.' },
    { term: 'we / they', translation: 'nous / ils, elles', example: 'They’re my colleagues.', exampleTranslation: 'Ce sont mes collègues.' },
    { term: 'busy', translation: 'occupé(e)', example: 'I’m busy today.', exampleTranslation: 'Je suis occupé(e) aujourd’hui.' },
    { term: 'work', translation: 'travailler', example: 'She works in a hospital.', exampleTranslation: 'Elle travaille dans un hôpital.' },
    { term: 'live', translation: 'habiter, vivre', example: 'He lives in Berlin.', exampleTranslation: 'Il habite à Berlin.' },
    { term: 'study', translation: 'étudier', example: 'She studies medicine.', exampleTranslation: 'Elle étudie la médecine.' },
    { term: 'watch', translation: 'regarder', example: 'He watches the news.', exampleTranslation: 'Il regarde les informations.' },
    { term: 'have', translation: 'avoir', example: 'She has two brothers.', exampleTranslation: 'Elle a deux frères.' },
  ],
  grammar: [
    {
      title: 'The verb “to be”',
      steps: [
        'Positive: I am (I’m), you are (you’re), he / she / it is (he’s…), we are (we’re), they are (they’re).',
        'Negative: add not: I’m not, you aren’t, she isn’t, we aren’t, they aren’t.',
        'Questions: put the verb first: Are you a student? Is she from Spain?',
        'Short answers: Yes, I am. / No, she isn’t. (Never contract a positive short answer: “Yes, I’m” is wrong.)',
      ],
      table: {
        head: ['', 'positive', 'negative', 'question'],
        rows: [
          ['I', 'I’m', 'I’m not', 'Am I…?'],
          ['you / we / they', 'you’re', 'you aren’t', 'Are you…?'],
          ['he / she / it', 'she’s', 'she isn’t', 'Is she…?'],
        ],
      },
      examples: [
        { text: 'Are you busy? – No, I’m not.', translation: 'Tu es occupé ? – Non.' },
        { text: 'It isn’t expensive.', translation: 'Ce n’est pas cher.' },
      ],
    },
    {
      title: 'Present simple: he / she / it + -s',
      steps: [
        'Use it for habits, jobs and facts: I work in a bank. Water boils at 100°C.',
        'All persons use the base verb, except he / she / it: + -s (works, lives).',
        'Spelling: -es after ch, sh, s, x, o (watches, goes); consonant + y → -ies (studies). have → has.',
        'Negatives and questions use do / does + base verb: She doesn’t work. Does he live here? (No -s on the main verb!)',
      ],
      table: {
        head: ['', 'work', 'study', 'go', 'have'],
        rows: [
          ['I / you / we / they', 'work', 'study', 'go', 'have'],
          ['he / she / it', 'works', 'studies', 'goes', 'has'],
        ],
      },
      examples: [
        { text: 'My father works in Doha and my mother teaches English.', translation: 'Mon père travaille à Doha et ma mère enseigne l’anglais.' },
        { text: 'Does she speak German? – Yes, she does.', translation: 'Elle parle allemand ? – Oui.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'He work in a hotel.', right: 'He works in a hotel.', why: 'he / she / it → -s.' },
    { wrong: 'Does she works here?', right: 'Does she work here?', why: 'After does, the verb has no -s.' },
    { wrong: 'Is raining.', right: 'It’s raining.', why: 'English always needs a subject.' },
    { wrong: 'Are you student? – Yes, I’m.', right: 'Are you a student? – Yes, I am.', why: 'a + job; no contraction in positive short answers.' },
  ],
  compare: [
    { a: 'he’s (he is)', b: 'his (son, sa)', note: 'Same sound, different words: he’s a doctor / his car.' },
    { a: 'They’re (they are)', b: 'There (là) / Their (leur)', note: 'Three words, one sound.' },
  ],
  reading: {
    title: 'My family',
    kind: 'text',
    lines: [
      { speaker: '', text: 'My name is Ines. I’m from Bizerte, but I live in Montreal.', translation: 'Je m’appelle Ines. Je viens de Bizerte, mais j’habite à Montréal.' },
      { speaker: '', text: 'My brother Ali is a nurse. He works at night and he sleeps in the day.', translation: 'Mon frère Ali est infirmier. Il travaille la nuit et dort le jour.' },
      { speaker: '', text: 'My parents aren’t in Canada. They live in Tunisia.', translation: 'Mes parents ne sont pas au Canada. Ils vivent en Tunisie.' },
      { speaker: '', text: 'We call them every Sunday. It’s our tradition!', translation: 'Nous les appelons chaque dimanche. C’est notre tradition !' },
    ],
  },
  listening: {
    title: 'A new flatmate',
    focus: 'detail',
    setting: 'Two people talk about a new flatmate.',
    script: [
      { speaker: 'Emma', text: 'Is the new flatmate nice?' },
      { speaker: 'Kofi', text: 'Yes, she is. She’s from Ghana. She studies law.' },
      { speaker: 'Emma', text: 'Does she work too?' },
      { speaker: 'Kofi', text: 'Yes, she works in a café at the weekend.' },
    ],
    questions: [
      mc('en-a1-pron-l1', 'listening', 'What does the flatmate study?', 'Law', ['Medicine', 'English', 'Business'], '“She studies law.”'),
      mc('en-a1-pron-l2', 'listening', 'When does she work?', 'At the weekend', ['Every evening', 'On Mondays', 'Never'], '“at the weekend”.'),
    ],
  },
  pronunciation: {
    tips: [
      'The -s ending has three sounds: /s/ works, /z/ lives, /ɪz/ watches.',
      'In questions, “does” is weak: “dəz she work?”',
    ],
    drills: [{ text: 'works – lives – watches – studies', note: '/s/ /z/ /ɪz/ /z/' }],
  },
  guided: [
    {
      task: 'Make a question: she / speak / Arabic?',
      steps: ['Present simple question with she → Does.', 'Does + subject + BASE verb (no -s).', 'Does she speak Arabic?'],
      answer: 'Does she speak Arabic?',
    },
  ],
  exercises: [
    gap('en-a1-pron-e1', 'We ___ (be) from Libya. ___ you from Libya too?', [['are', '’re', "'re"], ['Are']], 'we are; Are you…?', { objective: 1 }),
    gap('en-a1-pron-e2', 'She ___ (not / be) a teacher.', [['isn’t', "isn't", 'is not']], 'she isn’t.', { objective: 1 }),
    gap('en-a1-pron-e3', 'My uncle ___ (live) in Dubai.', ['lives'], 'he → -s.', { objective: 2 }),
    gap('en-a1-pron-e4', 'Mona ___ (study) engineering.', ['studies'], 'consonant + y → -ies.', { objective: 2 }),
    mc('en-a1-pron-e5', 'grammar', '___ he work on Saturdays?', 'Does', ['Do', 'Is', 'Are'], 'he → does.', { objective: 2 }),
    mc('en-a1-pron-e6', 'grammar', 'The laptop is new. ___ is very fast.', 'It', ['He', 'She', 'They'], 'Things → it.', { objective: 0 }),
    spot('en-a1-pron-e7', 'Does your sister works in Tunis ?', 3, 'work', 'After does: base verb.', { objective: 2 }),
    fix('en-a1-pron-e8', 'Is very cold today.', ['It’s very cold today.', "It's very cold today.", 'It is very cold today.'], 'Weather needs “it”.', { objective: 0 }),
    translate('en-a1-pron-e9', 'Elle a deux frères et elle travaille à Sfax.', ['She has two brothers and she works in Sfax.', 'She has got two brothers and she works in Sfax.', 'She’s got two brothers and she works in Sfax.', "She's got two brothers and she works in Sfax."], 'have → has; work → works.', { objective: 2, prompt: 'Translate into English.' }),
  ],
  summary: [
    'Pronouns: I, you, he, she, it, we, they. Always use a subject (It’s cold).',
    'be: am / is / are; isn’t / aren’t; Are you…? Yes, I am.',
    'Present simple: he / she / it + -s (-es, -ies, has).',
    'do / does in questions and negatives + base verb.',
  ],
  quiz: [
    gap('en-a1-pron-q1', 'They ___ (be) my friends.', [['are', '’re', "'re"]], 'they are.', { objective: 1 }),
    gap('en-a1-pron-q2', 'He ___ (watch) TV every evening.', ['watches'], '-ch → -es.', { objective: 2 }),
    mc('en-a1-pron-q3', 'grammar', 'Are you tired? – Yes, ___.', 'I am', ['I’m', 'I do', 'I’m are'], 'Positive short answers are not contracted.', { objective: 1 }),
  ],
};

export const EN_A1_UNITS: Record<string, Unit[]> = {
  'A1-1': [
    {
      id: 'en-a1-u-sounds',
      title: 'The sounds of English',
      lessons: [sounds],
      assessment: [
        mc('en-a1-ua1-1', 'vocabulary', 'Which word has the unvoiced th?', 'thank', ['this', 'mother', 'they'], 'thank = /θ/.'),
        mc('en-a1-ua1-2', 'vocabulary', 'Which letter is silent in “knee”?', 'k', ['n', 'e'], 'kn-.'),
        mc('en-a1-ua1-3', 'vocabulary', 'Which word has a silent h?', 'hour', ['hotel', 'house', 'happy'], 'hour, honest.'),
        mc('en-a1-ua1-4', 'vocabulary', 'Stress in “begin” (a verb):', 'be-GIN', ['BE-gin'], 'Two-syllable verbs: second syllable.'),
        mc('en-a1-ua1-5', 'vocabulary', '“sixteen” or “sixty”: which is stressed on the LAST syllable?', 'sixteen', ['sixty'], '-TEEN.'),
        match('en-a1-ua1-6', 'Match the word and its silent letter.', [['night', 'gh'], ['thumb', 'b'], ['wrong', 'w'], ['castle', 't']], 'Silent letters.'),
      ],
    },
  ],
  'A1-2': [
    {
      id: 'en-a1-u-hello',
      title: 'Hello! First conversations',
      lessons: [greetings, introductions],
      assessment: [
        mc('en-a1-ua2-1', 'vocabulary', 'You leave work at 10 p.m. You say…', 'Good night!', ['Good evening!', 'Good afternoon!'], 'Leaving late → good night.'),
        mc('en-a1-ua2-2', 'vocabulary', 'You need to pass someone on a crowded bus. You say…', 'Excuse me.', ['Sorry.', 'You’re welcome.', 'Please.'], 'Before disturbing → excuse me.'),
        gap('en-a1-ua2-3', 'I’m ___ accountant.', ['an'], 'Vowel sound → an.'),
        gap('en-a1-ua2-4', 'She’s from Japan. She’s ___.', ['Japanese'], 'Japan → Japanese (capital J).'),
        mc('en-a1-ua2-5', 'grammar', 'Which is correct?', 'Good morning, Ms Haddad.', ['Good morning, Ms Leila.', 'Good morning, Ms.'], 'Title + surname.'),
        dialogue('en-a1-ua2-6', [['Leo', 'Hi, I’m Leo.'], ['You', '…']], 1, 'Nice to meet you, Leo. I’m Rim.', ['Nice to see you again.', 'Good night.', 'You’re welcome.'], 'First meeting → nice to meet you.'),
        order('en-a1-ua2-7', 'Where are you from', 'Question word + be + subject.'),
        translate('en-a1-ua2-8', 'J’ai 19 ans et je suis étudiant.', ['I’m 19 and I’m a student.', "I'm 19 and I'm a student.", 'I am 19 and I am a student.', 'I’m 19 years old and I’m a student.', "I'm 19 years old and I'm a student."], 'be + age; a + student.', { prompt: 'Translate into English.' }),
        fix('en-a1-ua2-9', 'He is doctor in Sousse.', ['He’s a doctor in Sousse.', "He's a doctor in Sousse.", 'He is a doctor in Sousse.'], 'a + job.'),
      ],
    },
  ],
  'A1-8': [
    {
      id: 'en-a1-u-pronouns',
      title: 'I, you, they: “be” and the present simple',
      lessons: [pronouns],
      assessment: [
        gap('en-a1-ua8-1', 'I ___ (not / be) hungry.', [['’m not', "'m not", 'am not']], 'I’m not.'),
        gap('en-a1-ua8-2', '___ they at home?', ['Are'], 'Are they…?'),
        gap('en-a1-ua8-3', 'Sami ___ (go) to the gym every day.', ['goes'], '-o → -es.'),
        gap('en-a1-ua8-4', 'My sister ___ (have) a new job.', ['has'], 'have → has.'),
        mc('en-a1-ua8-5', 'grammar', 'She ___ like coffee.', 'doesn’t', ['don’t', 'isn’t', 'not'], 'she → doesn’t.'),
        mc('en-a1-ua8-6', 'grammar', 'Is your brother a pilot? – Yes, ___.', 'he is', ['he’s', 'he does', 'is he'], 'Short answer.'),
        spot('en-a1-ua8-7', 'My parents lives in Gabès .', 2, 'live', 'They → no -s.'),
        fix('en-a1-ua8-8', 'Do she speak French?', ['Does she speak French?'], 'she → does.'),
      ],
    },
  ],
};
