import { COURSE_LANGUAGES } from '../../../../shared/models';
import { grade } from '../../engine/grading';
import { isGraded } from '../../../../shared/models';
import { loadSkillSets } from '.';

describe('skills practice sets', () => {
  it('cover listening, reading and speaking for every language, with valid questions', async () => {
    const ids = new Set<string>();
    for (const language of COURSE_LANGUAGES) {
      const sets = await loadSkillSets(language);
      for (const skill of ['listening', 'reading', 'speaking'] as const) {
        expect(sets.some((s) => s.skill === skill)).toBe(true);
      }
      for (const set of sets) {
        expect(set.language).toBe(language);
        for (const q of set.questions) {
          expect(ids.has(q.id)).toBe(false);
          ids.add(q.id);
          if (set.skill === 'listening' && q.kind !== 'speaking') expect(q.media?.audio?.length).toBeGreaterThan(0);
          if (!isGraded(q)) continue;
          // The authored key must grade as correct.
          const key =
            q.kind === 'choice' || q.kind === 'picture' || q.kind === 'dialogue'
              ? q.answer
              : q.kind === 'gap'
                ? q.answers.map((a) => a[0])
                : q.kind === 'match'
                  ? q.pairs.map((_, i) => i)
                  : null;
          if (key !== null) expect(grade(q, key).correct).toBe(true);
        }
      }
    }
  });
});
