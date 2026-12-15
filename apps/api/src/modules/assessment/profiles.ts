import type { Trait } from '@wta/shared';

export const traitTexts: Record<Trait, { title: string; description: string }> = {
  logic: {
    title: 'Logical thinking',
    description: 'You like to work a problem out step by step.',
  },
  analysis: {
    title: 'Analytical approach',
    description: 'You compare, question and look for what lies behind a result.',
  },
  creativity: {
    title: 'Creativity',
    description: 'You enjoy new ideas and unusual solutions.',
  },
  detail: {
    title: 'Attention to detail',
    description: 'You notice small things and care that they are right.',
  },
  communication: {
    title: 'Communication',
    description: 'You like to explain, ask and bring people to an understanding.',
  },
  organisation: {
    title: 'Organising and planning',
    description: 'You enjoy turning a tangle into a clear plan.',
  },
  people: {
    title: 'Interest in people',
    description: 'You are curious about what others feel, need and want.',
  },
  data: {
    title: 'Interest in data',
    description: 'You like numbers that tell you something.',
  },
  systems: {
    title: 'Interest in systems',
    description: 'You want to know how things work inside.',
  },
  visuals: {
    title: 'Interest in visual work',
    description: 'You notice how things look, and how they could look.',
  },
  words: {
    title: 'Interest in words',
    description: 'You care about texts and how they sound.',
  },
};

export interface PathProfile {
  /** Career path slug. */
  slug: string;
  /** How much each trait counts (3 is most) and why it is useful in this work. */
  traits: { trait: Trait; weight: 1 | 2 | 3; why: string }[];
}

export const pathProfiles: PathProfile[] = [
  {
    slug: 'software-development',
    traits: [
      { trait: 'logic', weight: 3, why: 'A program is a chain of small, logical decisions.' },
      {
        trait: 'systems',
        weight: 3,
        why: 'Developers spend their days on how the parts of a product work together.',
      },
      {
        trait: 'creativity',
        weight: 1,
        why: 'There is rarely one right solution, so inventing one is part of the job.',
      },
      { trait: 'detail', weight: 1, why: 'One character can change how a program behaves.' },
    ],
  },
  {
    slug: 'ux-ui-design',
    traits: [
      {
        trait: 'visuals',
        weight: 3,
        why: 'Layout, colour and type are the everyday tools of a designer.',
      },
      {
        trait: 'creativity',
        weight: 2,
        why: 'A good screen is usually the fifth idea, not the first.',
      },
      {
        trait: 'people',
        weight: 2,
        why: 'Design starts with watching what people need and where they get stuck.',
      },
    ],
  },
  {
    slug: 'data-analytics',
    traits: [
      { trait: 'data', weight: 3, why: 'Analysts look for answers in numbers every day.' },
      {
        trait: 'analysis',
        weight: 3,
        why: 'The work begins with a good question and a doubt about easy answers.',
      },
      { trait: 'logic', weight: 1, why: 'A conclusion has to follow from the data step by step.' },
      { trait: 'detail', weight: 1, why: 'A small error in a table can turn the answer around.' },
    ],
  },
  {
    slug: 'quality-assurance',
    traits: [
      { trait: 'detail', weight: 3, why: 'Testers find what others have stopped seeing.' },
      {
        trait: 'logic',
        weight: 1,
        why: 'To repeat a problem, you narrow down its cause step by step.',
      },
      {
        trait: 'systems',
        weight: 1,
        why: 'Knowing how a product works inside shows where it may break.',
      },
      { trait: 'words', weight: 1, why: 'A clear report is half of the repair.' },
    ],
  },
  {
    slug: 'product-management',
    traits: [
      {
        trait: 'analysis',
        weight: 3,
        why: 'Choosing what to build means weighing facts and options.',
      },
      { trait: 'people', weight: 3, why: 'Everything starts with what users really need.' },
      { trait: 'organisation', weight: 1, why: 'Priorities turn a long wish list into a plan.' },
      {
        trait: 'communication',
        weight: 1,
        why: 'A product manager explains the reasons to everyone involved.',
      },
    ],
  },
  {
    slug: 'cybersecurity',
    traits: [
      { trait: 'systems', weight: 3, why: 'To protect a system, you first learn how it works.' },
      {
        trait: 'analysis',
        weight: 3,
        why: 'An investigation is a search for what really happened.',
      },
      { trait: 'detail', weight: 1, why: 'Suspicious activity hides in small differences.' },
    ],
  },
  {
    slug: 'digital-marketing',
    traits: [
      { trait: 'creativity', weight: 3, why: 'Every campaign needs an idea that people remember.' },
      { trait: 'data', weight: 2, why: 'Numbers show which idea worked, and why.' },
      { trait: 'words', weight: 2, why: 'The right sentence helps the right person notice you.' },
      { trait: 'visuals', weight: 1, why: 'People see a picture before they read a line.' },
    ],
  },
  {
    slug: 'project-management',
    traits: [
      {
        trait: 'organisation',
        weight: 3,
        why: 'Plans, dates and priorities are the heart of this work.',
      },
      {
        trait: 'communication',
        weight: 2,
        why: 'A project moves when everyone knows what is happening.',
      },
      {
        trait: 'logic',
        weight: 1,
        why: 'One step depends on another, and somebody has to see the order.',
      },
      {
        trait: 'detail',
        weight: 1,
        why: 'Trouble is easier to fix when it is noticed while it is small.',
      },
    ],
  },
  {
    slug: 'content-communication',
    traits: [
      { trait: 'words', weight: 3, why: 'Writing and editing are the work itself.' },
      { trait: 'communication', weight: 2, why: 'The goal is always that somebody understands.' },
      {
        trait: 'creativity',
        weight: 1,
        why: 'A fresh angle makes a familiar subject interesting.',
      },
      { trait: 'detail', weight: 1, why: 'Readers trust a text without mistakes.' },
    ],
  },
  {
    slug: 'people-talent',
    traits: [
      { trait: 'people', weight: 3, why: 'The whole job is about understanding people and teams.' },
      {
        trait: 'communication',
        weight: 2,
        why: 'Interviews and honest conversations fill most days.',
      },
      {
        trait: 'organisation',
        weight: 1,
        why: 'A good first week for a new colleague needs a plan.',
      },
    ],
  },
];
