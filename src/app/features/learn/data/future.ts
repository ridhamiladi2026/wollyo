import type { CourseLanguage, FutureTrack, Lesson } from '../../../shared/models';
import { dialogue, fix, gap, match, mc, order, speaking, translate, writing } from './build';

/* "Learn for your future": career language, outside the A1–C1 sequence. */

const enInterview: Lesson = {
  id: 'en-future-interview-1',
  language: 'en',
  level: 'B1',
  glossLanguage: 'French',
  title: 'Job interviews: presenting yourself and your experience',
  objectives: [
    'Answer “Tell me about yourself” with a clear structure',
    'Describe experience with the present perfect and past simple',
    'Use professional vocabulary for skills and achievements',
  ],
  minutes: 45,
  difficulty: 2,
  prerequisites: [],
  intro: [
    'Most interviews in English start with the same questions: “Tell me about yourself”, “Why do you want this job?”, “What are your strengths?”. Prepared, well-structured answers make a strong first impression.',
    'A useful structure for “Tell me about yourself” is PRESENT → PAST → FUTURE: what you do now, relevant experience, and why this role is your next step. Keep it to about one minute.',
    'Grammar matters here: use the present perfect for experience without a finished time (“I have managed a team of five”) and the past simple for finished periods (“In 2024 I worked at…”).',
  ],
  vocabulary: [
    { term: 'responsible for', translation: 'responsable de', example: 'I was responsible for customer support.', exampleTranslation: 'J’étais responsable du support client.' },
    { term: 'to manage', translation: 'gérer, diriger', example: 'I managed a budget of €20,000.', exampleTranslation: 'J’ai géré un budget de 20 000 €.' },
    { term: 'to improve', translation: 'améliorer', example: 'I improved response times by 30%.', exampleTranslation: 'J’ai amélioré les délais de réponse de 30 %.' },
    { term: 'a strength / a weakness', translation: 'une force / une faiblesse', example: 'My main strength is problem-solving.', exampleTranslation: 'Ma principale force est la résolution de problèmes.' },
    { term: 'a team player', translation: 'quelqu’un qui a l’esprit d’équipe', example: 'I’m a team player but I can also work independently.', exampleTranslation: 'J’ai l’esprit d’équipe mais je peux aussi travailler en autonomie.' },
    { term: 'an internship', translation: 'un stage', example: 'I did a six-month internship at a start-up.', exampleTranslation: 'J’ai fait un stage de six mois dans une start-up.' },
    { term: 'a deadline', translation: 'une échéance, une date limite', example: 'We always met our deadlines.', exampleTranslation: 'Nous avons toujours respecté nos délais.' },
    { term: 'to be fluent in', translation: 'parler couramment', example: 'I’m fluent in Arabic and French.', exampleTranslation: 'Je parle couramment arabe et français.' },
    { term: 'to apply for', translation: 'postuler à', example: 'I’m applying for the junior analyst position.', exampleTranslation: 'Je postule au poste d’analyste junior.' },
  ],
  grammar: [
    {
      title: 'Present perfect vs past simple for experience',
      steps: [
        'Present perfect (have / has + past participle) = experience up to now, no finished time: I have worked with international clients.',
        'Past simple = a finished time or job: I worked at Orange from 2022 to 2024.',
        'Use “for” + period and “since” + starting point with the present perfect: I have studied German for two years / since 2024.',
        'Never use the present perfect with a finished time expression: NOT “I have worked there in 2023”.',
      ],
      table: {
        head: ['Present perfect', 'Past simple'],
        rows: [
          ['I have led three projects.', 'Last year I led a project for a bank.'],
          ['She has worked in sales for five years.', 'She worked in sales from 2019 to 2024.'],
          ['Have you ever used Python?', 'Did you use Python in your last job?'],
        ],
      },
      examples: [
        { text: 'I have organised several events for students. In 2025, I organised a job fair with 40 companies.', translation: 'J’ai organisé plusieurs événements pour étudiants. En 2025, j’ai organisé un salon de l’emploi avec 40 entreprises.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'I have worked there in 2023.', right: 'I worked there in 2023.', why: 'Finished time (in 2023) → past simple.' },
    { wrong: 'I am working here since two years.', right: 'I have been working / have worked here for two years.', why: 'Duration up to now → present perfect + for.' },
    { wrong: 'My weakness is that I’m a perfectionist. (with no example)', right: 'I sometimes spend too long on details, so I now set time limits for each task.', why: 'Give a real weakness and show what you do about it.' },
  ],
  compare: [
    { a: 'I’m responsible for… (now)', b: 'I was responsible for… (previous job)', note: 'Match the tense to the period.' },
    { a: 'experience (uncountable): I have experience in marketing.', b: 'an experience (countable): Working abroad was a great experience.', note: 'Don’t say “I have an experience in marketing”.' },
  ],
  reading: {
    title: 'A strong answer to “Tell me about yourself”',
    kind: 'dialogue',
    setting: 'An online interview for a junior data analyst position.',
    lines: [
      { speaker: 'Interviewer', text: 'So, Meriem, tell me a little about yourself.', translation: 'Alors, Meriem, parlez-moi un peu de vous.' },
      { speaker: 'Meriem', text: 'Of course. I’m a final-year statistics student at the University of Tunis.', translation: 'Bien sûr. Je suis étudiante en dernière année de statistiques à l’Université de Tunis.' },
      { speaker: 'Meriem', text: 'Last summer I did an internship at a telecom company, where I analysed customer data and built a dashboard for the sales team.', translation: 'L’été dernier, j’ai fait un stage dans une entreprise de télécoms, où j’ai analysé des données clients et créé un tableau de bord pour l’équipe commerciale.' },
      { speaker: 'Meriem', text: 'I’ve also completed two online courses in SQL and Python.', translation: 'J’ai aussi suivi deux cours en ligne de SQL et Python.' },
      { speaker: 'Meriem', text: 'I’m applying for this role because I want to work with international data, and your company works in twelve countries.', translation: 'Je postule à ce poste parce que je veux travailler avec des données internationales, et votre entreprise est présente dans douze pays.' },
      { speaker: 'Interviewer', text: 'Great. What would you say is your main strength?', translation: 'Très bien. Quelle est votre principale force ?' },
      { speaker: 'Meriem', text: 'I’m good at explaining numbers to non-experts. For example, my dashboard helped the sales team reduce their weekly report time from three hours to one.', translation: 'Je sais bien expliquer les chiffres aux non-spécialistes. Par exemple, mon tableau de bord a aidé l’équipe à réduire le temps de son rapport hebdomadaire de trois heures à une.' },
    ],
  },
  listening: {
    title: 'An interviewer’s feedback',
    focus: 'gist',
    setting: 'A recruiter gives feedback to a candidate after a practice interview.',
    script: [
      { speaker: 'Recruiter', text: 'Your introduction was clear and well organised. You described your internship with concrete results, which is excellent.' },
      { speaker: 'Recruiter', text: 'However, when I asked about your weaknesses, your answer was too general. Next time, give a real example and explain how you’re improving.' },
    ],
    questions: [
      mc('en-future-int-l1', 'listening', 'What did the candidate do well?', 'Gave a clear introduction with concrete results', ['Talked about weaknesses', 'Asked good questions', 'Spoke very fast'], 'Clear, organised, concrete results.'),
      mc('en-future-int-l2', 'listening', 'What should the candidate improve?', 'The answer about weaknesses', ['The introduction', 'Their CV', 'Their pronunciation'], '“your answer was too general”.'),
    ],
  },
  pronunciation: {
    tips: [
      'Stress the key results: “I reduced the time by THIRTY percent.”',
      'Pause briefly between the three parts of your introduction.',
    ],
    drills: [{ text: 'I’ve worked… I’ve managed… I’ve improved…', note: 'contract “I have” to “I’ve”' }],
  },
  guided: [
    {
      task: 'Turn this note into an interview sentence: “2024 – internship – Ooredoo – social media – +25% followers”.',
      steps: [
        'Finished time (2024) → past simple.',
        'Say what you did: I did an internship at Ooredoo, where I managed social media accounts.',
        'Add the result with a number: and increased followers by 25%.',
      ],
      answer: 'In 2024 I did an internship at Ooredoo, where I managed social media accounts and increased followers by 25%.',
    },
  ],
  exercises: [
    mc('en-future-int-e1', 'grammar', 'I ___ in a call centre from 2022 to 2023.', 'worked', ['have worked', 'am working', 'work'], 'Finished period → past simple.', { objective: 1 }),
    mc('en-future-int-e2', 'grammar', 'I ___ German for three years, and I still take classes.', 'have studied', ['studied', 'study', 'am study'], 'Up to now → present perfect.', { objective: 1 }),
    match('en-future-int-e3', 'Match the expression with its meaning.', [['a deadline', 'a date by which work must be finished'], ['a team player', 'someone who works well with others'], ['to apply for', 'to ask formally for a job'], ['fluent', 'able to speak easily and well']], 'Interview vocabulary.', { objective: 2 }),
    gap('en-future-int-e4', 'I was ___ for organising the weekly meetings.', ['responsible'], 'responsible for + -ing / noun.', { objective: 2 }),
    order('en-future-int-e5', 'I have experience in customer service', 'experience is uncountable here: no “an”.', { objective: 2 }),
    fix('en-future-int-e6', 'I have an experience in marketing.', ['I have experience in marketing.'], 'experience (field of work) is uncountable.', { objective: 2 }),
    dialogue('en-future-int-e7', [['Interviewer', 'Why do you want to work for us?'], ['You', '…']], 1, 'Because your company works on renewable energy, and I want to use my engineering skills in that field.', ['Because I need money.', 'I don’t know, my friend told me.', 'Because the office is near my house.'], 'Link the company’s work to your skills and goals.', { objective: 0 }),
    translate('en-future-int-e8', 'J’ai fait un stage de trois mois dans une banque.', ['I did a three-month internship at a bank.', 'I did a three-month internship in a bank.', 'I completed a three-month internship at a bank.'], '“three-month” is an adjective: no -s.', { objective: 1, prompt: 'Translate into English.' }),
    writing('en-future-int-w1', 'Write your answer to “Tell me about yourself” (present → past → future).', [80, 130], ['what I do now', 'one past experience with a concrete result', 'why I want this role', 'present perfect and past simple used correctly'], 'I’m a recent graduate in software engineering from ENSI. During my final-year project I developed a mobile app for a local clinic; it now handles about 200 appointments a week. I have also worked part-time as a tutor for two years, which taught me to explain complex ideas simply. I’m applying for this junior developer role because I want to build products used in several countries, and I know your team works in agile, which I enjoy.', { objective: 0 }),
    speaking('en-future-int-s1', 'Answer aloud: “What is your greatest strength?” Give one example with a result.', 'My greatest strength is organisation. In my last internship I created a shared planning tool, and the team stopped missing deadlines.', ['name the strength', 'give a real example', 'end with a result']),
  ],
  summary: [
    '“Tell me about yourself”: present → past → future, about one minute.',
    'Present perfect for experience up to now; past simple for finished periods.',
    'Back every strength with a concrete example and a result.',
    'experience (uncountable) / an experience (one event).',
  ],
  quiz: [
    mc('en-future-int-q1', 'grammar', 'Which is correct?', 'I worked there in 2023.', ['I have worked there in 2023.', 'I am working there in 2023.'], 'Finished time → past simple.', { objective: 1 }),
    mc('en-future-int-q2', 'vocabulary', 'A good answer about a weakness…', 'gives a real example and shows improvement', ['says you have no weaknesses', 'lists many weaknesses'], 'Honest + action.', { objective: 0 }),
    gap('en-future-int-q3', 'I’m ___ for the marketing assistant position.', ['applying'], 'apply for.', { objective: 2 }),
  ],
};

const frInterview: Lesson = {
  id: 'fr-future-interview-1',
  language: 'fr',
  level: 'B1',
  title: 'L’entretien d’embauche : se présenter et parler de son parcours',
  objectives: [
    'Répondre à « Présentez-vous » avec une structure claire',
    'Raconter son expérience au passé composé et à l’imparfait',
    'Utiliser le registre formel (vouvoiement, conditionnel de politesse)',
  ],
  minutes: 45,
  difficulty: 2,
  prerequisites: [],
  intro: [
    'In French-speaking job interviews, the recruiter always uses “vous”, and so must you, from the first to the last minute.',
    'The first question is almost always “Pouvez-vous vous présenter ?” A good answer follows the same PRESENT → PAST → FUTURE structure: your current situation, your “parcours” (studies and experience), and your “projet professionnel”.',
    'Use the passé composé for completed actions (“J’ai effectué un stage…”) and the imparfait for background and descriptions (“J’étais chargée de…”, “L’équipe comptait dix personnes”).',
  ],
  vocabulary: [
    { term: 'le parcours', translation: 'background (studies and career)', example: 'Pouvez-vous me parler de votre parcours ?', exampleTranslation: 'Can you tell me about your background?' },
    { term: 'effectuer un stage', translation: 'to do an internship', example: 'J’ai effectué un stage de six mois chez Airbus.', exampleTranslation: 'I did a six-month internship at Airbus.' },
    { term: 'être chargé(e) de', translation: 'to be in charge of', example: 'J’étais chargée de la communication.', exampleTranslation: 'I was in charge of communication.' },
    { term: 'un atout', translation: 'an asset, a strength', example: 'Mon trilinguisme est un atout.', exampleTranslation: 'Being trilingual is an asset.' },
    { term: 'un point faible', translation: 'a weakness', example: 'Mon point faible ? Je délègue difficilement.', exampleTranslation: 'My weakness? I find it hard to delegate.' },
    { term: 'le poste', translation: 'the position, the job', example: 'Je suis très motivé par ce poste.', exampleTranslation: 'I am very motivated by this position.' },
    { term: 'le projet professionnel', translation: 'career plan', example: 'Mon projet professionnel est de devenir cheffe de projet.', exampleTranslation: 'My career plan is to become a project manager.' },
    { term: 'maîtriser', translation: 'to master, to be proficient in', example: 'Je maîtrise Excel et Power BI.', exampleTranslation: 'I am proficient in Excel and Power BI.' },
    { term: 'je souhaiterais', translation: 'I would like (polite)', example: 'Je souhaiterais en savoir plus sur l’équipe.', exampleTranslation: 'I would like to know more about the team.' },
  ],
  grammar: [
    {
      title: 'Passé composé et imparfait dans un récit professionnel',
      steps: [
        'Passé composé = completed actions and results: J’ai créé un site web. J’ai augmenté les ventes de 15 %.',
        'Imparfait = context, descriptions, ongoing responsibilities: Je travaillais dans une PME. J’étais responsable des clients.',
        'Typical pattern: imparfait for the setting + passé composé for the action: Quand je travaillais chez X, j’ai lancé un nouveau projet.',
        'Depuis + present for something still true: Je travaille chez Y depuis deux ans.',
      ],
      table: {
        head: ['Imparfait (contexte)', 'Passé composé (action, résultat)'],
        rows: [
          ['J’étais stagiaire au service marketing.', 'J’ai organisé un salon professionnel.'],
          ['L’équipe comptait huit personnes.', 'Nous avons réduit les coûts de 10 %.'],
          ['Je m’occupais des réseaux sociaux.', 'J’ai doublé le nombre d’abonnés.'],
        ],
      },
      examples: [
        { text: 'Lorsque j’étais en stage chez Vermeg, j’ai développé un outil de reporting.', translation: 'When I was an intern at Vermeg, I developed a reporting tool.' },
      ],
    },
    {
      title: 'Le conditionnel de politesse',
      steps: [
        'Use the conditional to soften requests and questions: je voudrais, je souhaiterais, j’aimerais, pourriez-vous…',
        'Formation: future stem + imparfait endings: vouloir → voudr- + -ais = je voudrais.',
        'At the end of the interview: “J’aimerais savoir quelles seraient les prochaines étapes.”',
      ],
      examples: [
        { text: 'Pourriez-vous me préciser les missions du poste ?', translation: 'Could you tell me more about the job’s tasks?' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'J’ai fait un stage où j’ai été chargé de la communication pendant six mois. (OK) / Je faisais un stage en 2024 et j’organisais un salon. (when describing one event)', right: 'En 2024, j’ai effectué un stage et j’ai organisé un salon.', why: 'Single completed actions → passé composé.' },
    { wrong: 'Tu peux me dire le salaire ?', right: 'Pourriez-vous m’indiquer la fourchette de salaire ?', why: 'Always vous, and the conditional is more polite.' },
    { wrong: 'Je travaille ici depuis deux ans, j’ai travaillé ici depuis deux ans.', right: 'Je travaille ici depuis deux ans.', why: 'depuis + present for an ongoing situation.' },
  ],
  compare: [
    { a: 'Je veux ce poste.', b: 'Je souhaiterais rejoindre votre équipe.', note: 'Same idea, but the second is the expected register.' },
    { a: 'un stage (internship)', b: 'un emploi / un CDI (permanent job)', note: 'CDI = contrat à durée indéterminée; CDD = fixed-term contract.' },
  ],
  reading: {
    title: 'Une bonne réponse à « Présentez-vous »',
    kind: 'dialogue',
    setting: 'Entretien pour un poste d’assistante marketing à Lyon.',
    lines: [
      { speaker: 'Recruteur', text: 'Bonjour, Madame Gharbi. Pouvez-vous vous présenter ?', translation: 'Hello, Ms Gharbi. Can you introduce yourself?' },
      { speaker: 'Amel', text: 'Bien sûr. Je suis titulaire d’un master en marketing digital de l’Université de Sfax.', translation: 'Of course. I hold a master’s degree in digital marketing from the University of Sfax.' },
      { speaker: 'Amel', text: 'L’année dernière, j’ai effectué un stage de six mois dans une agence de communication. J’étais chargée des réseaux sociaux de trois clients.', translation: 'Last year I did a six-month internship at a communications agency. I was in charge of the social media of three clients.' },
      { speaker: 'Amel', text: 'Pour l’un d’eux, j’ai lancé une campagne qui a augmenté l’engagement de 40 %.', translation: 'For one of them, I launched a campaign that increased engagement by 40%.' },
      { speaker: 'Amel', text: 'Aujourd’hui, je souhaiterais rejoindre une entreprise internationale comme la vôtre, car je parle arabe, français et anglais.', translation: 'Today I would like to join an international company like yours, because I speak Arabic, French and English.' },
      { speaker: 'Recruteur', text: 'Très bien. Quel est, selon vous, votre principal atout ?', translation: 'Very good. What would you say is your main asset?' },
    ],
  },
  listening: {
    title: 'La fin de l’entretien',
    focus: 'detail',
    setting: 'Le recruteur conclut l’entretien.',
    script: [
      { speaker: 'Recruteur', text: 'Avez-vous des questions ?' },
      { speaker: 'Candidat', text: 'Oui, pourriez-vous me dire quelles seraient les prochaines étapes du recrutement ?' },
      { speaker: 'Recruteur', text: 'Bien sûr. Nous vous recontacterons d’ici vendredi pour un second entretien avec la directrice.' },
    ],
    questions: [
      mc('fr-future-int-l1', 'listening', 'What does the candidate ask about?', 'The next steps of the process', ['The salary', 'Holidays', 'The office address'], '“les prochaines étapes”.'),
      mc('fr-future-int-l2', 'listening', 'When will the company call back?', 'By Friday', ['Tomorrow', 'Next month', 'On Monday'], '“d’ici vendredi”.'),
      mc('fr-future-int-l3', 'listening', 'Who leads the second interview?', 'The director', ['The same recruiter', 'A colleague', 'HR assistant'], '“avec la directrice”.'),
    ],
  },
  pronunciation: {
    tips: ['Speak calmly; French recruiters value clear, structured speech.', 'Liaison in “vous‿avez”, “nous‿avons” sounds polished.'],
    drills: [{ text: 'Je souhaiterais rejoindre votre équipe.', note: '“swé-tə-ré”' }],
  },
  guided: [
    {
      task: 'Transform: “2024 – stage – Tunisie Telecom – service client – satisfaction +20 %”.',
      steps: ['Completed internship → passé composé: J’ai effectué un stage…', 'Responsibility → imparfait: où j’étais chargé du service client.', 'Result → passé composé: J’ai contribué à augmenter la satisfaction de 20 %.'],
      answer: 'En 2024, j’ai effectué un stage chez Tunisie Telecom, où j’étais chargé du service client ; j’ai contribué à augmenter la satisfaction de 20 %.',
    },
  ],
  exercises: [
    mc('fr-future-int-e1', 'grammar', 'Pendant mon stage, je ___ des réseaux sociaux. (ongoing responsibility)', 'm’occupais', ['me suis occupé', 'm’occupe', 'm’occuperai'], 'Ongoing responsibility → imparfait.', { objective: 1 }),
    mc('fr-future-int-e2', 'grammar', 'En mars, nous ___ un nouveau produit. (single event)', 'avons lancé', ['lancions', 'lançons', 'lancerons'], 'Single completed action → passé composé.', { objective: 1 }),
    gap('fr-future-int-e3', 'Je ___ (vouloir, conditionnel) en savoir plus sur le poste.', [['voudrais']], 'vouloir → voudr- + -ais.', { objective: 2 }),
    match('fr-future-int-e4', 'Associez le mot et sa définition.', [['un atout', 'un point fort'], ['le parcours', 'les études et l’expérience'], ['un CDI', 'un contrat permanent'], ['maîtriser', 'savoir très bien utiliser']], 'Vocabulaire de l’entretien.', { objective: 2 }),
    fix('fr-future-int-e5', 'Tu peux me parler de l’équipe ?', ['Pourriez-vous me parler de l’équipe ?', "Pourriez-vous me parler de l'équipe ?", 'Pouvez-vous me parler de l’équipe ?', "Pouvez-vous me parler de l'équipe ?"], 'Always vous in an interview; the conditional is more polite.', { objective: 2 }),
    order('fr-future-int-e6', 'Je travaille chez Orange depuis deux ans', 'depuis + présent.', { objective: 1 }),
    dialogue('fr-future-int-e7', [['Recruteur', 'Pourquoi notre entreprise ?'], ['Vous', '…']], 1, 'Parce que vous travaillez dans l’énergie solaire et que mon master porte sur ce domaine.', ['Parce que c’est près de chez moi.', 'Je ne sais pas trop.', 'Pour le salaire, surtout.'], 'Link the company to your profile.', { objective: 0 }),
    translate('fr-future-int-e8', 'I was in charge of three clients.', ['J’étais chargé de trois clients.', "J'étais chargé de trois clients.", 'J’étais chargée de trois clients.', "J'étais chargée de trois clients.", 'J’étais responsable de trois clients.', "J'étais responsable de trois clients."], 'être chargé(e) de, imparfait.', { objective: 1 }),
    writing('fr-future-int-w1', 'Rédigez votre réponse à « Présentez-vous » (situation actuelle → parcours → projet).', [80, 130], ['ma situation actuelle', 'une expérience avec un résultat chiffré', 'mon projet et le lien avec le poste', 'passé composé / imparfait corrects', 'registre formel'], 'Je suis diplômé en génie industriel de l’ENIT. Lors de mon projet de fin d’études chez un équipementier automobile, j’étais chargé d’optimiser une ligne de production : j’ai réduit les temps d’arrêt de 12 %. Je maîtrise Lean et SAP, et je parle arabe, français et anglais. Aujourd’hui, je souhaiterais rejoindre votre site de Lyon, car vos projets d’automatisation correspondent exactement à mon projet professionnel.', { objective: 0 }),
    speaking('fr-future-int-s1', 'Répondez à voix haute : « Quel est votre point faible ? »', 'J’ai parfois du mal à déléguer. Depuis un an, je planifie les tâches de l’équipe dans un outil partagé, ce qui m’aide à faire confiance à mes collègues.', ['un vrai point faible', 'ce que vous faites pour progresser']),
  ],
  summary: [
    'Vouvoiement du début à la fin.',
    'Présentez-vous : situation → parcours → projet.',
    'Imparfait pour le contexte, passé composé pour les actions et résultats.',
    'Conditionnel de politesse : je souhaiterais, pourriez-vous…',
  ],
  quiz: [
    mc('fr-future-int-q1', 'grammar', 'J’___ responsable de la logistique. (description)', 'étais', ['ai été', 'serai'], 'Description → imparfait.', { objective: 1 }),
    mc('fr-future-int-q2', 'vocabulary', 'Which question is appropriate at the end of an interview?', 'Quelles seraient les prochaines étapes ?', ['C’est fini ?', 'Tu me rappelles ?'], 'Formal and useful.', { objective: 2 }),
    gap('fr-future-int-q3', 'Je ___ (souhaiter, conditionnel) rejoindre votre équipe.', ['souhaiterais'], 'Conditionnel de politesse.', { objective: 2 }),
  ],
};

/** Career tracks per language. Tracks without lessons yet are shown as "in preparation". */
export function futureTracks(language: CourseLanguage): FutureTrack[] {
  const interview = { en: [enInterview], fr: [frInterview] }[language as 'en' | 'fr'] ?? [];
  return [
    {
      id: `${language}-future-interview`,
      title: 'Job interviews',
      description: 'Present yourself, talk about your experience and answer common questions.',
      icon: 'briefcase',
      recommendedLevel: 'B1',
      lessons: interview,
    },
    {
      id: `${language}-future-cv`,
      title: 'CV and cover letters',
      description: 'Action verbs, describing achievements and formal letter conventions.',
      icon: 'file-text',
      recommendedLevel: 'B1',
      lessons: [],
    },
    {
      id: `${language}-future-workplace`,
      title: 'Workplace communication',
      description: 'Meetings, emails, small talk and polite disagreement.',
      icon: 'users',
      recommendedLevel: 'B1',
      lessons: [],
    },
    {
      id: `${language}-future-university`,
      title: 'University and scholarships',
      description: 'Applications, motivation letters, lectures and academic emails.',
      icon: 'graduation',
      recommendedLevel: 'B2',
      lessons: [],
    },
    {
      id: `${language}-future-relocation`,
      title: 'Relocation',
      description: 'Housing, administration, banks, doctors and settling in.',
      icon: 'globe',
      recommendedLevel: 'A2',
      lessons: [],
    },
  ];
}
