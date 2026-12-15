import { currentPathSlug } from '@wta/shared';
import { z } from 'zod';
import type { Outcome } from './scoring.ts';
import { outcomeSchema } from './scoring.ts';

/**
 * The first version of the assessment had other questions: each answer pointed to one or two
 * of eleven qualities, and the five chosen most often were stored. Its results stay readable, but their
 * numbers cannot be turned into today's scales.
 */
const titles: Record<string, string> = {
  logic: 'Logical thinking',
  analysis: 'Analytical approach',
  creativity: 'Creativity',
  detail: 'Attention to detail',
  communication: 'Communication',
  organisation: 'Organising and planning',
  people: 'Interest in people',
  data: 'Interest in data',
  systems: 'Interest in systems',
  visuals: 'Interest in visual work',
  words: 'Interest in words',
};

export const traitTitle = (trait: string) => titles[trait] ?? trait;

const firstVersionSchema = z.object({
  strengths: z.array(
    z.object({ trait: z.string(), picks: z.number().int(), chances: z.number().int() }),
  ),
  paths: z
    .array(
      z.object({
        slug: z.string(),
        reasons: z.array(z.object({ trait: z.string(), why: z.string() })),
      }),
    )
    // Some paths have a new address since then.
    .transform((paths) => paths.map((path) => ({ ...path, slug: currentPathSlug(path.slug) }))),
});
export type FirstVersionOutcome = z.infer<typeof firstVersionSchema>;

export const storedOutcomeSchema = z.union([outcomeSchema, firstVersionSchema]);

export const isCurrent = (outcome: Outcome | FirstVersionOutcome): outcome is Outcome =>
  'version' in outcome;
