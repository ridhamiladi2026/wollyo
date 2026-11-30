import { estimateLevel, findConnectors, sentences, variety, words } from './writing-analysis';

const A1_TEXT =
  'Hello. My name is Sami. I am from Tunisia. I live in Sfax. I am a student. I like football. ' +
  'I have a brother. He is ten. I have a sister. She is five. I like my family. ' +
  'My mother is a nurse. My father is a teacher. We live in a house. It is big. Bye.';

const B2_TEXT =
  'Although remote work offers employees considerable flexibility, it can also blur the boundary between ' +
  'professional and private life. Moreover, many companies have discovered that productivity does not ' +
  'necessarily decline when teams collaborate online; on the other hand, younger staff often miss the ' +
  'informal learning that happens in an office. As a result, a hybrid arrangement, in which people meet ' +
  'regularly but retain the freedom to concentrate at home, appears to be the most sensible compromise.';

describe('writing analysis', () => {
  it('splits words and sentences in several languages', () => {
    expect(words("Je m'appelle Lina, j’habite à Sfax.")).toEqual(["je", "m'appelle", 'lina', 'j’habite', 'à', 'sfax']);
    expect(sentences('Hallo! Wie geht’s? Gut.\nTschüss')).toHaveLength(4);
  });

  it('measures vocabulary variety independently of length', () => {
    expect(variety(['a', 'a', 'a', 'a'])).toBe(0.25);
    expect(variety('one two three four'.split(' '))).toBe(1);
  });

  it('finds multi-word connectors and their level', () => {
    const found = findConnectors('fr', "D'abord, je travaille. Par conséquent, je suis fatigué, bien que content.");
    expect(found.map((c) => c.text)).toEqual(expect.arrayContaining(["d'abord", 'par conséquent', 'bien que']));
    expect(found.find((c) => c.text === 'par conséquent')?.level).toBe('B2');
  });

  it('needs enough words before giving a level', () => {
    expect(estimateLevel('en', 'I am Sami.', null).tooShort).toBe(true);
  });

  it('rates simple texts low and complex texts higher', () => {
    const simple = estimateLevel('en', A1_TEXT, 0);
    const complex = estimateLevel('en', B2_TEXT, 0);
    expect(simple.level).toBe('A1');
    expect(['B2', 'C1']).toContain(complex.level);
  });

  it('lets accuracy cap the level', () => {
    const many = estimateLevel('en', B2_TEXT, 12); // ~15 issues per 100 words
    expect(many.level).toBe('A2');
    expect(many.dimensions.find((d) => d.key === 'accuracy')?.level).toBe('A1');
  });
});
