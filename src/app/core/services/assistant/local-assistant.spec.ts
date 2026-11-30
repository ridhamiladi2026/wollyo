import { SAMPLE_LANGUAGES } from '../../../shared/data/sample-languages';
import { SAMPLE_OPPORTUNITIES } from '../../../shared/data/sample-opportunities';
import { localAssistantReply } from './local-assistant';

const ctx = {
  opportunities: SAMPLE_OPPORTUNITIES,
  languages: SAMPLE_LANGUAGES,
  today: new Date(2026, 9, 20),
};

describe('localAssistantReply', () => {
  it('greets and explains what it can do', () => {
    expect(localAssistantReply('hello', ctx)).toContain('WOLLYO assistant');
  });

  it('finds opportunities by type and country, with in-app links', () => {
    const reply = localAssistantReply('Any scholarships in Germany?', ctx);
    expect(reply).toContain(
      '[Global Masters Scholarship 2027](/opportunities/northlight-global-masters-scholarship)',
    );
  });

  it('understands remote and paid', () => {
    const reply = localAssistantReply('I want a paid remote job', ctx);
    expect(reply).toContain('/opportunities/meridian-remote-junior-developer');
  });

  it('lists deadlines closing soon', () => {
    const reply = localAssistantReply('What closes soon?', ctx);
    expect(reply).toContain('next 30 days');
    expect(reply).toContain('/opportunities/atlas-product-design-internship');
  });

  it('answers language questions', () => {
    const reply = localAssistantReply('I want to learn German', ctx);
    expect(reply).toContain('[Languages](/languages)');
    expect(reply).toContain('lang=German');
  });

  it('points to career resources for CV questions', () => {
    expect(localAssistantReply('How do I write my CV?', ctx)).toContain('(/career-resources)');
  });

  it('admits when nothing matches', () => {
    expect(localAssistantReply('underwater basket weaving in Antarctica', ctx)).toContain(
      'couldn’t find',
    );
  });

  it('gives a useful answer to every suggested question in the chat panel', () => {
    expect(localAssistantReply('Find fully funded scholarships', ctx)).toContain('/opportunities/');
    expect(localAssistantReply('What closes in the next 30 days?', ctx)).toContain('next 30 days');
    expect(localAssistantReply('I want a remote job', ctx)).toContain(
      '/opportunities/meridian-remote-junior-developer',
    );
    expect(localAssistantReply('Which language should I learn for Germany?', ctx)).toContain(
      '(/languages)',
    );
  });
});
