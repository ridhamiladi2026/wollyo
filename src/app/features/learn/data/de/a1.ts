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

/* German A1, authored lessons. Explanations are in English; examples in German. */

const sounds: Lesson = {
  id: 'de-a1-sounds',
  language: 'de',
  level: 'A1',
  title: 'The sounds of German',
  objectives: [
    'Pronounce the umlauts ä, ö, ü and the letter ß',
    'Tell the “ich” sound from the “ach” sound',
    'Read ei, ie, eu / äu, sch, sp, st and z correctly',
  ],
  minutes: 25,
  difficulty: 1,
  prerequisites: [],
  intro: [
    'German is mostly spelled the way it sounds: once you know a handful of rules, you can read almost any word aloud correctly, even if you don’t know what it means.',
    'German has 26 letters plus the three umlauts (ä, ö, ü) and ß (called “Eszett” or “scharfes S”). In this lesson you will learn the sounds that are new for English and French speakers and the letter combinations that are read differently.',
    'Stress usually falls on the first syllable of a word: VA-ter, MUT-ter, AR-bei-ten. Words with an unstressed prefix (be-, ge-, ver-, er-) are the main exception: be-SU-chen, ver-STE-hen.',
  ],
  vocabulary: [
    { term: 'Mädchen', gender: 'das', translation: 'girl', example: 'Das Mädchen heißt Lena.', exampleTranslation: 'The girl is called Lena.', pron: 'MAYT-shen: ä like the e in “bed”' },
    { term: 'schön', translation: 'beautiful, nice', example: 'Das ist schön!', exampleTranslation: 'That’s nice!', pron: 'say “ay” with rounded lips' },
    { term: 'grün', translation: 'green', example: 'Der Park ist grün.', exampleTranslation: 'The park is green.', pron: 'say “ee” with rounded lips' },
    { term: 'Straße', gender: 'die', translation: 'street', example: 'Ich wohne in der Goethestraße.', exampleTranslation: 'I live on Goethe Street.', pron: 'SHTRAH-se: ß = a sharp “s”' },
    { term: 'ich', translation: 'I', example: 'Ich bin Anna.', exampleTranslation: 'I am Anna.', pron: 'soft “ch”, like a whispered “h” in “huge”' },
    { term: 'acht', translation: 'eight', example: 'Es ist acht Uhr.', exampleTranslation: 'It is eight o’clock.', pron: 'throaty “ch”, like Scottish “loch”' },
    { term: 'Wein', gender: 'der', translation: 'wine', example: 'Der Wein ist gut.', exampleTranslation: 'The wine is good.', pron: 'VINE: ei = “eye”' },
    { term: 'Bier', gender: 'das', translation: 'beer', example: 'Ein Bier, bitte.', exampleTranslation: 'A beer, please.', pron: 'BEER: ie = long “ee”' },
    { term: 'Deutsch', translation: 'German (language)', example: 'Ich lerne Deutsch.', exampleTranslation: 'I’m learning German.', pron: 'DOYTSH: eu = “oy”' },
    { term: 'Zeit', gender: 'die', translation: 'time', example: 'Ich habe keine Zeit.', exampleTranslation: 'I have no time.', pron: 'TSITE: z = “ts”' },
    { term: 'sprechen', translation: 'to speak', example: 'Wir sprechen Deutsch.', exampleTranslation: 'We speak German.', pron: 'SHPRE-khen: sp at the start = “shp”' },
  ],
  grammar: [
    {
      title: 'Letter combinations to learn by heart',
      steps: [
        'ei is always pronounced like English “eye”: mein, klein, drei.',
        'ie is always a long “ee”: Liebe, vier, spielen. A trick: say the SECOND letter (ei → “i”, ie → “e” as in English “ee”).',
        'eu and äu both sound like “oy” in “boy”: neu, Häuser.',
        'sch sounds like English “sh”: Schule, Tisch.',
        'At the start of a word or word part, sp and st are pronounced “shp” and “sht”: Sport, Straße, verstehen.',
        'z is always “ts”: zehn, Zug. w sounds like English “v”: Wasser, wie. v usually sounds like “f”: Vater, viel.',
        'At the end of a word, b, d and g lose their voice: Kind sounds like “kint”, Tag like “tahk”.',
      ],
      table: {
        head: ['Spelling', 'Sounds like', 'Examples'],
        rows: [
          ['ei', 'eye', 'drei, mein, Wein'],
          ['ie', 'ee (long)', 'vier, Bier, sie'],
          ['eu / äu', 'oy', 'neun, Deutsch, Häuser'],
          ['sch', 'sh', 'Schule, schön'],
          ['sp- / st-', 'shp / sht', 'sprechen, Stadt'],
          ['z', 'ts', 'zehn, Zeit'],
          ['w', 'v', 'Wasser, wohnen'],
          ['v', 'f', 'Vater, vier'],
        ],
      },
      examples: [
        { text: 'Drei, vier, neun.', translation: 'Three, four, nine.' },
        { text: 'Die Schule ist in der Stadt.', translation: 'The school is in the town.' },
      ],
    },
    {
      title: 'Umlauts, ß and the two “ch” sounds',
      steps: [
        'ä is close to the “e” in “bed” (long in Käse, short in Männer).',
        'ö: say “ay” as in “day”, then round your lips as if to whistle. Keep your tongue where it is.',
        'ü: say “ee”, then round your lips. This is the same sound as French “u” in “tu”.',
        'ß is a sharp “s”. It is used after long vowels and diphthongs: Straße, heißen. After a short vowel you write ss: Wasser, essen.',
        'After a, o, u and au, ch is throaty, made at the back of the mouth: acht, Buch, auch.',
        'After i, e, ä, ö, ü, ei, eu and consonants, ch is soft, made at the front: ich, Milch, sprechen.',
      ],
      examples: [
        { text: 'Ich heiße Jürgen.', translation: 'My name is Jürgen.' },
        { text: 'Das Buch ist schön.', translation: 'The book is nice.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Reading “Wein” as “ween”', right: 'Wein = “vine”', why: 'ei is always “eye”; ie is always “ee”. Look at the second letter.' },
    { wrong: 'Pronouncing w like English w: “water” for Wasser', right: 'Wasser = “VAH-ser”', why: 'German w is the English v sound.' },
    { wrong: 'Writing “Strasse” after a long vowel… then reading it with a short “a”', right: 'Straße (long a)', why: 'ß signals a long vowel before it; ss signals a short one. (In Switzerland ß is not used at all.)' },
  ],
  compare: [
    { a: 'Bach (stream): throaty ch', b: 'Bäche (streams): soft ch', note: 'The umlaut changes the vowel, and that changes the ch sound too.' },
    { a: 'schon (already)', b: 'schön (beautiful)', note: 'The umlaut changes the meaning completely. Never drop it: if you can’t type it, write oe (schoen).' },
  ],
  reading: {
    title: 'Spelling your name on the phone',
    kind: 'dialogue',
    setting: 'Someone calls a language school to register.',
    lines: [
      { speaker: 'Sekretariat', text: 'Sprachschule Berlin, guten Tag!', translation: 'Berlin Language School, good afternoon!' },
      { speaker: 'Yasmine', text: 'Guten Tag, ich möchte mich anmelden. Mein Name ist Yasmine Ben Ali.', translation: 'Hello, I’d like to register. My name is Yasmine Ben Ali.' },
      { speaker: 'Sekretariat', text: 'Wie schreibt man das, bitte?', translation: 'How do you spell that, please?' },
      { speaker: 'Yasmine', text: 'Y – A – S – M – I – N – E. Und Ben Ali: B – E – N, A – L – I.', translation: 'Y-A-S-M-I-N-E. And Ben Ali: B-E-N, A-L-I.' },
      { speaker: 'Sekretariat', text: 'Danke. Und Ihre Straße?', translation: 'Thank you. And your street?' },
      { speaker: 'Yasmine', text: 'Müllerstraße, mit ü und ß.', translation: 'Müllerstraße, with ü and ß.' },
    ],
  },
  listening: {
    title: 'Numbers at the station',
    focus: 'detail',
    setting: 'An announcement and a short exchange at a ticket office.',
    script: [
      { speaker: 'Ansage', text: 'Der Zug nach München fährt heute von Gleis drei.' },
      { speaker: 'Kunde', text: 'Entschuldigung, von Gleis drei oder Gleis zwei?' },
      { speaker: 'Mitarbeiterin', text: 'Von Gleis drei. Der Zug fährt um acht Uhr.' },
    ],
    questions: [
      mc('de-a1-sounds-l1', 'listening', 'Which platform (Gleis) does the train leave from?', '3', ['2', '8', '9'], '“Gleis drei”: ei sounds like “eye”, so drei = “dry”.'),
      mc('de-a1-sounds-l2', 'listening', 'At what time does the train leave?', '8:00', ['3:00', '9:00', '10:00'], '“um acht Uhr”: acht has the throaty ch.'),
      mc('de-a1-sounds-l3', 'listening', 'Where is the train going?', 'Munich', ['Berlin', 'Mainz', 'Vienna'], 'München, with ü.'),
    ],
  },
  pronunciation: {
    tips: [
      'Keep vowels pure: German “o” in “so” doesn’t glide into “ow” like in English.',
      'For ü, say “ee” and push your lips forward. For ö, say “ay” and push your lips forward.',
      'Don’t be shy with the throaty ch in “acht” and “Buch”: it is a soft friction, not a “k”.',
    ],
    drills: [
      { text: 'ich – acht – Milch – Buch', note: 'soft, throaty, soft, throaty' },
      { text: 'vier – Wein – neun', note: 'ie = ee, ei = eye, eu = oy' },
      { text: 'schon – schön – Sohn – Söhne', note: 'feel your lips round for ö' },
    ],
  },
  guided: [
    {
      task: 'Read the word “Spielzeug” (toy) aloud.',
      steps: [
        'Split it into parts: Spiel + zeug.',
        'sp at the start of a word = “shp”; ie = long “ee” → “shpeel”.',
        'z = “ts”; eu = “oy”; final g loses its voice → “tsoyk”.',
        'Stress the first part: SHPEEL-tsoyk.',
      ],
      answer: 'SHPEEL-tsoyk',
    },
  ],
  exercises: [
    mc('de-a1-sounds-e1', 'vocabulary', 'Which word contains the sound “eye”?', 'mein', ['Bier', 'neu', 'Buch'], 'ei = “eye”. Bier has ie (“ee”) and neu has eu (“oy”).', { objective: 2 }),
    mc('de-a1-sounds-e2', 'vocabulary', 'In which word is ch soft (like in “ich”)?', 'Milch', ['Buch', 'acht', 'auch'], 'After l (a consonant), ch is soft. After a, o, u, au it is throaty.', { objective: 1 }),
    multi('de-a1-sounds-e3', 'vocabulary', 'Select every word pronounced with “sht” or “shp” at the start.', ['Straße', 'Sport'], ['Sonne', 'Salz'], 'sp- and st- at the start of a word sound “shp-” and “sht-”. Other s- words start with a “z”-like sound.', { objective: 2 }),
    match('de-a1-sounds-e4', 'Match the spelling with the sound.', [['ei', 'eye'], ['ie', 'ee'], ['eu', 'oy'], ['z', 'ts']], 'These four never change.', { objective: 2 }),
    gap('de-a1-sounds-e5', 'Die Stra___e ist lang.', [['ß', 'ss']], 'After a long vowel (the a in Straße is long) you write ß.', { objective: 0, prompt: 'Complete the word: ß or ss?' }),
    gap('de-a1-sounds-e6', 'Ich trinke Wa___er.', ['ss'], 'After a short vowel (the a in Wasser is short) you write ss.', { objective: 0, prompt: 'Complete the word: ß or ss?' }),
    mc('de-a1-sounds-e7', 'vocabulary', '“schon” or “schön”: which one means “beautiful”?', 'schön', ['schon'], 'The umlaut changes the meaning: schon = already, schön = beautiful.', { objective: 0 }),
    speaking('de-a1-sounds-s1', 'Say these numbers aloud: drei, vier, acht, neun, zehn.', 'drei, vier, acht, neun, zehn', ['drei: “dry”', 'vier: “feer”', 'acht: throaty ch', 'neun: “noyn”', 'zehn: starts with “ts”']),
  ],
  summary: [
    'ei = “eye”, ie = “ee”, eu / äu = “oy”, z = “ts”, w = “v”, v = “f”.',
    'sp- / st- at the start of a word = “shp” / “sht”.',
    'ch is throaty after a, o, u, au and soft everywhere else.',
    'ß after long vowels, ss after short vowels. Umlauts change meaning.',
  ],
  quiz: [
    mc('de-a1-sounds-q1', 'vocabulary', 'How is “ü” produced?', 'Say “ee” and round your lips', ['Say “oo” and smile', 'Like English “you”', 'Like “u” in “but”'], 'ü = the tongue of “ee” with the lips of “oo”.', { objective: 0 }),
    mc('de-a1-sounds-q2', 'vocabulary', 'Which word has the throaty “ach” sound?', 'Buch', ['ich', 'Milch', 'sprechen'], 'After u, ch is throaty.', { objective: 1 }),
    mc('de-a1-sounds-q3', 'vocabulary', 'How do you pronounce “Zeit”?', 'tsite', ['zeet', 'tseet', 'zite'], 'z = ts, ei = eye.', { objective: 2 }),
    mc('de-a1-sounds-q4', 'vocabulary', 'How is “Wasser” pronounced?', 'VAH-ser', ['WAH-ser', 'VAH-zer', 'WAY-ser'], 'w = v, and ss is a sharp s.', { objective: 2 }),
  ],
};

const greetings: Lesson = {
  id: 'de-a1-greetings',
  language: 'de',
  level: 'A1',
  title: 'Hallo! Greeting people formally and informally',
  objectives: [
    'Greet people and say goodbye at different times of day',
    'Choose between “du” and “Sie”',
    'Ask “How are you?” and answer politely',
  ],
  minutes: 30,
  difficulty: 1,
  prerequisites: ['de-a1-sounds'],
  intro: [
    'Germans greet each other a lot: when you enter a small shop, a waiting room or a lift, it is polite to say “Guten Tag” or “Hallo”.',
    'The most important decision in a German conversation is whether you say “du” (informal you) or “Sie” (formal you). Use “Sie” with adults you don’t know, at work with superiors and clients, and in shops and offices. Use “du” with friends, family, children, and usually with other students or young people.',
    'When in doubt, start with “Sie”. The other person may offer “du”: “Wollen wir uns duzen?” (Shall we say du?).',
  ],
  vocabulary: [
    { term: 'Guten Morgen', translation: 'Good morning', example: 'Guten Morgen, Frau Weber!', exampleTranslation: 'Good morning, Ms Weber!', definition: 'Until about 10–11 a.m.' },
    { term: 'Guten Tag', translation: 'Hello / Good day', example: 'Guten Tag, Herr Schmidt.', exampleTranslation: 'Hello, Mr Schmidt.', definition: 'Neutral and polite, during the day.' },
    { term: 'Guten Abend', translation: 'Good evening', example: 'Guten Abend, willkommen!', exampleTranslation: 'Good evening, welcome!', definition: 'From about 6 p.m.' },
    { term: 'Gute Nacht', translation: 'Good night', example: 'Gute Nacht, schlaf gut!', exampleTranslation: 'Good night, sleep well!', definition: 'Only when going to bed or leaving late at night.' },
    { term: 'Hallo', translation: 'Hi / Hello', example: 'Hallo, Tim!', exampleTranslation: 'Hi, Tim!', definition: 'Informal, but also fine with strangers in many situations.' },
    { term: 'Auf Wiedersehen', translation: 'Goodbye', example: 'Auf Wiedersehen und danke!', exampleTranslation: 'Goodbye and thank you!', definition: 'Polite goodbye. On the phone: “Auf Wiederhören”.' },
    { term: 'Tschüss', translation: 'Bye', example: 'Tschüss, bis morgen!', exampleTranslation: 'Bye, see you tomorrow!', definition: 'Informal, very common.' },
    { term: 'Bis bald', translation: 'See you soon', example: 'Bis bald, Lisa!', exampleTranslation: 'See you soon, Lisa!' },
    { term: 'Wie geht es Ihnen?', translation: 'How are you? (formal)', example: 'Guten Tag, Frau Weber. Wie geht es Ihnen?', exampleTranslation: 'Hello, Ms Weber. How are you?' },
    { term: 'Wie geht’s?', translation: 'How are you? (informal)', example: 'Hallo Tim, wie geht’s?', exampleTranslation: 'Hi Tim, how are you?' },
    { term: 'danke', translation: 'thank you', example: 'Gut, danke. Und dir?', exampleTranslation: 'Fine, thanks. And you?' },
    { term: 'bitte', translation: 'please / you’re welcome', example: 'Danke! – Bitte!', exampleTranslation: 'Thank you! – You’re welcome!' },
  ],
  grammar: [
    {
      title: '“du” or “Sie”?',
      steps: [
        '“du” is singular and informal: one friend, one family member, one child.',
        '“Sie” is formal and is ALWAYS written with a capital S. It can address one person or several people.',
        'The question “How are you?” changes with the form: Wie geht es dir? (du) – Wie geht es Ihnen? (Sie).',
        '“And you?” also changes: Und dir? (du) – Und Ihnen? (Sie).',
        'With “Sie”, use Herr / Frau + surname: Herr Klein, Frau Yilmaz. With “du”, use the first name.',
      ],
      table: {
        head: ['', 'informal (du)', 'formal (Sie)'],
        rows: [
          ['Hello', 'Hallo! / Hi!', 'Guten Tag!'],
          ['How are you?', 'Wie geht’s? / Wie geht es dir?', 'Wie geht es Ihnen?'],
          ['And you?', 'Und dir?', 'Und Ihnen?'],
          ['Goodbye', 'Tschüss! / Bis bald!', 'Auf Wiedersehen!'],
        ],
      },
      examples: [
        { text: 'Hallo Jonas, wie geht es dir? – Super, danke. Und dir?', translation: 'Hi Jonas, how are you? – Great, thanks. And you?' },
        { text: 'Guten Morgen, Herr Braun. Wie geht es Ihnen? – Danke, gut. Und Ihnen?', translation: 'Good morning, Mr Braun. How are you? – Fine, thanks. And you?' },
      ],
    },
    {
      title: 'Answering “How are you?”',
      steps: [
        'From very positive to negative: sehr gut – gut – es geht (so-so) – nicht so gut – schlecht.',
        'Germans often answer honestly. “Es geht” or “nicht so gut” are normal answers.',
        'Always return the question: “Und dir?” / “Und Ihnen?”.',
      ],
      examples: [
        { text: 'Es geht. Ich bin müde.', translation: 'So-so. I’m tired.' },
        { text: 'Sehr gut, danke!', translation: 'Very well, thanks!' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Gute Nacht! (to greet someone at 8 p.m.)', right: 'Guten Abend!', why: '“Gute Nacht” is only for going to bed or leaving late. To greet in the evening, say “Guten Abend”.' },
    { wrong: 'Wie geht es Ihnen, Tim? (to a friend)', right: 'Wie geht es dir, Tim?', why: 'With a first name and a friend, use the du form.' },
    { wrong: 'Guten Tag, Frau Anna.', right: 'Guten Tag, Frau Weber.', why: 'Herr / Frau go with the surname, not the first name.' },
  ],
  compare: [
    { a: 'bitte', b: 'danke', note: '“bitte” means please AND you’re welcome; “danke” means thank you.' },
    { a: 'Auf Wiedersehen', b: 'Auf Wiederhören', note: 'Wiedersehen = see again (in person); Wiederhören = hear again (on the phone).' },
  ],
  reading: {
    title: 'Two meetings on the same day',
    kind: 'dialogue',
    setting: 'At 9 a.m. Sara meets her new manager. At 7 p.m. she meets her friend Paul.',
    lines: [
      { speaker: 'Sara', text: 'Guten Morgen, Herr Hoffmann!', translation: 'Good morning, Mr Hoffmann!' },
      { speaker: 'Herr Hoffmann', text: 'Guten Morgen, Frau Haddad. Wie geht es Ihnen?', translation: 'Good morning, Ms Haddad. How are you?' },
      { speaker: 'Sara', text: 'Danke, sehr gut. Und Ihnen?', translation: 'Very well, thank you. And you?' },
      { speaker: 'Herr Hoffmann', text: 'Auch gut, danke.', translation: 'Fine too, thanks.' },
      { speaker: 'Paul', text: 'Hallo Sara! Wie geht’s?', translation: 'Hi Sara! How are you?' },
      { speaker: 'Sara', text: 'Es geht, ich bin müde. Und dir?', translation: 'So-so, I’m tired. And you?' },
      { speaker: 'Paul', text: 'Super! Komm, wir trinken einen Tee.', translation: 'Great! Come on, let’s have a tea.' },
    ],
  },
  listening: {
    title: 'At the bakery',
    focus: 'gist',
    setting: 'A customer enters a bakery in the evening.',
    script: [
      { speaker: 'Kundin', text: 'Guten Abend!' },
      { speaker: 'Verkäufer', text: 'Guten Abend! Was möchten Sie?' },
      { speaker: 'Kundin', text: 'Zwei Brötchen, bitte.' },
      { speaker: 'Verkäufer', text: 'Bitte schön. Danke und auf Wiedersehen!' },
      { speaker: 'Kundin', text: 'Auf Wiedersehen!' },
    ],
    questions: [
      mc('de-a1-greet-l1', 'listening', 'What time of day is it?', 'Evening', ['Morning', 'Midday', 'Night'], 'They say “Guten Abend”.'),
      mc('de-a1-greet-l2', 'listening', 'Do they use “du” or “Sie”?', 'Sie', ['du', 'Both'], '“Was möchten Sie?”: shop staff use Sie with customers.'),
      mc('de-a1-greet-l3', 'listening', 'How do they say goodbye?', 'Auf Wiedersehen', ['Tschüss', 'Gute Nacht', 'Bis bald'], 'The formal goodbye, in a shop.'),
    ],
  },
  pronunciation: {
    tips: [
      '“Guten” is often said quickly as “GOO-tn”.',
      '“Tschüss” has a short ü and a sharp ss: say “chüss”, not “choose”.',
      '“Ihnen” has a long i: “EE-nen”.',
    ],
    drills: [
      { text: 'Guten Morgen! – Guten Tag! – Guten Abend!', note: 'stress the second word' },
      { text: 'Wie geht es Ihnen? – Danke, gut. Und Ihnen?', note: 'falling tone at the end of the answer' },
    ],
  },
  guided: [
    {
      task: 'You meet your neighbour, Mrs Klein (about 60), at 8 a.m. Greet her and ask how she is.',
      steps: [
        'Time of day: 8 a.m. → Guten Morgen.',
        'She is an older neighbour you don’t know well → Sie, with Frau + surname.',
        'Formal question → Wie geht es Ihnen?',
      ],
      answer: 'Guten Morgen, Frau Klein! Wie geht es Ihnen?',
    },
  ],
  exercises: [
    mc('de-a1-greet-e1', 'vocabulary', 'It is 7 p.m. You enter a restaurant. What do you say?', 'Guten Abend!', ['Gute Nacht!', 'Guten Morgen!', 'Tschüss!'], 'From about 6 p.m., greet with “Guten Abend”.', { objective: 0 }),
    mc('de-a1-greet-e2', 'grammar', 'You talk to a professor you have just met. Which question is right?', 'Wie geht es Ihnen?', ['Wie geht es dir?', 'Wie geht’s, du?'], 'A professor you don’t know → formal Sie → Ihnen.', { objective: 1, ref: 'du or Sie?' }),
    match('de-a1-greet-e3', 'Match the German with the English.', [['Tschüss', 'Bye'], ['Bis bald', 'See you soon'], ['Danke', 'Thank you'], ['Es geht', 'So-so']], 'Review the vocabulary list if needed.', { objective: 0 }),
    dialogue('de-a1-greet-e4', [['Lena', 'Hallo Max, wie geht’s?'], ['Max', '…']], 1, 'Gut, danke! Und dir?', ['Gut, danke! Und Ihnen?', 'Auf Wiedersehen!', 'Gute Nacht!'], 'Lena uses du, so Max answers with “Und dir?”.', { objective: 2 }),
    gap('de-a1-greet-e5', 'Danke, gut. Und ___?', [['Ihnen']], 'The question was formal (Wie geht es Ihnen?), so the reply is “Und Ihnen?”.', { objective: 2, context: 'Herr Braun: Wie geht es Ihnen?' }),
    fix('de-a1-greet-e6', 'Guten Tag, Frau Maria!', ['Guten Tag, Frau Schneider!', 'Guten Tag, Maria!', 'Hallo, Maria!', 'Hallo Maria!'], '“Frau” goes with the surname. With a first name, drop “Frau” (and you would usually use du).', { objective: 1 }),
    translate('de-a1-greet-e7', 'Good morning! How are you? (to a friend)', ['Guten Morgen! Wie geht es dir?', 'Guten Morgen! Wie geht’s?', "Guten Morgen! Wie geht's?", 'Morgen! Wie geht’s?', 'Guten Morgen, wie geht es dir?', 'Guten Morgen, wie geht’s?'], 'To a friend: du form → Wie geht es dir? / Wie geht’s?', { objective: 1 }),
    speaking('de-a1-greet-s1', 'Greet your teacher at 10 a.m., ask how they are, and answer their question back.', 'Guten Morgen, Frau Weber! Wie geht es Ihnen? … Danke, mir geht es gut.', ['Use Sie with a teacher', 'Return the question with “Und Ihnen?”']),
  ],
  summary: [
    'Guten Morgen / Tag / Abend to greet; Gute Nacht only before bed.',
    'Auf Wiedersehen (formal) / Tschüss (informal); Auf Wiederhören on the phone.',
    'du with friends and family; Sie (capital S) with adults you don’t know and at work.',
    'Wie geht es dir? / Wie geht es Ihnen? → Gut, danke. Und dir? / Und Ihnen?',
  ],
  quiz: [
    mc('de-a1-greet-q1', 'vocabulary', 'Which greeting is NOT used to say hello?', 'Gute Nacht', ['Guten Tag', 'Hallo', 'Guten Abend'], 'Gute Nacht is a goodbye before sleeping.', { objective: 0 }),
    mc('de-a1-greet-q2', 'grammar', 'You ask a shop assistant how they are. You say…', 'Wie geht es Ihnen?', ['Wie geht es dir?', 'Wie geht’s, Kumpel?'], 'Shop staff → Sie.', { objective: 1 }),
    gap('de-a1-greet-q3', 'Hallo Tom! Wie geht es ___?', ['dir'], 'Informal → dir.', { objective: 1 }),
    mc('de-a1-greet-q4', 'vocabulary', 'Your friend asks “Wie geht’s?” and you feel so-so. You say…', 'Es geht.', ['Gute Nacht.', 'Bitte.', 'Auf Wiedersehen.'], '“Es geht” = so-so.', { objective: 2 }),
  ],
};

const introductions: Lesson = {
  id: 'de-a1-introductions',
  language: 'de',
  level: 'A1',
  title: 'Ich heiße… Introducing yourself',
  objectives: [
    'Say your name, where you are from and where you live',
    'Say which languages you speak',
    'Ask other people the same questions (du and Sie)',
  ],
  minutes: 35,
  difficulty: 1,
  prerequisites: ['de-a1-greetings'],
  intro: [
    'In this lesson you will introduce yourself with four key verbs: heißen (to be called), kommen (to come), wohnen (to live) and sprechen (to speak).',
    'German verbs change their ending with the person: ich heiße, du heißt, Sie heißen. At A1 you need these three forms first. The full table comes in the next unit.',
    'Remember: in a German statement, the verb is always the SECOND element. Ich komme aus Tunesien. → Aus Tunesien komme ich. Both are correct, the verb stays in position 2.',
  ],
  vocabulary: [
    { term: 'heißen', translation: 'to be called', example: 'Ich heiße Amira.', exampleTranslation: 'My name is Amira.' },
    { term: 'kommen aus', translation: 'to come from', example: 'Ich komme aus Marokko.', exampleTranslation: 'I come from Morocco.' },
    { term: 'wohnen in', translation: 'to live in', example: 'Ich wohne in Köln.', exampleTranslation: 'I live in Cologne.' },
    { term: 'sprechen', translation: 'to speak', example: 'Ich spreche Arabisch und Französisch.', exampleTranslation: 'I speak Arabic and French.' },
    { term: 'Deutschland', translation: 'Germany', example: 'Ich wohne in Deutschland.', exampleTranslation: 'I live in Germany.' },
    { term: 'Österreich', translation: 'Austria', example: 'Anna kommt aus Österreich.', exampleTranslation: 'Anna comes from Austria.' },
    { term: 'die Schweiz', translation: 'Switzerland', example: 'Ich komme aus der Schweiz.', exampleTranslation: 'I come from Switzerland.' },
    { term: 'die Türkei', translation: 'Turkey', example: 'Er kommt aus der Türkei.', exampleTranslation: 'He comes from Turkey.' },
    { term: 'Englisch', translation: 'English (language)', example: 'Sprechen Sie Englisch?', exampleTranslation: 'Do you speak English?' },
    { term: 'ein bisschen', translation: 'a little', example: 'Ich spreche ein bisschen Deutsch.', exampleTranslation: 'I speak a little German.' },
    { term: 'Woher?', translation: 'Where from?', example: 'Woher kommst du?', exampleTranslation: 'Where are you from?' },
    { term: 'Wo?', translation: 'Where?', example: 'Wo wohnen Sie?', exampleTranslation: 'Where do you live?' },
  ],
  grammar: [
    {
      title: 'Verb endings for ich, du and Sie',
      steps: [
        'Take the infinitive and remove -en: kommen → komm-, wohnen → wohn-.',
        'ich adds -e: ich komme, ich wohne.',
        'du adds -st: du kommst, du wohnst. If the stem ends in s, ß or z, add only -t: du heißt.',
        'Sie keeps the infinitive: Sie kommen, Sie wohnen, Sie heißen.',
        '“sprechen” changes its vowel with du: ich spreche, du sprichst, Sie sprechen.',
      ],
      table: {
        head: ['', 'heißen', 'kommen', 'wohnen', 'sprechen'],
        rows: [
          ['ich', 'heiße', 'komme', 'wohne', 'spreche'],
          ['du', 'heißt', 'kommst', 'wohnst', 'sprichst'],
          ['Sie', 'heißen', 'kommen', 'wohnen', 'sprechen'],
        ],
      },
      examples: [
        { text: 'Wie heißt du? – Ich heiße Karim.', translation: 'What’s your name? – I’m Karim.' },
        { text: 'Woher kommen Sie? – Ich komme aus Algerien.', translation: 'Where are you from? – I’m from Algeria.' },
      ],
    },
    {
      title: 'Questions with W-words, and “aus der” for some countries',
      steps: [
        'W-questions: W-word first, verb second, then the subject: Wie heißt du? Woher kommen Sie? Wo wohnst du? Welche Sprachen sprichst du?',
        'Woher = where from (answer: aus …). Wo = where (answer: in …).',
        'Most countries have no article: aus Deutschland, in Tunesien.',
        'A few countries have an article and need “der” after aus / in: aus der Schweiz, aus der Türkei, in den USA.',
      ],
      examples: [
        { text: 'Wo wohnst du? – In Hamburg.', translation: 'Where do you live? – In Hamburg.' },
        { text: 'Woher kommt Leyla? – Aus der Türkei.', translation: 'Where is Leyla from? – From Turkey.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Ich bin aus Tunesien kommen.', right: 'Ich komme aus Tunesien.', why: 'Use only one conjugated verb, and in position 2.' },
    { wrong: 'Ich heiße ist Sami. / Mein Name heiße Sami.', right: 'Ich heiße Sami. / Mein Name ist Sami.', why: 'Either “ich heiße …” or “mein Name ist …”, not a mix.' },
    { wrong: 'Wo kommst du?', right: 'Woher kommst du?', why: 'With “kommen aus”, ask “woher” (where from).' },
    { wrong: 'Du heißst Lisa.', right: 'Du heißt Lisa.', why: 'The stem ends in ß, so du only adds -t.' },
  ],
  compare: [
    { a: 'Wo wohnst du?', b: 'Woher kommst du?', note: 'Wo = where (place). Woher = from where (origin).' },
    { a: 'Ich spreche Deutsch.', b: 'Ich bin Deutsche(r).', note: 'Language names are capitalised and have no article; nationality nouns change for women and men.' },
  ],
  reading: {
    title: 'First day at the language course',
    kind: 'dialogue',
    setting: 'Students introduce themselves to the teacher and to each other.',
    lines: [
      { speaker: 'Lehrerin', text: 'Guten Tag! Ich heiße Petra Schulz. Und wie heißen Sie?', translation: 'Hello! My name is Petra Schulz. And what is your name?' },
      { speaker: 'Omar', text: 'Ich heiße Omar Saidi. Ich komme aus Tunesien.', translation: 'My name is Omar Saidi. I come from Tunisia.' },
      { speaker: 'Lehrerin', text: 'Und wo wohnen Sie?', translation: 'And where do you live?' },
      { speaker: 'Omar', text: 'Jetzt wohne ich in Leipzig.', translation: 'Now I live in Leipzig.' },
      { speaker: 'Julia', text: 'Hallo Omar, ich bin Julia. Ich komme aus der Schweiz. Welche Sprachen sprichst du?', translation: 'Hi Omar, I’m Julia. I’m from Switzerland. Which languages do you speak?' },
      { speaker: 'Omar', text: 'Arabisch, Französisch, Englisch und ein bisschen Deutsch. Und du?', translation: 'Arabic, French, English and a little German. And you?' },
      { speaker: 'Julia', text: 'Deutsch und Italienisch.', translation: 'German and Italian.' },
    ],
  },
  listening: {
    title: 'A voice message from a new flatmate',
    focus: 'detail',
    setting: 'Your new flatmate leaves you a voice message.',
    script: [
      { speaker: 'Lukas', text: 'Hallo, hier ist Lukas, dein neuer Mitbewohner. Ich komme aus Österreich, aus Graz. Ich spreche Deutsch, Englisch und ein bisschen Spanisch. Bis Samstag!' },
    ],
    questions: [
      mc('de-a1-intro-l1', 'listening', 'Where does Lukas come from?', 'Austria', ['Germany', 'Switzerland', 'Spain'], '“Ich komme aus Österreich, aus Graz.”'),
      multi('de-a1-intro-l2', 'listening', 'Which languages does he speak? (Select all.)', ['German', 'English', 'Spanish (a little)'], ['French'], 'Deutsch, Englisch und ein bisschen Spanisch.'),
      mc('de-a1-intro-l3', 'listening', 'When will you meet him?', 'On Saturday', ['On Sunday', 'Today', 'Tomorrow'], '“Bis Samstag!”'),
    ],
  },
  pronunciation: {
    tips: [
      'In questions with a W-word, the voice goes DOWN at the end: Wie heißt du? ↘',
      'In yes/no questions, the voice goes UP: Sprechen Sie Englisch? ↗',
      '“sprichst” has many consonants: say it slowly first, “shprikhst”.',
    ],
    drills: [
      { text: 'Wie heißt du? Woher kommst du? Wo wohnst du?', note: 'falling intonation' },
      { text: 'Sprechen Sie Deutsch? Kommst du aus Berlin?', note: 'rising intonation' },
    ],
  },
  guided: [
    {
      task: 'Ask a new colleague (formal) which languages they speak.',
      steps: [
        'Question word: welche Sprachen (which languages).',
        'Verb in position 2, Sie form: sprechen.',
        'Subject after the verb: Sie.',
      ],
      answer: 'Welche Sprachen sprechen Sie?',
    },
  ],
  exercises: [
    gap('de-a1-intro-e1', 'Ich ___ Amina. Ich ___ aus Algerien.', [['heiße'], ['komme']], 'ich → -e: heiße, komme.', { objective: 0, ref: 'Verb endings' }),
    gap('de-a1-intro-e2', 'Woher ___ du?', ['kommst'], 'du → -st: kommst.', { objective: 2, ref: 'Verb endings' }),
    gap('de-a1-intro-e3', 'Welche Sprachen ___ du?', ['sprichst'], 'sprechen changes e → i with du: du sprichst.', { objective: 1, ref: 'Verb endings' }),
    pic('de-a1-intro-p1', 'listening', 'Listen. Which country does Elif come from?', img('🇹🇷', 'Turkey'), [img('🇩🇪', 'Germany'), img('🇦🇹', 'Austria'), img('🇨🇭', 'Switzerland')], '“Ich komme aus der Türkei.”', { objective: 0, media: audio(['Elif', 'Hallo, ich heiße Elif. Ich komme aus der Türkei und wohne in Berlin.']) }),
    mc('de-a1-intro-e4', 'grammar', 'Choose the right question: “___ wohnen Sie?” – “In Bonn.”', 'Wo', ['Woher', 'Wie', 'Wer'], 'The answer is a place (in Bonn) → Wo.', { objective: 2 }),
    mc('de-a1-intro-e5', 'grammar', 'Ich komme aus ___ Schweiz.', 'der', ['die', '—', 'den'], 'Some countries take an article: aus der Schweiz.', { objective: 0 }),
    order('de-a1-intro-e6', 'Ich wohne jetzt in München', 'Verb in position 2.', { objective: 0, alternatives: ['Jetzt wohne ich in München', 'In München wohne ich jetzt'] }),
    spot('de-a1-intro-e7', 'Du heißst Mia , oder ?', 1, 'heißt', 'Stem ends in ß: du heißt (no extra s).', { objective: 2 }),
    translate('de-a1-intro-e8', 'I speak Arabic and a little German.', ['Ich spreche Arabisch und ein bisschen Deutsch.', 'Ich spreche Arabisch und ein wenig Deutsch.'], 'Languages are capitalised: Arabisch, Deutsch.', { objective: 1 }),
    writing('de-a1-intro-w1', 'Write a short introduction for a language-exchange website: your name, origin, where you live and your languages.', [25, 50], ['I give my name', 'I say where I come from', 'I say where I live', 'I list my languages', 'Each verb is in position 2'], 'Hallo! Ich heiße Nour. Ich komme aus Tunesien und wohne in Sfax. Ich spreche Arabisch, Französisch und Englisch. Jetzt lerne ich Deutsch. Ich spreche ein bisschen Deutsch.', { objective: 0 }),
    speaking('de-a1-intro-s1', 'Introduce yourself in four sentences: name, country, city, languages.', 'Ich heiße Nour. Ich komme aus Tunesien. Ich wohne in Sfax. Ich spreche Arabisch, Französisch und ein bisschen Deutsch.', ['Verb second', 'Capitalise language names when writing']),
  ],
  summary: [
    'Ich heiße … / Ich komme aus … / Ich wohne in … / Ich spreche …',
    'Endings: ich -e, du -st (heißt), Sie -en. sprechen → du sprichst.',
    'Woher? → aus …; Wo? → in …; aus der Schweiz / Türkei.',
    'The conjugated verb is always in position 2 in statements and W-questions.',
  ],
  quiz: [
    gap('de-a1-intro-q1', 'Wie ___ Sie?', ['heißen'], 'Sie → infinitive form.', { objective: 2 }),
    mc('de-a1-intro-q2', 'grammar', '“Ich komme ___ Italien.”', 'aus', ['in', 'von der', 'nach'], 'kommen aus.', { objective: 0 }),
    mc('de-a1-intro-q3', 'grammar', 'du + sprechen = ?', 'sprichst', ['sprechst', 'spricht', 'sprechen'], 'Vowel change e → i.', { objective: 1 }),
    short('de-a1-intro-q4', 'Answer in German: Wo wohnst du? (You live in Berlin.)', ['Ich wohne in Berlin.', 'In Berlin.'], 'Ich wohne in Berlin.', { objective: 0 }),
  ],
};

const pronouns: Lesson = {
  id: 'de-a1-pronouns-sein',
  language: 'de',
  level: 'A1',
  title: 'Ich, du, er, sie… Personal pronouns and “sein”',
  objectives: [
    'Use all nine personal pronouns: ich, du, er, sie, es, wir, ihr, sie, Sie',
    'Conjugate the irregular verb “sein” (to be)',
    'Conjugate regular verbs in the present tense',
  ],
  minutes: 40,
  difficulty: 2,
  prerequisites: ['de-a1-introductions'],
  intro: [
    'German has three words that look like “sie”: sie (she), sie (they) and Sie (formal you). The verb ending and the capital letter tell you which one is meant.',
    'For things, German uses er, sie or es according to the GRAMMATICAL gender of the noun, not the real sex: der Tisch → er, die Lampe → sie, das Buch → es.',
    '“sein” (to be) is irregular, like “to be” in English and “être” in French: learn its forms by heart. Most other verbs follow one regular pattern.',
  ],
  vocabulary: [
    { term: 'ich', translation: 'I', example: 'Ich bin Studentin.', exampleTranslation: 'I am a student (f).' },
    { term: 'du', translation: 'you (informal, one person)', example: 'Du bist nett.', exampleTranslation: 'You are nice.' },
    { term: 'er / sie / es', translation: 'he / she / it', example: 'Er ist Arzt. Sie ist Ingenieurin.', exampleTranslation: 'He is a doctor. She is an engineer.' },
    { term: 'wir', translation: 'we', example: 'Wir sind Freunde.', exampleTranslation: 'We are friends.' },
    { term: 'ihr', translation: 'you (informal, several people)', example: 'Ihr seid pünktlich.', exampleTranslation: 'You (all) are on time.' },
    { term: 'sie', translation: 'they', example: 'Sie sind aus Spanien.', exampleTranslation: 'They are from Spain.' },
    { term: 'Sie', translation: 'you (formal, one or more)', example: 'Sind Sie Frau Lang?', exampleTranslation: 'Are you Ms Lang?' },
    { term: 'müde', translation: 'tired', example: 'Wir sind müde.', exampleTranslation: 'We are tired.' },
    { term: 'lernen', translation: 'to learn', example: 'Ihr lernt Deutsch.', exampleTranslation: 'You (all) learn German.' },
    { term: 'arbeiten', translation: 'to work', example: 'Er arbeitet in Berlin.', exampleTranslation: 'He works in Berlin.' },
  ],
  grammar: [
    {
      title: 'The verb “sein” (to be)',
      steps: [
        '“sein” is irregular: every form must be memorised.',
        'It links a subject to a name, job, nationality or adjective: Ich bin Lehrer. Sie ist müde.',
        'Jobs follow “sein” WITHOUT an article: Ich bin Ingenieur (not “ein Ingenieur”).',
      ],
      table: {
        head: ['Person', 'sein', 'English'],
        rows: [
          ['ich', 'bin', 'I am'],
          ['du', 'bist', 'you are'],
          ['er / sie / es', 'ist', 'he / she / it is'],
          ['wir', 'sind', 'we are'],
          ['ihr', 'seid', 'you (all) are'],
          ['sie / Sie', 'sind', 'they are / you are (formal)'],
        ],
      },
      examples: [
        { text: 'Bist du Student? – Nein, ich bin Lehrer.', translation: 'Are you a student? – No, I’m a teacher.' },
        { text: 'Das Buch ist neu. Es ist interessant.', translation: 'The book is new. It is interesting.' },
      ],
    },
    {
      title: 'Regular verbs in the present tense',
      steps: [
        'Stem = infinitive minus -en: lernen → lern-.',
        'Endings: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en.',
        'If the stem ends in -t or -d, add an e before -st and -t to make it pronounceable: du arbeitest, er arbeitet, ihr arbeitet.',
        'wir and sie/Sie always look like the infinitive.',
      ],
      table: {
        head: ['Person', 'lernen', 'wohnen', 'arbeiten'],
        rows: [
          ['ich', 'lerne', 'wohne', 'arbeite'],
          ['du', 'lernst', 'wohnst', 'arbeitest'],
          ['er / sie / es', 'lernt', 'wohnt', 'arbeitet'],
          ['wir', 'lernen', 'wohnen', 'arbeiten'],
          ['ihr', 'lernt', 'wohnt', 'arbeitet'],
          ['sie / Sie', 'lernen', 'wohnen', 'arbeiten'],
        ],
      },
      examples: [
        { text: 'Wir lernen zusammen.', translation: 'We study together.' },
        { text: 'Arbeitest du heute?', translation: 'Are you working today?' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Ich bin ein Lehrer.', right: 'Ich bin Lehrer.', why: 'No article before a job after “sein”.' },
    { wrong: 'Der Tisch ist groß. Es ist neu.', right: 'Der Tisch ist groß. Er ist neu.', why: 'der Tisch is masculine → er, even for a thing.' },
    { wrong: 'Ihr sind müde.', right: 'Ihr seid müde.', why: 'ihr → seid. Don’t confuse with “sind” (wir, sie, Sie).' },
    { wrong: 'Er arbeit in Wien.', right: 'Er arbeitet in Wien.', why: 'Stem ends in -t → add -et.' },
  ],
  compare: [
    { a: 'sie ist (she is)', b: 'sie sind (they are) / Sie sind (you are)', note: 'Look at the verb: “ist” = she; “sind” = they or formal you. Capital S = formal you.' },
    { a: 'du (one friend)', b: 'ihr (several friends)', note: 'Both are informal; “ihr” is the plural of “du”.' },
  ],
  reading: {
    title: 'A message from a language course',
    kind: 'text',
    lines: [
      { speaker: '', text: 'Hallo Mama! Mein Kurs ist super. Wir sind zwölf Studenten.', translation: 'Hi Mum! My course is great. We are twelve students.' },
      { speaker: '', text: 'Meine Lehrerin heißt Frau Becker. Sie ist sehr nett.', translation: 'My teacher is called Ms Becker. She is very nice.' },
      { speaker: '', text: 'Kenji und Ana sind meine Freunde. Sie kommen aus Japan und Brasilien.', translation: 'Kenji and Ana are my friends. They come from Japan and Brazil.' },
      { speaker: '', text: 'Kenji arbeitet in einem Café. Ana und ich lernen jeden Abend zusammen.', translation: 'Kenji works in a café. Ana and I study together every evening.' },
      { speaker: '', text: 'Und ihr? Seid ihr gesund? Liebe Grüße, Sami', translation: 'And you? Are you (all) well? Love, Sami' },
    ],
  },
  listening: {
    title: 'Who is who?',
    focus: 'detail',
    setting: 'Two students look at a class photo.',
    script: [
      { speaker: 'Mia', text: 'Wer ist das?' },
      { speaker: 'Ben', text: 'Das ist Herr Yilmaz. Er ist unser Lehrer.' },
      { speaker: 'Mia', text: 'Und die zwei Frauen?' },
      { speaker: 'Ben', text: 'Sie sind Schwestern. Sie kommen aus Polen und arbeiten in Hamburg.' },
    ],
    questions: [
      mc('de-a1-pron-l1', 'listening', 'Who is Mr Yilmaz?', 'The teacher', ['A student', 'Ben’s brother', 'A doctor'], '“Er ist unser Lehrer.”'),
      mc('de-a1-pron-l2', 'listening', 'In “Sie sind Schwestern”, what does “Sie” mean?', 'they', ['you (formal)', 'she'], 'It refers to the two women: they. (At the start of a sentence, sie is capitalised anyway, so look at the context and the verb.)'),
      mc('de-a1-pron-l3', 'listening', 'Where do the sisters work?', 'In Hamburg', ['In Poland', 'In Berlin', 'At school'], '“arbeiten in Hamburg”.'),
    ],
  },
  pronunciation: {
    tips: [
      '“seid” (you are) and “seit” (since) sound the same: “zite”.',
      '“ihr” sounds like English “ear”.',
    ],
    drills: [
      { text: 'ich bin, du bist, er ist, wir sind, ihr seid, sie sind', note: 'say the whole table rhythmically' },
    ],
  },
  guided: [
    {
      task: 'Complete: “Lisa und ich ___ Kollegen.”',
      steps: [
        'Lisa und ich = we.',
        'wir → sind.',
        'Job/role after sein: no article.',
      ],
      answer: 'Lisa und ich sind Kollegen.',
    },
  ],
  exercises: [
    match('de-a1-pron-e1', 'Match the pronoun with the form of “sein”.', [['ich', 'bin'], ['du', 'bist'], ['er', 'ist'], ['ihr', 'seid']], 'Learn the table by heart.', { objective: 1 }),
    gap('de-a1-pron-e2', 'Wir ___ aus Tunesien. ___ ihr auch aus Tunesien?', [['sind'], ['Seid']], 'wir sind, ihr seid.', { objective: 1, ref: 'sein' }),
    mc('de-a1-pron-e3', 'grammar', 'Das ist die Lampe. ___ ist modern.', 'Sie', ['Er', 'Es'], 'die Lampe is feminine → sie.', { objective: 0 }),
    mc('de-a1-pron-e4', 'grammar', 'Das ist der Computer. ___ ist alt.', 'Er', ['Sie', 'Es'], 'der Computer → er.', { objective: 0 }),
    gap('de-a1-pron-e5', 'Er ___ (arbeiten) in Stuttgart.', ['arbeitet'], 'Stem ends in -t: er arbeitet.', { objective: 2, ref: 'Regular verbs' }),
    gap('de-a1-pron-e6', 'Ihr ___ (lernen) schnell!', ['lernt'], 'ihr → -t.', { objective: 2, ref: 'Regular verbs' }),
    spot('de-a1-pron-e7', 'Ich bin ein Ingenieur .', 2, '(delete “ein”)', 'No article before a job after sein: Ich bin Ingenieur.', { objective: 1 }),
    fix('de-a1-pron-e8', 'Ihr sind sehr nett.', ['Ihr seid sehr nett.'], 'ihr → seid.', { objective: 1 }),
    translate('de-a1-pron-e9', 'They are tired. Are you tired too? (formal)', ['Sie sind müde. Sind Sie auch müde?'], 'Both use “sind”: sie (they) and Sie (formal you).', { objective: 0 }),
  ],
  summary: [
    'Pronouns: ich, du, er, sie, es, wir, ihr, sie (they), Sie (formal you).',
    'sein: bin, bist, ist, sind, seid, sind.',
    'Regular endings: -e, -st, -t, -en, -t, -en (+ e after -t/-d stems).',
    'Things take er / sie / es according to der / die / das.',
  ],
  quiz: [
    mc('de-a1-pron-q1', 'grammar', 'Which pronoun replaces “das Kind”?', 'es', ['er', 'sie'], 'das → es.', { objective: 0 }),
    gap('de-a1-pron-q2', 'Du ___ sehr nett.', ['bist'], 'du bist.', { objective: 1 }),
    gap('de-a1-pron-q3', 'Sie (she) ___ (wohnen) in Wien.', ['wohnt'], 'er/sie/es → -t.', { objective: 2 }),
    mc('de-a1-pron-q4', 'grammar', '“Sind Sie Herr Lang?” – here “Sie” means…', 'you (formal)', ['they', 'she'], 'Capital S in mid-sentence + addressing someone → formal you.', { objective: 0 }),
  ],
};

export const DE_A1_UNITS: Record<string, Unit[]> = {
  'A1-1': [
    {
      id: 'de-a1-u-sounds',
      title: 'Die Laute des Deutschen',
      lessons: [sounds],
      assessment: [
        mc('de-a1-ua1-1', 'vocabulary', 'Which word has the sound “oy”?', 'heute', ['heiß', 'hier', 'Hose'], 'eu = oy.'),
        mc('de-a1-ua1-2', 'vocabulary', 'How do you pronounce the “w” in “wohnen”?', 'like English v', ['like English w', 'like English f', 'silent'], 'German w = English v.'),
        mc('de-a1-ua1-3', 'vocabulary', 'Which word has the soft “ich” sound?', 'Bücher', ['Buch', 'Nacht', 'Bauch'], 'After ü, ch is soft.'),
        gap('de-a1-ua1-4', 'Ich e___e gern Pizza.', ['ss'], 'Short vowel → ss (essen).', { prompt: 'ß or ss?' }),
        gap('de-a1-ua1-5', 'Wie hei___t du?', ['ß'], 'Long diphthong ei → ß (heißen).', { prompt: 'ß or ss?' }),
        mc('de-a1-ua1-6', 'vocabulary', 'How is “Spiel” pronounced at the start?', 'shp-', ['sp-', 'sh-', 'sw-'], 'sp- at the start of a word = shp-.'),
        match('de-a1-ua1-7', 'Match the word with how it sounds.', [['vier', 'feer'], ['Wein', 'vine'], ['neun', 'noyn'], ['zehn', 'tsayn']], 'v = f, w = v, eu = oy, z = ts.'),
        mc('de-a1-ua1-8', 'vocabulary', 'Which word means “beautiful”?', 'schön', ['schon', 'Schuh', 'Schein'], 'schön = beautiful; schon = already.'),
      ],
    },
  ],
  'A1-2': [
    {
      id: 'de-a1-u-hello',
      title: 'Hallo! Erste Gespräche',
      lessons: [greetings, introductions],
      assessment: [
        mc('de-a1-ua2-1', 'vocabulary', 'You leave a shop. You say…', 'Auf Wiedersehen!', ['Gute Nacht!', 'Guten Abend!', 'Bitte!'], 'Polite goodbye.'),
        mc('de-a1-ua2-2', 'grammar', 'To your little brother: “Wie geht es ___?”', 'dir', ['Ihnen', 'Sie', 'du'], 'Informal → dir.'),
        gap('de-a1-ua2-3', 'Guten Tag, Frau Berger. Wie geht es ___?', ['Ihnen'], 'Formal → Ihnen.'),
        gap('de-a1-ua2-4', 'Woher ___ (kommen) Sie?', ['kommen'], 'Sie → kommen.'),
        gap('de-a1-ua2-5', 'Du ___ (sprechen) gut Deutsch!', ['sprichst'], 'e → i: du sprichst.'),
        mc('de-a1-ua2-6', 'grammar', '“___ wohnst du?” – “In Dresden.”', 'Wo', ['Woher', 'Wie', 'Was'], 'Place → wo.'),
        order('de-a1-ua2-7', 'Ich komme aus der Türkei', 'aus der Türkei: this country has an article.'),
        dialogue('de-a1-ua2-8', [['Herr Kaya', 'Guten Abend! Wie geht es Ihnen?'], ['Sie', '…']], 1, 'Danke, gut. Und Ihnen?', ['Gut, und dir?', 'Tschüss!', 'Gute Nacht!'], 'Reply in the same (formal) register.'),
        translate('de-a1-ua2-9', 'My name is Lina. I live in Munich.', ['Ich heiße Lina. Ich wohne in München.', 'Mein Name ist Lina. Ich wohne in München.'], 'heißen / wohnen in.'),
        fix('de-a1-ua2-10', 'Wo kommst du?', ['Woher kommst du?'], 'Origin → woher.'),
      ],
    },
  ],
  'A1-8': [
    {
      id: 'de-a1-u-pronouns',
      title: 'Ich, du, Sie: Pronomen und Verben',
      lessons: [pronouns],
      assessment: [
        gap('de-a1-ua8-1', 'Wir ___ Studenten.', ['sind'], 'wir sind.'),
        gap('de-a1-ua8-2', '___ ihr aus Berlin?', ['Seid'], 'ihr seid.'),
        gap('de-a1-ua8-3', 'Sie (she) ___ (arbeiten) viel.', ['arbeitet'], '-t stem: arbeitet.'),
        mc('de-a1-ua8-4', 'grammar', 'der Stuhl → ___', 'er', ['sie', 'es'], 'masculine → er.'),
        mc('de-a1-ua8-5', 'grammar', 'das Haus → ___', 'es', ['er', 'sie'], 'neuter → es.'),
        mc('de-a1-ua8-6', 'grammar', 'Which sentence is correct?', 'Er ist Arzt.', ['Er ist ein Arzt.', 'Er bist Arzt.', 'Er sind Arzt.'], 'No article before a job; er ist.'),
        fix('de-a1-ua8-7', 'Du lernt schnell.', ['Du lernst schnell.'], 'du → -st.'),
        spot('de-a1-ua8-8', 'Meine Eltern ist in Tunis .', 2, 'sind', 'Meine Eltern = sie (they) → sind.'),
      ],
    },
  ],
};
