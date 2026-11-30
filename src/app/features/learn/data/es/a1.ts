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

/* Spanish A1, authored lessons. Explanations are in English; examples in Spanish (Spain and Latin America). */

const sounds: Lesson = {
  id: 'es-a1-sounds',
  language: 'es',
  level: 'A1',
  title: 'The sounds of Spanish',
  objectives: [
    'Pronounce the five pure vowels',
    'Pronounce ñ, rr / r, j / g and ll / y',
    'Find the stressed syllable and understand the written accent (tilde)',
  ],
  minutes: 25,
  difficulty: 1,
  prerequisites: [],
  intro: [
    'Spanish is one of the most phonetic languages in the world: each letter almost always has the same sound, so you can read any word once you know the rules.',
    'Spanish has only five vowel sounds, and they are short and pure: a, e, i, o, u never glide like English “o” in “go”.',
    'Stress follows simple rules. When a word breaks them, a written accent (la tilde) shows where the stress goes: café, música, canción.',
  ],
  vocabulary: [
    { term: 'mañana', translation: 'tomorrow / morning', example: 'Hasta mañana.', exampleTranslation: 'See you tomorrow.', pron: 'ma-NYA-na: ñ = ny' },
    { term: 'perro', translation: 'dog', example: 'El perro es grande.', exampleTranslation: 'The dog is big.', pron: 'PE-rro: rolled rr' },
    { term: 'pero', translation: 'but', example: 'Es caro, pero bueno.', exampleTranslation: 'It’s expensive, but good.', pron: 'PE-ro: single tap r' },
    { term: 'jamón', translation: 'ham', example: 'Un bocadillo de jamón.', exampleTranslation: 'A ham sandwich.', pron: 'kha-MON: j = throaty h' },
    { term: 'gente', translation: 'people', example: 'Hay mucha gente.', exampleTranslation: 'There are many people.', pron: 'KHEN-te: g before e/i = j sound' },
    { term: 'llamar', translation: 'to call', example: 'Te llamo mañana.', exampleTranslation: 'I’ll call you tomorrow.', pron: 'ya-MAR: ll = y in most regions' },
    { term: 'hola', translation: 'hello', example: '¡Hola, Ana!', exampleTranslation: 'Hi, Ana!', pron: 'O-la: h is silent' },
    { term: 'cinco', translation: 'five', example: 'Tengo cinco euros.', exampleTranslation: 'I have five euros.', pron: 'THEEN-ko (Spain) / SEEN-ko (Latin America)' },
    { term: 'canción', translation: 'song', example: 'Es mi canción favorita.', exampleTranslation: 'It’s my favourite song.', pron: 'kan-THYON / kan-SYON' },
    { term: 'vino', translation: 'wine', example: 'Un vino tinto.', exampleTranslation: 'A red wine.', pron: 'BEE-no: b and v sound the same' },
  ],
  grammar: [
    {
      title: 'Consonants that differ from English',
      steps: [
        'h is always silent: hola, hotel, hablar.',
        'j, and g before e / i, is a throaty sound like Scottish “loch”: jefe, gente, girar.',
        'g before a / o / u is hard like “go”: gato, gol. To keep it hard before e / i, write gu: guerra, guitarra.',
        'c before e / i and z: “th” in most of Spain, “s” in Latin America and the Canaries: cero, zapato.',
        'ñ = “ny” as in “canyon”: España, año.',
        'll and y: like English “y” in most regions (calle, yo); “sh”-like in Argentina and Uruguay.',
        'r between vowels is one quick tap (pero). rr, and r at the start of a word, is rolled (perro, Roma).',
        'b and v are pronounced the same: vaso, beso.',
      ],
      table: {
        head: ['Spelling', 'Sound', 'Examples'],
        rows: [
          ['h', 'silent', 'hola, hay'],
          ['j / ge / gi', 'throaty h', 'jugar, gente'],
          ['ñ', 'ny', 'niño, año'],
          ['ll / y', 'y', 'calle, yo'],
          ['rr / r- (start)', 'rolled r', 'perro, rápido'],
          ['ce / ci / z', 'th (Spain) or s', 'cine, zona'],
          ['qu', 'k', 'que, quiero'],
        ],
      },
      examples: [
        { text: 'El niño y el perro juegan en la calle.', translation: 'The boy and the dog play in the street.' },
        { text: 'Hoy hace calor.', translation: 'It is hot today.' },
      ],
    },
    {
      title: 'Stress and the written accent',
      steps: [
        'Words ending in a vowel, n or s: stress on the second-to-last syllable: CA-sa, HA-blan, LU-nes.',
        'Words ending in another consonant: stress on the last syllable: ha-BLAR, ciu-DAD, es-pa-ÑOL.',
        'If a word breaks these rules, it gets a written accent: ca-FÉ, ár-bol, MÚ-si-ca, can-CIÓN.',
        'The accent also tells apart words that are spelled the same: tú (you) / tu (your), sí (yes) / si (if), él (he) / el (the).',
      ],
      examples: [
        { text: '¿Tú hablas español? – Sí, un poco.', translation: 'Do you speak Spanish? – Yes, a little.' },
        { text: 'Mi canción favorita es de él.', translation: 'My favourite song is by him.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Pronouncing the h in “hola”', right: '“O-la”', why: 'h is always silent in Spanish.' },
    { wrong: 'Saying “pero” for “perro”', right: 'perro (rolled rr)', why: 'pero = but, perro = dog. The rolled rr changes the word.' },
    { wrong: 'Gliding vowels: “no” as “noh-oo”', right: 'short, pure “no”', why: 'Spanish vowels never glide.' },
  ],
  compare: [
    { a: 'tú (you)', b: 'tu (your)', note: 'Same sound, different word: the accent tells them apart.' },
    { a: 'Spain: “gracias” = GRA-thyas', b: 'Latin America: GRA-syas', note: 'Both are correct. Choose one and be consistent.' },
  ],
  reading: {
    title: 'Spelling your name',
    kind: 'dialogue',
    setting: 'At the reception of a language school in Valencia.',
    lines: [
      { speaker: 'Recepcionista', text: 'Buenos días. ¿Cómo se llama usted?', translation: 'Good morning. What is your name?' },
      { speaker: 'Hamza', text: 'Me llamo Hamza Jaziri.', translation: 'My name is Hamza Jaziri.' },
      { speaker: 'Recepcionista', text: '¿Cómo se escribe?', translation: 'How do you spell it?' },
      { speaker: 'Hamza', text: 'Hache, a, eme, zeta, a. Jaziri: jota, a, zeta, i, erre, i.', translation: 'H, A, M, Z, A. Jaziri: J, A, Z, I, R, I.' },
      { speaker: 'Recepcionista', text: 'Perfecto, gracias.', translation: 'Perfect, thanks.' },
    ],
  },
  listening: {
    title: 'Phone numbers',
    focus: 'detail',
    setting: 'Two people exchange phone numbers.',
    script: [
      { speaker: 'Lucía', text: '¿Me das tu número?' },
      { speaker: 'Diego', text: 'Sí, es el seis, cinco, cero, dos, nueve, siete.' },
      { speaker: 'Lucía', text: 'Seis, cinco, cero, dos, nueve, siete. ¡Gracias!' },
    ],
    questions: [
      mc('es-a1-sounds-l1', 'listening', 'What is Diego’s number?', '650 297', ['560 297', '650 279', '650 927'], 'seis, cinco, cero, dos, nueve, siete.'),
      mc('es-a1-sounds-l2', 'listening', 'Which number starts with the “th / s” sound?', 'cinco', ['seis', 'dos', 'nueve'], 'c before i: “th” (Spain) or “s” (Latin America).'),
    ],
  },
  pronunciation: {
    tips: [
      'Keep vowels short and pure: a (father), e (bed), i (see), o (not), u (food).',
      'Rolled rr: put the tip of the tongue behind the top teeth and let it vibrate. If you can’t yet, a strong tapped r is understood.',
      'Throaty j: like clearing your throat gently, not like English j.',
    ],
    drills: [
      { text: 'pero – perro – caro – carro', note: 'single tap vs rolled' },
      { text: 'jamón, gente, jirafa, ojo', note: 'throaty j' },
      { text: 'España, mañana, niño', note: 'ñ = ny' },
    ],
  },
  guided: [
    {
      task: 'Where is the stress in “ciudad” and “lunes”? Do they need a written accent?',
      steps: [
        'ciudad ends in d (a consonant other than n / s) → stress on the last syllable: ciu-DAD. That follows the rule: no accent.',
        'lunes ends in s → stress on the second-to-last: LU-nes. That follows the rule: no accent.',
      ],
      answer: 'ciu-DAD, LU-nes: no written accent needed.',
    },
  ],
  exercises: [
    mc('es-a1-sounds-e1', 'vocabulary', 'Which letter is always silent?', 'h', ['j', 'll', 'ñ'], 'h is silent.', { objective: 1 }),
    mc('es-a1-sounds-e2', 'vocabulary', 'Which word has a rolled r?', 'Roma', ['pero', 'caro', 'para'], 'r at the start of a word is rolled.', { objective: 1 }),
    match('es-a1-sounds-e3', 'Match the spelling with the sound.', [['ñ', 'ny'], ['j', 'throaty h'], ['ll', 'y'], ['qu', 'k']], 'These letters always sound the same.', { objective: 1 }),
    mc('es-a1-sounds-e4', 'vocabulary', 'Where is the stress in “hablan”?', 'HA-blan', ['ha-BLAN'], 'Ends in n → second-to-last syllable.', { objective: 2 }),
    multi('es-a1-sounds-e5', 'vocabulary', 'Which words need a written accent? (Stress shown in capitals.)', ['ca-FE', 'MU-si-ca'], ['CA-sa', 'ha-BLAR'], 'café ends in a vowel but is stressed on the last syllable; música is stressed on the third-to-last. Both break the rules.', { objective: 2 }),
    mc('es-a1-sounds-e6', 'vocabulary', '“tú” or “tu”: which one means “you”?', 'tú', ['tu'], 'tú = you; tu = your.', { objective: 2 }),
    speaking('es-a1-sounds-s1', 'Read aloud: “El perro de mi jefe se llama Rayo.”', 'El perro de mi jefe se llama Rayo.', ['rolled rr in perro and the R of Rayo', 'throaty j in jefe', 'll = y in llama']),
  ],
  summary: [
    'Five short, pure vowels.',
    'h silent; j / ge / gi throaty; ñ = ny; ll / y = y; rr rolled.',
    'Stress: vowel / n / s → second-to-last; other consonants → last; exceptions get a tilde.',
    'Accents separate words: tú / tu, sí / si, él / el.',
  ],
  quiz: [
    mc('es-a1-sounds-q1', 'vocabulary', 'How many vowel sounds does Spanish have?', '5', ['12', '8', '3'], 'a, e, i, o, u.', { objective: 0 }),
    mc('es-a1-sounds-q2', 'vocabulary', 'How do you pronounce “gente”?', 'KHEN-te', ['GEN-te', 'JEN-te (English j)', 'HEN-te with silent g'], 'g before e = throaty j sound.', { objective: 1 }),
    mc('es-a1-sounds-q3', 'vocabulary', 'Why does “canción” have an accent?', 'It ends in n but is stressed on the last syllable', ['All words ending in -ción are feminine', 'To show the c is soft'], 'It breaks the stress rule.', { objective: 2 }),
  ],
};

const greetings: Lesson = {
  id: 'es-a1-greetings',
  language: 'es',
  level: 'A1',
  title: '¡Hola! Greetings, tú and usted',
  objectives: [
    'Greet and say goodbye at different times of day',
    'Choose between tú and usted',
    'Ask how someone is and answer',
  ],
  minutes: 30,
  difficulty: 1,
  prerequisites: ['es-a1-sounds'],
  intro: [
    'Spanish greetings depend on the time of day: buenos días (morning, until lunch around 2 p.m. in Spain), buenas tardes (afternoon and early evening), buenas noches (late evening and night, for hello AND goodbye).',
    'Spanish has two ways to say “you” to one person: tú (informal) and usted (formal). In Spain tú is used very widely, even with strangers of your age. In many Latin American countries usted is more common with strangers, older people and at work.',
    'usted uses the same verb form as él / ella: ¿Cómo está usted? Plural: vosotros (informal, Spain only) and ustedes (formal in Spain; the only plural in Latin America).',
  ],
  vocabulary: [
    { term: 'Buenos días', translation: 'Good morning', example: 'Buenos días, señora López.', exampleTranslation: 'Good morning, Mrs López.' },
    { term: 'Buenas tardes', translation: 'Good afternoon', example: 'Buenas tardes, ¿qué tal?', exampleTranslation: 'Good afternoon, how are you?' },
    { term: 'Buenas noches', translation: 'Good evening / Good night', example: 'Buenas noches, hasta mañana.', exampleTranslation: 'Good night, see you tomorrow.' },
    { term: 'Hola', translation: 'Hi / Hello', example: '¡Hola, Pablo!', exampleTranslation: 'Hi, Pablo!' },
    { term: 'Adiós', translation: 'Goodbye', example: 'Adiós, gracias.', exampleTranslation: 'Goodbye, thanks.' },
    { term: 'Hasta luego', translation: 'See you later', example: '¡Hasta luego, chicos!', exampleTranslation: 'See you later, guys!' },
    { term: 'Hasta mañana', translation: 'See you tomorrow', example: 'Hasta mañana, profesor.', exampleTranslation: 'See you tomorrow, teacher.' },
    { term: '¿Qué tal?', translation: 'How are you? / How’s it going?', example: 'Hola, Marta, ¿qué tal?', exampleTranslation: 'Hi, Marta, how’s it going?' },
    { term: '¿Cómo estás?', translation: 'How are you? (tú)', example: '¿Cómo estás, Luis?', exampleTranslation: 'How are you, Luis?' },
    { term: '¿Cómo está usted?', translation: 'How are you? (usted)', example: 'Buenos días, ¿cómo está usted?', exampleTranslation: 'Good morning, how are you?' },
    { term: 'por favor', translation: 'please', example: 'Un café, por favor.', exampleTranslation: 'A coffee, please.' },
    { term: 'gracias / de nada', translation: 'thank you / you’re welcome', example: 'Gracias. – De nada.', exampleTranslation: 'Thanks. – You’re welcome.' },
  ],
  grammar: [
    {
      title: 'tú or usted?',
      steps: [
        'tú: friends, family, children, people your age in informal settings.',
        'usted: older people, people in authority, customers, formal situations (more often in Latin America).',
        'usted takes the él / ella verb form: tú estás → usted está.',
        '“And you?” = ¿Y tú? / ¿Y usted?',
        'Use señor / señora + surname with usted: señor García, señora Ruiz.',
      ],
      table: {
        head: ['', 'informal (tú)', 'formal (usted)'],
        rows: [
          ['How are you?', '¿Qué tal? / ¿Cómo estás?', '¿Cómo está usted?'],
          ['And you?', '¿Y tú?', '¿Y usted?'],
          ['Where are you from?', '¿De dónde eres?', '¿De dónde es usted?'],
        ],
      },
      examples: [
        { text: '¡Hola, Sergio! ¿Cómo estás? – Muy bien, ¿y tú?', translation: 'Hi Sergio! How are you? – Very well, and you?' },
        { text: 'Buenas tardes, señora Ortiz. ¿Cómo está usted? – Bien, gracias. ¿Y usted?', translation: 'Good afternoon, Mrs Ortiz. How are you? – Fine, thanks. And you?' },
      ],
    },
    {
      title: 'Answering “¿Qué tal?”',
      steps: [
        'Muy bien – bien – regular (so-so) – mal – fatal (informal: terrible).',
        'Add “gracias” and return the question: Bien, gracias, ¿y tú?',
        'Questions and exclamations open with ¿ and ¡ in writing.',
      ],
      examples: [
        { text: '¿Qué tal? – Regular, estoy cansada.', translation: 'How’s it going? – So-so, I’m tired.' },
      ],
    },
  ],
  mistakes: [
    { wrong: '¿Cómo estás usted?', right: '¿Cómo está usted?', why: 'usted takes the él / ella form: está.' },
    { wrong: 'Buenos tardes', right: 'Buenas tardes', why: 'tarde is feminine → buenas. Only “días” takes buenos.' },
    { wrong: 'Hola, ¿Qué tal? (no opening ¿ when writing)', right: 'Hola, ¿qué tal?', why: 'Write ¿ at the start of a question, and the question word starts lower-case after a comma.' },
  ],
  compare: [
    { a: 'Buenas noches (arriving at 10 p.m.)', b: 'Buenas noches (leaving at 10 p.m.)', note: 'In Spanish, “buenas noches” is used for both hello and goodbye.' },
    { a: 'Spain: vosotros (you all, informal)', b: 'Latin America: ustedes (you all, any situation)', note: 'Recognise both; this course teaches both.' },
  ],
  reading: {
    title: 'Morning and afternoon',
    kind: 'dialogue',
    setting: 'In the morning Nadia meets her landlord; in the afternoon, her friend Javi.',
    lines: [
      { speaker: 'Nadia', text: 'Buenos días, señor Molina.', translation: 'Good morning, Mr Molina.' },
      { speaker: 'Sr. Molina', text: 'Buenos días, Nadia. ¿Cómo está usted?', translation: 'Good morning, Nadia. How are you?' },
      { speaker: 'Nadia', text: 'Muy bien, gracias. ¿Y usted?', translation: 'Very well, thanks. And you?' },
      { speaker: 'Sr. Molina', text: 'Bien, bien. ¡Hasta luego!', translation: 'Fine, fine. See you later!' },
      { speaker: 'Javi', text: '¡Hola, Nadia! ¿Qué tal?', translation: 'Hi Nadia! How’s it going?' },
      { speaker: 'Nadia', text: 'Regular, tengo mucho trabajo. ¿Y tú?', translation: 'So-so, I have a lot of work. And you?' },
      { speaker: 'Javi', text: '¡Genial! ¿Tomamos un café?', translation: 'Great! Shall we have a coffee?' },
    ],
  },
  listening: {
    title: 'In a hotel',
    focus: 'gist',
    setting: 'A guest arrives at a hotel at night.',
    script: [
      { speaker: 'Recepcionista', text: 'Buenas noches, señora. ¿En qué puedo ayudarla?' },
      { speaker: 'Huésped', text: 'Buenas noches. Tengo una reserva a nombre de Benali.' },
      { speaker: 'Recepcionista', text: 'Sí, aquí está. Habitación doce. ¡Que descanse!' },
    ],
    questions: [
      mc('es-a1-greet-l1', 'listening', 'What time of day is it?', 'Night', ['Morning', 'Afternoon'], '“Buenas noches”.'),
      mc('es-a1-greet-l2', 'listening', 'Is the receptionist formal or informal?', 'Formal (usted)', ['Informal (tú)'], '“señora”, “ayudarla”: usted forms.'),
      mc('es-a1-greet-l3', 'listening', 'Which room is it?', '12', ['2', '20', '10'], '“Habitación doce”.'),
    ],
  },
  pronunciation: {
    tips: [
      'Link words together: “buenas‿noches”, “¿qué‿tal?”.',
      'Questions without a question word rise at the end: ¿Estás bien? ↗',
    ],
    drills: [
      { text: 'Buenos días. Buenas tardes. Buenas noches.', note: 'pure vowels' },
      { text: '¿Cómo está usted? – Muy bien, gracias.', note: 'stress: CÓ-mo es-TÁ us-TED' },
    ],
  },
  guided: [
    {
      task: 'It is 5 p.m. You meet your friend’s grandmother for the first time. Greet her and ask how she is.',
      steps: [
        '5 p.m. → buenas tardes.',
        'Older person, first meeting → usted, señora.',
        'Question: ¿Cómo está usted?',
      ],
      answer: 'Buenas tardes, señora. ¿Cómo está usted?',
    },
  ],
  exercises: [
    mc('es-a1-greet-e1', 'vocabulary', 'It is 9 a.m. You say…', 'Buenos días', ['Buenas tardes', 'Buenas noches', 'Hasta mañana'], 'Morning → buenos días.', { objective: 0 }),
    mc('es-a1-greet-e2', 'grammar', 'To a judge you have just met: …', '¿Cómo está usted?', ['¿Cómo estás?', '¿Qué tal, tío?'], 'Formal → usted + está.', { objective: 1, ref: 'tú or usted?' }),
    match('es-a1-greet-e3', 'Match the Spanish with the English.', [['Hasta luego', 'See you later'], ['De nada', 'You’re welcome'], ['Regular', 'So-so'], ['Por favor', 'Please']], 'Review the vocabulary list.', { objective: 0 }),
    dialogue('es-a1-greet-e4', [['Carla', '¡Hola! ¿Qué tal?'], ['Tú', '…']], 1, 'Muy bien, ¿y tú?', ['Muy bien, ¿y usted?', 'Buenas noches.', 'De nada.'], 'Carla is informal → ¿y tú?', { objective: 2 }),
    gap('es-a1-greet-e5', 'Bien, gracias. ¿Y ___?', [['usted']], 'Formal question → ¿Y usted?', { objective: 2, context: 'Sr. Ramos: ¿Cómo está usted?' }),
    fix('es-a1-greet-e6', 'Buenos tardes, señor Gil.', ['Buenas tardes, señor Gil.'], 'tardes is feminine → buenas.', { objective: 0 }),
    translate('es-a1-greet-e7', 'Hi! How are you? (to a friend)', ['¡Hola! ¿Qué tal?', '¡Hola! ¿Cómo estás?', 'Hola, ¿qué tal?', 'Hola, ¿cómo estás?', '¡Hola! ¿Qué tal estás?'], 'Informal: ¿Qué tal? / ¿Cómo estás?', { objective: 1 }),
    speaking('es-a1-greet-s1', 'Greet a shopkeeper at 11 a.m., ask for a coffee and say goodbye.', 'Buenos días. Un café, por favor. … Gracias, ¡adiós!', ['buenos días before 2 p.m.', 'por favor / gracias']),
  ],
  summary: [
    'Buenos días / buenas tardes / buenas noches; adiós, hasta luego, hasta mañana.',
    'tú (informal) vs usted (formal, verb in él / ella form).',
    '¿Qué tal? / ¿Cómo estás? / ¿Cómo está usted? → Bien, gracias, ¿y tú? / ¿y usted?',
    'Write ¿ and ¡ at the start of questions and exclamations.',
  ],
  quiz: [
    mc('es-a1-greet-q1', 'vocabulary', 'Which expression is used for hello AND goodbye at night?', 'Buenas noches', ['Hasta luego', 'Buenos días'], 'Buenas noches works both ways.', { objective: 0 }),
    gap('es-a1-greet-q2', '¿Cómo ___ usted?', ['está'], 'usted → está.', { objective: 1 }),
    mc('es-a1-greet-q3', 'vocabulary', 'Your friend asks “¿Qué tal?” and you are fine. You answer…', 'Bien, ¿y tú?', ['De nada', 'Adiós', 'Por favor'], 'Answer and return the question.', { objective: 2 }),
  ],
};

const introductions: Lesson = {
  id: 'es-a1-introductions',
  language: 'es',
  level: 'A1',
  title: 'Me llamo… Introducing yourself',
  objectives: [
    'Say your name, nationality, and where you live',
    'Use nationality adjectives in masculine and feminine',
    'Ask the same questions with tú and usted',
  ],
  minutes: 35,
  difficulty: 1,
  prerequisites: ['es-a1-greetings'],
  intro: [
    'Key structures: Me llamo… (my name is), Soy de… (I’m from), Soy + nationality, Vivo en… (I live in), Hablo… (I speak).',
    '“Me llamo” literally means “I call myself”. Its forms: me llamo, te llamas (tú), se llama (usted / él / ella).',
    'Nationalities are adjectives: they agree with the person and are written with a small letter: Soy marroquí. Ella es española.',
  ],
  vocabulary: [
    { term: 'Me llamo…', translation: 'My name is…', example: 'Me llamo Yasmín.', exampleTranslation: 'My name is Yasmín.' },
    { term: 'Soy de…', translation: 'I’m from…', example: 'Soy de Túnez.', exampleTranslation: 'I’m from Tunisia.' },
    { term: 'Vivo en…', translation: 'I live in…', example: 'Vivo en Madrid.', exampleTranslation: 'I live in Madrid.' },
    { term: 'Hablo…', translation: 'I speak…', example: 'Hablo árabe y francés.', exampleTranslation: 'I speak Arabic and French.' },
    { term: 'español / española', translation: 'Spanish (m / f)', example: 'Mi amiga es española.', exampleTranslation: 'My friend is Spanish.' },
    { term: 'mexicano / mexicana', translation: 'Mexican (m / f)', example: 'Diego es mexicano.', exampleTranslation: 'Diego is Mexican.' },
    { term: 'tunecino / tunecina', translation: 'Tunisian (m / f)', example: 'Soy tunecina.', exampleTranslation: 'I’m Tunisian (f).' },
    { term: 'marroquí', translation: 'Moroccan (m / f)', example: 'Él es marroquí, ella también.', exampleTranslation: 'He is Moroccan, she is too.' },
    { term: 'inglés / inglesa', translation: 'English (m / f)', example: 'Hablo inglés.', exampleTranslation: 'I speak English.' },
    { term: 'un poco de', translation: 'a little', example: 'Hablo un poco de español.', exampleTranslation: 'I speak a little Spanish.' },
    { term: '¿De dónde eres?', translation: 'Where are you from? (tú)', example: '¿De dónde eres, Ana?', exampleTranslation: 'Where are you from, Ana?' },
    { term: '¿Dónde vive usted?', translation: 'Where do you live? (usted)', example: 'Señor, ¿dónde vive usted?', exampleTranslation: 'Sir, where do you live?' },
  ],
  grammar: [
    {
      title: 'Present tense of llamarse, ser, vivir, hablar (yo, tú, usted)',
      steps: [
        'llamarse is reflexive: me llamo, te llamas, se llama.',
        'ser (to be: identity, origin, nationality) is irregular: soy, eres, es.',
        'hablar (-ar): hablo, hablas, habla. vivir (-ir): vivo, vives, vive.',
        'Subject pronouns are usually dropped because the ending shows the person: Vivo en Lima (= Yo vivo en Lima).',
      ],
      table: {
        head: ['', 'llamarse', 'ser', 'hablar', 'vivir'],
        rows: [
          ['yo', 'me llamo', 'soy', 'hablo', 'vivo'],
          ['tú', 'te llamas', 'eres', 'hablas', 'vives'],
          ['usted / él / ella', 'se llama', 'es', 'habla', 'vive'],
        ],
      },
      examples: [
        { text: '¿Cómo te llamas? – Me llamo Omar.', translation: 'What’s your name? – My name is Omar.' },
        { text: '¿De dónde es usted? – Soy de Argelia, pero vivo en Sevilla.', translation: 'Where are you from? – I’m from Algeria, but I live in Seville.' },
      ],
    },
    {
      title: 'Nationality adjectives',
      steps: [
        'Ending in -o → -a for the feminine: mexicano → mexicana.',
        'Ending in a consonant → add -a (and drop the accent): español → española, inglés → inglesa, alemán → alemana.',
        'Ending in -e, -í or -ú → no change: canadiense, marroquí, iraní.',
        'Languages are usually the masculine form: hablo español, francés, árabe.',
      ],
      examples: [
        { text: 'Ella es inglesa y él es alemán.', translation: 'She is English and he is German.' },
        { text: 'Somos marroquíes.', translation: 'We are Moroccan.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Me llamo es Omar.', right: 'Me llamo Omar.', why: '“llamo” is already the verb. Alternative: Mi nombre es Omar.' },
    { wrong: 'Soy Española.', right: 'Soy española.', why: 'No capital letter for nationalities or languages.' },
    { wrong: 'Yo soy vivo en Madrid.', right: 'Vivo en Madrid.', why: 'Only one verb: vivo.' },
    { wrong: 'Ella es inglés.', right: 'Ella es inglesa.', why: 'Agreement: feminine → inglesa (no accent).' },
  ],
  compare: [
    { a: 'Soy de Chile.', b: 'Soy chileno.', note: 'Two ways to say your origin: de + country, or a nationality adjective.' },
    { a: '¿Dónde vives?', b: '¿De dónde eres?', note: 'dónde = where (now); de dónde = from where (origin).' },
  ],
  reading: {
    title: 'An exchange-programme forum',
    kind: 'text',
    lines: [
      { speaker: '', text: '¡Hola a todos! Me llamo Karim y tengo veintiún años.', translation: 'Hi everyone! My name is Karim and I’m twenty-one.' },
      { speaker: '', text: 'Soy tunecino, de Bizerta, pero ahora vivo en Granada.', translation: 'I’m Tunisian, from Bizerte, but now I live in Granada.' },
      { speaker: '', text: 'Estudio ingeniería. Hablo árabe, francés, inglés y un poco de español.', translation: 'I study engineering. I speak Arabic, French, English and a little Spanish.' },
      { speaker: '', text: '¿Y vosotros? ¿De dónde sois?', translation: 'And you (all)? Where are you from?' },
    ],
  },
  listening: {
    title: 'At an international party',
    focus: 'detail',
    setting: 'Two guests meet at a party.',
    script: [
      { speaker: 'Sofía', text: 'Hola, me llamo Sofía. ¿Y tú?' },
      { speaker: 'Malik', text: 'Encantado, soy Malik. Soy de Senegal, pero vivo en Barcelona.' },
      { speaker: 'Sofía', text: '¿Hablas catalán?' },
      { speaker: 'Malik', text: 'Un poco. Hablo wolof, francés y español.' },
    ],
    questions: [
      mc('es-a1-intro-l1', 'listening', 'Where is Malik from?', 'Senegal', ['Spain', 'Mali', 'Morocco'], '“Soy de Senegal”.'),
      mc('es-a1-intro-l2', 'listening', 'Where does he live?', 'Barcelona', ['Madrid', 'Dakar', 'Valencia'], '“vivo en Barcelona”.'),
      multi('es-a1-intro-l3', 'listening', 'Which languages does he speak well? (Select all.)', ['Wolof', 'French', 'Spanish'], ['English'], 'He speaks Catalan only “un poco”.'),
    ],
  },
  pronunciation: {
    tips: [
      '“me llamo” = “me YA-mo”.',
      '“eres” has a single tapped r: “E-res”.',
      '“Encantado / Encantada” (nice to meet you) agrees with the speaker.',
    ],
    drills: [
      { text: 'Me llamo… Soy de… Vivo en… Hablo…', note: 'clear, pure vowels' },
    ],
  },
  guided: [
    {
      task: 'Ask an older stranger where she is from.',
      steps: ['Formal → usted.', 'ser in usted form: es.', '¿De dónde + es + usted?'],
      answer: '¿De dónde es usted?',
    },
  ],
  exercises: [
    gap('es-a1-intro-e1', '___ llamo Rania y ___ de Egipto.', [['Me'], ['soy']], 'me llamo; ser → soy.', { objective: 0 }),
    gap('es-a1-intro-e2', '¿Dónde ___ (vivir) tú?', ['vives'], 'vivir, tú → vives.', { objective: 2 }),
    gap('es-a1-intro-e3', 'Ella es ___ (mexicano).', ['mexicana'], '-o → -a.', { objective: 1 }),
    match('es-a1-intro-e4', 'Match masculine and feminine.', [['alemán', 'alemana'], ['francés', 'francesa'], ['canadiense', 'canadiense'], ['peruano', 'peruana']], 'Consonant → +a; -e → no change.', { objective: 1 }),
    pic('es-a1-intro-p1', 'listening', 'Listen. Where is Carmen from?', img('🇲🇽', 'Mexico'), [img('🇪🇸', 'Spain'), img('🇦🇷', 'Argentina'), img('🇨🇴', 'Colombia')], '“Soy mexicana, de Guadalajara.”', { objective: 1, media: audio(['Carmen', 'Hola, me llamo Carmen. Soy mexicana, de Guadalajara, pero vivo en Madrid.']) }),
    mc('es-a1-intro-e5', 'grammar', '“¿De dónde ___ usted?”', 'es', ['eres', 'soy', 'está'], 'usted → es.', { objective: 2 }),
    order('es-a1-intro-e6', 'Soy de Túnez pero vivo en Málaga', 'ser de + origin; vivir en + place.', { objective: 0 }),
    spot('es-a1-intro-e7', 'Mi madre es Francesa y habla tres idiomas .', 3, 'francesa', 'No capital letter.', { objective: 1 }),
    translate('es-a1-intro-e8', 'I speak Arabic, French and a little Spanish.', ['Hablo árabe, francés y un poco de español.', 'Yo hablo árabe, francés y un poco de español.'], 'Languages: small letters.', { objective: 0 }),
    writing('es-a1-intro-w1', 'Write a short forum post introducing yourself: name, age, nationality, city, languages.', [25, 50], ['name with “me llamo”', 'nationality agreed with me', '“vivo en” + city', 'languages without capitals'], '¡Hola! Me llamo Ines y tengo diecinueve años. Soy tunecina, de Sfax. Vivo en Túnez. Hablo árabe, francés, inglés y un poco de español.', { objective: 0 }),
    speaking('es-a1-intro-s1', 'Introduce yourself in four sentences.', 'Me llamo Ines. Soy tunecina. Vivo en Túnez. Hablo árabe, francés y un poco de español.', ['drop “yo”', 'agree the nationality']),
  ],
  summary: [
    'Me llamo… / Soy de… / Soy + nationality / Vivo en… / Hablo…',
    'yo -o, tú -as / -es, usted -a / -e (hablar, vivir); ser: soy, eres, es.',
    'Nationalities agree and are not capitalised.',
    'Subject pronouns are usually dropped.',
  ],
  quiz: [
    gap('es-a1-intro-q1', '¿Cómo te ___?', ['llamas'], 'tú → te llamas.', { objective: 2 }),
    mc('es-a1-intro-q2', 'grammar', 'Ana es ___.', 'inglesa', ['inglés', 'Inglesa'], 'Feminine, small letter.', { objective: 1 }),
    short('es-a1-intro-q3', 'Answer in Spanish: ¿Dónde vives? (You live in Seville.)', ['Vivo en Sevilla.', 'En Sevilla.', 'Yo vivo en Sevilla.'], 'Vivo en Sevilla.', { objective: 0 }),
  ],
};

const pronouns: Lesson = {
  id: 'es-a1-pronouns-ser',
  language: 'es',
  level: 'A1',
  title: 'Yo, tú, él… Subject pronouns, ser and regular verbs',
  objectives: [
    'Know all subject pronouns, including usted / ustedes and vosotros',
    'Conjugate ser in the present',
    'Conjugate regular -ar, -er and -ir verbs',
  ],
  minutes: 40,
  difficulty: 2,
  prerequisites: ['es-a1-introductions'],
  intro: [
    'Spanish verbs have six forms. Because the ending tells you who is doing the action, Spanish speakers usually drop the subject pronoun: “Trabajo en un hotel” means “I work in a hotel”.',
    'You still need pronouns for emphasis or contrast: “Yo trabajo, pero él estudia.”',
    'Spanish has TWO verbs for “to be”: ser (identity, origin, profession, characteristics) and estar (location, temporary states). This lesson focuses on ser; estar follows in the next unit.',
  ],
  vocabulary: [
    { term: 'yo', translation: 'I', example: 'Yo soy enfermera.', exampleTranslation: 'I am a nurse.' },
    { term: 'tú', translation: 'you (informal)', example: 'Tú eres muy simpático.', exampleTranslation: 'You are very nice.' },
    { term: 'él / ella / usted', translation: 'he / she / you (formal)', example: 'Usted es el director, ¿verdad?', exampleTranslation: 'You are the director, right?' },
    { term: 'nosotros / nosotras', translation: 'we (m or mixed / f)', example: 'Nosotras somos hermanas.', exampleTranslation: 'We are sisters.' },
    { term: 'vosotros / vosotras', translation: 'you all (informal, Spain)', example: '¿Vosotros sois de aquí?', exampleTranslation: 'Are you (all) from here?' },
    { term: 'ellos / ellas / ustedes', translation: 'they / you all (formal; all situations in Latin America)', example: 'Ellos son ingenieros.', exampleTranslation: 'They are engineers.' },
    { term: 'trabajar', translation: 'to work', example: 'Trabajamos los sábados.', exampleTranslation: 'We work on Saturdays.' },
    { term: 'comer', translation: 'to eat', example: 'Comes mucho.', exampleTranslation: 'You eat a lot.' },
    { term: 'escribir', translation: 'to write', example: 'Ella escribe un correo.', exampleTranslation: 'She is writing an email.' },
  ],
  grammar: [
    {
      title: 'The verb ser',
      steps: [
        'ser is irregular: learn each form.',
        'Use it for identity, nationality, origin, profession and permanent characteristics.',
        'Professions take no article after ser: Soy médico (not “un médico”), unless you add an adjective: Es un médico excelente.',
      ],
      table: {
        head: ['Pronoun', 'ser'],
        rows: [
          ['yo', 'soy'],
          ['tú', 'eres'],
          ['él / ella / usted', 'es'],
          ['nosotros / nosotras', 'somos'],
          ['vosotros / vosotras', 'sois'],
          ['ellos / ellas / ustedes', 'son'],
        ],
      },
      examples: [
        { text: 'Somos estudiantes de Túnez.', translation: 'We are students from Tunisia.' },
        { text: '¿Ustedes son los nuevos profesores?', translation: 'Are you the new teachers?' },
      ],
    },
    {
      title: 'Regular verbs in the present',
      steps: [
        'Remove -ar, -er or -ir to find the stem: trabaj-, com-, escrib-.',
        '-ar endings: -o, -as, -a, -amos, -áis, -an.',
        '-er endings: -o, -es, -e, -emos, -éis, -en.',
        '-ir endings: -o, -es, -e, -imos, -ís, -en (like -er except nosotros and vosotros).',
      ],
      table: {
        head: ['', 'trabajar', 'comer', 'vivir'],
        rows: [
          ['yo', 'trabajo', 'como', 'vivo'],
          ['tú', 'trabajas', 'comes', 'vives'],
          ['él / ella / usted', 'trabaja', 'come', 'vive'],
          ['nosotros', 'trabajamos', 'comemos', 'vivimos'],
          ['vosotros', 'trabajáis', 'coméis', 'vivís'],
          ['ellos / ustedes', 'trabajan', 'comen', 'viven'],
        ],
      },
      examples: [
        { text: 'Vivimos en un piso pequeño.', translation: 'We live in a small flat.' },
        { text: '¿Ustedes comen carne?', translation: 'Do you eat meat?' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Soy un ingeniero.', right: 'Soy ingeniero.', why: 'No article with a profession after ser (unless there is an adjective).' },
    { wrong: 'Usted eres muy amable.', right: 'Usted es muy amable.', why: 'usted takes the él / ella form.' },
    { wrong: 'Nosotros vivemos aquí.', right: 'Nosotros vivimos aquí.', why: '-ir verbs: nosotros → -imos.' },
  ],
  compare: [
    { a: 'Soy de Túnez. (ser: origin)', b: 'Estoy en Madrid. (estar: location)', note: 'Origin is ser; where you are right now is estar.' },
    { a: 'vosotros sois (Spain)', b: 'ustedes son (Latin America and formal Spain)', note: 'Same meaning in Latin America.' },
  ],
  reading: {
    title: 'A coworking space',
    kind: 'text',
    lines: [
      { speaker: '', text: 'En nuestro coworking somos seis personas.', translation: 'There are six of us in our coworking space.' },
      { speaker: '', text: 'Elena es diseñadora y trabaja para una empresa de Chile.', translation: 'Elena is a designer and works for a Chilean company.' },
      { speaker: '', text: 'Bilal y Sara son programadores. Ellos escriben código todo el día.', translation: 'Bilal and Sara are programmers. They write code all day.' },
      { speaker: '', text: 'A mediodía comemos juntos en la terraza.', translation: 'At midday we eat together on the terrace.' },
    ],
  },
  listening: {
    title: 'The new team',
    focus: 'detail',
    setting: 'A manager welcomes two new employees.',
    script: [
      { speaker: 'Directora', text: 'Bienvenidos. ¿Ustedes son Lucas y Amina?' },
      { speaker: 'Lucas', text: 'Sí, somos nosotros. Yo soy de Bogotá y ella es de Rabat.' },
      { speaker: 'Directora', text: 'Perfecto. Aquí trabajamos de nueve a cinco.' },
    ],
    questions: [
      mc('es-a1-pron-l1', 'listening', 'Where is Amina from?', 'Rabat', ['Bogotá', 'Madrid', 'Lima'], '“ella es de Rabat”.'),
      mc('es-a1-pron-l2', 'listening', 'What are the working hours?', '9 to 5', ['8 to 4', '9 to 6', '10 to 5'], '“de nueve a cinco”.'),
    ],
  },
  pronunciation: {
    tips: ['Stress in -áis / -éis forms falls on the accented vowel: tra-ba-JÁIS.'],
    drills: [{ text: 'soy, eres, es, somos, sois, son', note: 'say the table rhythmically' }],
  },
  guided: [
    {
      task: 'Complete: “Mis amigos y yo ___ (vivir) en Sevilla.”',
      steps: ['Mis amigos y yo = nosotros.', 'vivir is an -ir verb.', 'nosotros → -imos.'],
      answer: 'vivimos',
    },
  ],
  exercises: [
    match('es-a1-pron-e1', 'Match the pronoun with the form of ser.', [['yo', 'soy'], ['tú', 'eres'], ['nosotros', 'somos'], ['ellos', 'son']], 'Learn the table.', { objective: 1 }),
    gap('es-a1-pron-e2', 'Vosotros ___ (ser) muy simpáticos.', ['sois'], 'vosotros sois.', { objective: 1 }),
    gap('es-a1-pron-e3', 'Nosotras ___ (trabajar) en un banco.', ['trabajamos'], '-ar, nosotras → -amos.', { objective: 2 }),
    gap('es-a1-pron-e4', 'Ella ___ (escribir) un libro.', ['escribe'], '-ir, ella → -e.', { objective: 2 }),
    mc('es-a1-pron-e5', 'grammar', 'Which pronoun uses the same verb form as “él”?', 'usted', ['tú', 'vosotros'], 'usted → él / ella form.', { objective: 0 }),
    spot('es-a1-pron-e6', 'Ustedes comemos en casa .', 1, 'comen', 'ustedes → -en.', { objective: 2 }),
    fix('es-a1-pron-e7', 'Mi padre es un profesor.', ['Mi padre es profesor.'], 'No article before a profession.', { objective: 1 }),
    translate('es-a1-pron-e8', 'We are Tunisian and we live in Madrid.', ['Somos tunecinos y vivimos en Madrid.', 'Nosotros somos tunecinos y vivimos en Madrid.', 'Somos tunecinas y vivimos en Madrid.', 'Nosotras somos tunecinas y vivimos en Madrid.'], 'ser → somos; vivir → vivimos.', { objective: 0 }),
  ],
  summary: [
    'Pronouns: yo, tú, él / ella / usted, nosotros, vosotros, ellos / ellas / ustedes.',
    'ser: soy, eres, es, somos, sois, son.',
    '-ar: -o -as -a -amos -áis -an; -er: -o -es -e -emos -éis -en; -ir: -o -es -e -imos -ís -en.',
    'Pronouns are usually dropped; usted / ustedes use third-person forms.',
  ],
  quiz: [
    gap('es-a1-pron-q1', 'Tú ___ (ser) mi mejor amigo.', ['eres'], 'tú eres.', { objective: 1 }),
    gap('es-a1-pron-q2', 'Ellos ___ (comer) a las dos.', ['comen'], '-er, ellos → -en.', { objective: 2 }),
    mc('es-a1-pron-q3', 'grammar', 'In Latin America, “you all” is…', 'ustedes', ['vosotros', 'nosotros'], 'ustedes everywhere in Latin America.', { objective: 0 }),
  ],
};

export const ES_A1_UNITS: Record<string, Unit[]> = {
  'A1-1': [
    {
      id: 'es-a1-u-sounds',
      title: 'Los sonidos del español',
      lessons: [sounds],
      assessment: [
        mc('es-a1-ua1-1', 'vocabulary', 'Which word starts with a silent letter?', 'hotel', ['jardín', 'llave', 'nube'], 'h is silent.'),
        mc('es-a1-ua1-2', 'vocabulary', '“ñ” sounds like…', 'ny in “canyon”', ['n', 'gn in “sign”', 'nh'], 'España = es-PA-nya.'),
        mc('es-a1-ua1-3', 'vocabulary', 'Which word means “dog”?', 'perro', ['pero', 'pera', 'para'], 'Rolled rr.'),
        mc('es-a1-ua1-4', 'vocabulary', 'Stress in “ciudad”:', 'ciu-DAD', ['CIU-dad'], 'Ends in d → last syllable.'),
        mc('es-a1-ua1-5', 'vocabulary', 'Which needs an accent? (stress in capitals)', 'ar-BOL → árbol', ['ME-sa', 'co-MER', 'HA-blas'], 'árbol ends in l but stress is on the first syllable: accent.'),
        match('es-a1-ua1-6', 'Match the word and the meaning.', [['sí', 'yes'], ['si', 'if'], ['tú', 'you'], ['tu', 'your']], 'The accent changes the word.'),
      ],
    },
  ],
  'A1-2': [
    {
      id: 'es-a1-u-hello',
      title: '¡Hola! Primeras conversaciones',
      lessons: [greetings, introductions],
      assessment: [
        mc('es-a1-ua2-1', 'vocabulary', 'It is 4 p.m. You say…', 'Buenas tardes', ['Buenos días', 'Buenas noches'], 'Afternoon.'),
        gap('es-a1-ua2-2', '¿Cómo ___ (estar) usted?', ['está'], 'usted → está.'),
        gap('es-a1-ua2-3', 'Gracias. – De ___.', ['nada'], 'De nada.'),
        gap('es-a1-ua2-4', '¿De dónde ___ tú?', ['eres'], 'tú eres.'),
        gap('es-a1-ua2-5', 'Laura es ___ (alemán).', ['alemana'], 'Feminine, no accent.'),
        dialogue('es-a1-ua2-6', [['Sra. Vidal', 'Buenos días, ¿cómo se llama usted?'], ['Usted', '…']], 1, 'Me llamo Ali Ben Salah.', ['Te llamas Ali.', 'Hasta luego.', '¿Y tú?'], 'Me llamo + name.'),
        order('es-a1-ua2-7', 'Hablo un poco de español', 'un poco de + language.'),
        translate('es-a1-ua2-8', 'I am from Morocco and I live in Valencia.', ['Soy de Marruecos y vivo en Valencia.', 'Soy marroquí y vivo en Valencia.'], 'ser de; vivir en.'),
        fix('es-a1-ua2-9', '¿Cómo estás usted?', ['¿Cómo está usted?'], 'usted → está.'),
      ],
    },
  ],
  'A1-8': [
    {
      id: 'es-a1-u-pronouns',
      title: 'Yo, tú, usted: pronombres y verbos',
      lessons: [pronouns],
      assessment: [
        gap('es-a1-ua8-1', 'Nosotros ___ (ser) de Argelia.', ['somos'], 'somos.'),
        gap('es-a1-ua8-2', 'Ustedes ___ (trabajar) mucho.', ['trabajan'], 'ustedes → -an.'),
        gap('es-a1-ua8-3', 'Yo ___ (vivir) con mi familia.', ['vivo'], 'yo → -o.'),
        gap('es-a1-ua8-4', 'Vosotros ___ (comer) muy tarde.', ['coméis'], '-er, vosotros → -éis.'),
        mc('es-a1-ua8-5', 'grammar', 'Which is correct?', 'Ella es arquitecta.', ['Ella es una arquitecta.', 'Ella eres arquitecta.', 'Ella son arquitecta.'], 'No article; ella es.'),
        mc('es-a1-ua8-6', 'grammar', 'Which pronoun is used only in Spain?', 'vosotros', ['ustedes', 'nosotros', 'ellos'], 'vosotros = Spain.'),
        spot('es-a1-ua8-7', 'Mis hermanos es estudiantes .', 2, 'son', 'Mis hermanos = ellos → son.'),
        fix('es-a1-ua8-8', 'Nosotros escribemos correos.', ['Nosotros escribimos correos.', 'Escribimos correos.'], '-ir → -imos.'),
      ],
    },
  ],
};
