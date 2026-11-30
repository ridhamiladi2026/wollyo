import type { CourseLanguage, CourseLevel } from '../../../shared/models';

/**
 * Conversation topics for the writing chat. Each topic is a short interview: the partner asks
 * the questions in order, in the language being learned. Reactions are short, neutral replies
 * shown before the next question when no AI partner is available.
 */
export interface ChatTopic {
  id: string;
  level: CourseLevel;
  icon: 'user' | 'clock' | 'heart' | 'globe' | 'briefcase' | 'compass' | 'laptop' | 'droplet';
  title: string;
  questions: Record<CourseLanguage, string[]>;
}

export const REACTIONS: Record<CourseLanguage, string[]> = {
  en: ['Thanks!', 'Interesting!', 'I see.', 'That sounds great.', 'Good to know.'],
  fr: ['Merci !', 'Intéressant !', 'Je vois.', 'Ça a l’air bien.', 'C’est noté.'],
  de: ['Danke!', 'Interessant!', 'Verstehe.', 'Das klingt gut.', 'Gut zu wissen.'],
  es: ['¡Gracias!', '¡Qué interesante!', 'Ya veo.', 'Suena genial.', 'Bueno saberlo.'],
};

export const CLOSING: Record<CourseLanguage, string> = {
  en: 'Thank you for this conversation! Look at your summary below.',
  fr: 'Merci pour cette conversation ! Regarde ton résumé ci-dessous.',
  de: 'Danke für das Gespräch! Unten findest du deine Zusammenfassung.',
  es: '¡Gracias por la conversación! Mira tu resumen abajo.',
};

export const CHAT_TOPICS: ChatTopic[] = [
  {
    id: 'about-you',
    level: 'A1',
    icon: 'user',
    title: 'About you',
    questions: {
      en: ['Hi! What’s your name and where are you from?', 'Where do you live now?', 'What languages do you speak?', 'Do you work or study?', 'What do you like doing at the weekend?'],
      fr: ['Salut ! Comment tu t’appelles et d’où viens-tu ?', 'Où est-ce que tu habites maintenant ?', 'Quelles langues est-ce que tu parles ?', 'Tu travailles ou tu étudies ?', 'Qu’est-ce que tu aimes faire le week-end ?'],
      de: ['Hallo! Wie heißt du und woher kommst du?', 'Wo wohnst du jetzt?', 'Welche Sprachen sprichst du?', 'Arbeitest du oder studierst du?', 'Was machst du gern am Wochenende?'],
      es: ['¡Hola! ¿Cómo te llamas y de dónde eres?', '¿Dónde vives ahora?', '¿Qué idiomas hablas?', '¿Trabajas o estudias?', '¿Qué te gusta hacer el fin de semana?'],
    },
  },
  {
    id: 'daily-routine',
    level: 'A1',
    icon: 'clock',
    title: 'Your day',
    questions: {
      en: ['What time do you usually get up?', 'What do you eat for breakfast?', 'How do you go to work or school?', 'What do you do in the evening?', 'What time do you go to bed?'],
      fr: ['À quelle heure est-ce que tu te lèves d’habitude ?', 'Qu’est-ce que tu manges au petit-déjeuner ?', 'Comment est-ce que tu vas au travail ou à l’école ?', 'Qu’est-ce que tu fais le soir ?', 'À quelle heure est-ce que tu te couches ?'],
      de: ['Wann stehst du normalerweise auf?', 'Was isst du zum Frühstück?', 'Wie fährst du zur Arbeit oder zur Schule?', 'Was machst du am Abend?', 'Wann gehst du ins Bett?'],
      es: ['¿A qué hora te levantas normalmente?', '¿Qué desayunas?', '¿Cómo vas al trabajo o a clase?', '¿Qué haces por la tarde o por la noche?', '¿A qué hora te acuestas?'],
    },
  },
  {
    id: 'food',
    level: 'A2',
    icon: 'heart',
    title: 'Food and cooking',
    questions: {
      en: ['What is your favourite dish, and why?', 'Can you cook? What did you cook last time?', 'What do people eat on special days in your country?', 'Do you prefer eating at home or in restaurants?', 'Describe a meal you will never forget.'],
      fr: ['Quel est ton plat préféré, et pourquoi ?', 'Tu sais cuisiner ? Qu’est-ce que tu as préparé la dernière fois ?', 'Qu’est-ce qu’on mange pendant les fêtes dans ton pays ?', 'Tu préfères manger à la maison ou au restaurant ?', 'Décris un repas que tu n’oublieras jamais.'],
      de: ['Was ist dein Lieblingsessen und warum?', 'Kannst du kochen? Was hast du zuletzt gekocht?', 'Was isst man an Festtagen in deinem Land?', 'Isst du lieber zu Hause oder im Restaurant?', 'Beschreib ein Essen, das du nie vergessen wirst.'],
      es: ['¿Cuál es tu plato favorito y por qué?', '¿Sabes cocinar? ¿Qué cocinaste la última vez?', '¿Qué se come en los días de fiesta en tu país?', '¿Prefieres comer en casa o en restaurantes?', 'Describe una comida que nunca olvidarás.'],
    },
  },
  {
    id: 'holiday',
    level: 'A2',
    icon: 'compass',
    title: 'Your last holiday',
    questions: {
      en: ['Where did you go on your last holiday?', 'Who did you go with?', 'What did you do there?', 'What was the best moment?', 'Where would you like to go next time?'],
      fr: ['Où es-tu allé(e) pendant tes dernières vacances ?', 'Avec qui es-tu parti(e) ?', 'Qu’est-ce que tu as fait là-bas ?', 'Quel a été le meilleur moment ?', 'Où aimerais-tu aller la prochaine fois ?'],
      de: ['Wohin bist du in deinem letzten Urlaub gefahren?', 'Mit wem bist du gefahren?', 'Was hast du dort gemacht?', 'Was war der schönste Moment?', 'Wohin möchtest du das nächste Mal fahren?'],
      es: ['¿Adónde fuiste en tus últimas vacaciones?', '¿Con quién fuiste?', '¿Qué hiciste allí?', '¿Cuál fue el mejor momento?', '¿Adónde te gustaría ir la próxima vez?'],
    },
  },
  {
    id: 'work-studies',
    level: 'B1',
    icon: 'briefcase',
    title: 'Work and studies',
    questions: {
      en: ['Tell me about your studies or your job. What do you enjoy most about it?', 'What was the most difficult moment in your studies or career so far?', 'Where do you see yourself in five years?', 'Would you like to work abroad? Why or why not?', 'What advice would you give to someone starting in your field?'],
      fr: ['Parle-moi de tes études ou de ton travail. Qu’est-ce qui te plaît le plus ?', 'Quel a été le moment le plus difficile de ton parcours jusqu’ici ?', 'Où te vois-tu dans cinq ans ?', 'Aimerais-tu travailler à l’étranger ? Pourquoi ?', 'Quel conseil donnerais-tu à quelqu’un qui commence dans ton domaine ?'],
      de: ['Erzähl mir von deinem Studium oder deinem Job. Was gefällt dir daran am meisten?', 'Was war bisher der schwierigste Moment in deinem Studium oder Beruf?', 'Wo siehst du dich in fünf Jahren?', 'Möchtest du im Ausland arbeiten? Warum (nicht)?', 'Welchen Rat würdest du jemandem geben, der in deinem Bereich anfängt?'],
      es: ['Háblame de tus estudios o de tu trabajo. ¿Qué es lo que más te gusta?', '¿Cuál ha sido el momento más difícil de tu carrera hasta ahora?', '¿Dónde te ves dentro de cinco años?', '¿Te gustaría trabajar en el extranjero? ¿Por qué?', '¿Qué consejo le darías a alguien que empieza en tu campo?'],
    },
  },
  {
    id: 'abroad',
    level: 'B1',
    icon: 'globe',
    title: 'Living abroad',
    questions: {
      en: ['Have you ever lived or travelled abroad? Tell me about it.', 'What would be the hardest thing about living in another country?', 'How can people prepare before moving abroad?', 'Should students spend a year abroad? Give your opinion.', 'Which country would you choose, and why?'],
      fr: ['As-tu déjà vécu ou voyagé à l’étranger ? Raconte-moi.', 'Qu’est-ce qui serait le plus difficile si tu vivais dans un autre pays ?', 'Comment peut-on se préparer avant de partir vivre à l’étranger ?', 'Les étudiants devraient-ils passer une année à l’étranger ? Donne ton avis.', 'Quel pays choisirais-tu, et pourquoi ?'],
      de: ['Hast du schon einmal im Ausland gelebt oder bist gereist? Erzähl mal.', 'Was wäre am schwierigsten, wenn du in einem anderen Land leben würdest?', 'Wie kann man sich auf einen Umzug ins Ausland vorbereiten?', 'Sollten Studierende ein Jahr im Ausland verbringen? Was meinst du?', 'Welches Land würdest du wählen und warum?'],
      es: ['¿Has vivido o viajado alguna vez al extranjero? Cuéntame.', '¿Qué sería lo más difícil de vivir en otro país?', '¿Cómo puede uno prepararse antes de mudarse al extranjero?', '¿Deberían los estudiantes pasar un año en el extranjero? Da tu opinión.', '¿Qué país elegirías y por qué?'],
    },
  },
  {
    id: 'technology',
    level: 'B2',
    icon: 'laptop',
    title: 'Technology and society',
    questions: {
      en: ['How has technology changed the way you learn or work?', 'Do you think social media does more harm than good? Explain your view.', 'Should children have smartphones? At what age, and why?', 'Which job do you think artificial intelligence will change the most?', 'What is one technology you could not live without, and what would you do without it?'],
      fr: ['Comment la technologie a-t-elle changé ta façon d’apprendre ou de travailler ?', 'Penses-tu que les réseaux sociaux font plus de mal que de bien ? Explique ton point de vue.', 'Les enfants devraient-ils avoir un smartphone ? À quel âge, et pourquoi ?', 'Quel métier l’intelligence artificielle va-t-elle le plus transformer, selon toi ?', 'Sans quelle technologie ne pourrais-tu pas vivre, et que ferais-tu sans elle ?'],
      de: ['Wie hat die Technik deine Art zu lernen oder zu arbeiten verändert?', 'Schaden soziale Medien mehr, als sie nützen? Begründe deine Meinung.', 'Sollten Kinder ein Smartphone haben? Ab welchem Alter und warum?', 'Welchen Beruf wird künstliche Intelligenz deiner Meinung nach am meisten verändern?', 'Ohne welche Technik könntest du nicht leben, und was würdest du ohne sie tun?'],
      es: ['¿Cómo ha cambiado la tecnología tu forma de aprender o de trabajar?', '¿Crees que las redes sociales hacen más daño que bien? Explica tu punto de vista.', '¿Deberían los niños tener un smartphone? ¿A qué edad y por qué?', '¿Qué profesión crees que va a cambiar más con la inteligencia artificial?', '¿Sin qué tecnología no podrías vivir, y qué harías sin ella?'],
    },
  },
  {
    id: 'environment',
    level: 'C1',
    icon: 'droplet',
    title: 'Climate and responsibility',
    questions: {
      en: ['To what extent are individuals, rather than governments, responsible for tackling climate change?', 'Some argue that economic growth and environmental protection are incompatible. Do you agree?', 'How should the costs of the energy transition be shared between rich and poor countries?', 'Which measure would have the greatest impact in your country, and what obstacles would it face?', 'If you could convince one group of people to change one habit, who and what would it be?'],
      fr: ['Dans quelle mesure les individus, plutôt que les États, sont-ils responsables de la lutte contre le changement climatique ?', 'Certains estiment que croissance économique et protection de l’environnement sont incompatibles. Qu’en penses-tu ?', 'Comment répartir le coût de la transition énergétique entre pays riches et pays pauvres ?', 'Quelle mesure aurait le plus d’impact dans ton pays, et à quels obstacles se heurterait-elle ?', 'Si tu pouvais convaincre un groupe de personnes de changer une habitude, lequel et laquelle ?'],
      de: ['Inwieweit sind eher Einzelne als Regierungen für den Klimaschutz verantwortlich?', 'Manche meinen, Wirtschaftswachstum und Umweltschutz seien unvereinbar. Wie siehst du das?', 'Wie sollten die Kosten der Energiewende zwischen reichen und armen Ländern verteilt werden?', 'Welche Maßnahme hätte in deinem Land die größte Wirkung, und auf welche Hindernisse würde sie stoßen?', 'Wenn du eine Gruppe von Menschen überzeugen könntest, eine Gewohnheit zu ändern: welche und welche?'],
      es: ['¿Hasta qué punto son los individuos, y no los gobiernos, responsables de frenar el cambio climático?', 'Hay quien sostiene que el crecimiento económico y la protección del medio ambiente son incompatibles. ¿Estás de acuerdo?', '¿Cómo deberían repartirse los costes de la transición energética entre países ricos y pobres?', '¿Qué medida tendría más impacto en tu país y con qué obstáculos se encontraría?', 'Si pudieras convencer a un grupo de personas de cambiar un hábito, ¿a quién y cuál sería?'],
    },
  },
];
