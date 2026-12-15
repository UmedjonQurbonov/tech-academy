import type { AssessmentScale } from '@wta/shared';

/** What a scale is called, and what is said about a high and about a lower score. */
export const scaleTexts: Record<AssessmentScale, { title: string; high: string; low: string }> = {
  logic: {
    title: 'Logical Thinking',
    high: 'You like to work things out step by step and see how the rules fit together.',
    low: 'You would rather learn by doing than work out the rules first.',
  },
  analysis: {
    title: 'Analytical Thinking',
    high: 'You compare, question and look for what lies behind a result.',
    low: 'You decide quickly and trust your impression or people you know.',
  },
  creativity: {
    title: 'Creativity',
    high: 'You enjoy new ideas and like to give familiar things your own turn.',
    low: 'You value ways that have already proved themselves.',
  },
  detail: {
    title: 'Attention to Detail',
    high: 'You notice small things and care that they are right.',
    low: 'You look at the whole rather than at small differences.',
  },
  collaboration: {
    title: 'Communication & Organization',
    high: 'You bring people together, explain and turn wishes into a plan.',
    low: 'You give others room and prefer to look after your own part.',
  },
  people: {
    title: 'Interest in people',
    high: 'You are curious about what others feel, need and want.',
    low: 'A whole day of conversations is not what draws you most.',
  },
  data: {
    title: 'Interest in data',
    high: 'You like numbers that tell you something.',
    low: 'Tables and charts are not what draws you most.',
  },
  systems: {
    title: 'Interest in systems',
    high: 'You want to know how things work inside.',
    low: 'It matters more to you that things work than how.',
  },
  visuals: {
    title: 'Interest in visual work',
    high: 'You notice how things look, and how they could look.',
    low: 'Colours and layouts are not what draws you most.',
  },
  words: {
    title: 'Interest in words',
    high: 'You care about texts and how they sound.',
    low: 'Writing is not what draws you most.',
  },
};

export interface PathProfile {
  /** Career path slug. */
  slug: string;
  /** How much each scale counts (3 is most) and why it is useful in this work. */
  scales: { scale: AssessmentScale; weight: 1 | 2 | 3; why: string }[];
}

/**
 * The weights are an editorial judgement, not research. No profile may contain all scales of
 * another one: whoever matches the larger profile completely would always tie with the smaller.
 */
export const pathProfiles: PathProfile[] = [
  {
    slug: 'frontend-development',
    scales: [
      { scale: 'logic', weight: 3, why: 'An interface is a chain of small, logical decisions.' },
      {
        scale: 'visuals',
        weight: 3,
        why: 'Frontend developers care about how a page looks as much as how it works.',
      },
      {
        scale: 'systems',
        weight: 2,
        why: 'Every page is made of parts that have to work together.',
      },
      {
        scale: 'creativity',
        weight: 1,
        why: 'There is rarely one right solution, so inventing one is part of the job.',
      },
    ],
  },
  {
    slug: 'backend-development',
    scales: [
      { scale: 'logic', weight: 3, why: 'A server follows rules that somebody thought through.' },
      {
        scale: 'systems',
        weight: 3,
        why: 'Backend developers build the part of a product that nobody sees.',
      },
      {
        scale: 'analysis',
        weight: 2,
        why: 'Choosing how to store and move data means weighing options.',
      },
    ],
  },
  {
    slug: 'ux-ui-design',
    scales: [
      {
        scale: 'visuals',
        weight: 3,
        why: 'Layout, colour and type are the everyday tools of a designer.',
      },
      {
        scale: 'creativity',
        weight: 3,
        why: 'A good screen is usually the fifth idea, not the first.',
      },
      {
        scale: 'people',
        weight: 2,
        why: 'Design starts with watching what people need and where they get stuck.',
      },
    ],
  },
  {
    slug: 'quality-assurance',
    scales: [
      { scale: 'detail', weight: 3, why: 'Testers find what others have stopped seeing.' },
      { scale: 'analysis', weight: 2, why: 'A good test begins with the question what may break.' },
      { scale: 'words', weight: 1, why: 'A clear report is half of the repair.' },
    ],
  },
  {
    slug: 'data-analytics',
    scales: [
      { scale: 'data', weight: 3, why: 'Analysts look for answers in numbers every day.' },
      {
        scale: 'analysis',
        weight: 3,
        why: 'The work begins with a good question and a doubt about easy answers.',
      },
      { scale: 'detail', weight: 1, why: 'A small error in a table can turn the answer around.' },
    ],
  },
  {
    slug: 'project-management',
    scales: [
      {
        scale: 'collaboration',
        weight: 3,
        why: 'A project moves when everyone knows what happens next.',
      },
      {
        scale: 'logic',
        weight: 2,
        why: 'One step depends on another, and somebody has to see the order.',
      },
      {
        scale: 'detail',
        weight: 1,
        why: 'Trouble is easier to fix when it is noticed while it is small.',
      },
    ],
  },
  {
    slug: 'business-analysis',
    scales: [
      {
        scale: 'analysis',
        weight: 3,
        why: 'Behind every request there is a question to take apart.',
      },
      {
        scale: 'collaboration',
        weight: 2,
        why: 'Business analysts help two sides understand each other.',
      },
      {
        scale: 'systems',
        weight: 2,
        why: 'To improve a process, you first find out how it works.',
      },
      { scale: 'words', weight: 1, why: 'A requirement has to mean the same to everyone.' },
    ],
  },
  {
    slug: 'it-administration',
    scales: [
      { scale: 'systems', weight: 3, why: 'To look after a system, you first learn how it works.' },
      { scale: 'detail', weight: 2, why: 'Small differences give away a problem or an intruder.' },
      { scale: 'logic', weight: 2, why: 'A fault is found by ruling out one cause after another.' },
    ],
  },
  {
    slug: 'digital-marketing',
    scales: [
      { scale: 'creativity', weight: 3, why: 'Every campaign needs an idea that people remember.' },
      { scale: 'data', weight: 2, why: 'Numbers show which idea worked, and why.' },
      { scale: 'words', weight: 2, why: 'The right sentence helps the right person notice you.' },
    ],
  },
  {
    slug: 'technical-writing',
    scales: [
      { scale: 'words', weight: 3, why: 'Writing and editing are the work itself.' },
      { scale: 'logic', weight: 2, why: 'Good instructions follow the order of real steps.' },
      { scale: 'detail', weight: 1, why: 'Readers trust a guide without mistakes.' },
    ],
  },
  {
    slug: 'it-recruitment',
    scales: [
      { scale: 'people', weight: 3, why: 'The whole job is about understanding people and teams.' },
      {
        scale: 'collaboration',
        weight: 3,
        why: 'Interviews and honest conversations fill most days.',
      },
      { scale: 'words', weight: 1, why: 'A clear message decides whether a person answers.' },
    ],
  },
  {
    slug: 'product-management',
    scales: [
      { scale: 'people', weight: 3, why: 'Everything starts with what users really need.' },
      {
        scale: 'analysis',
        weight: 2,
        why: 'Choosing what to build means weighing facts and options.',
      },
      {
        scale: 'collaboration',
        weight: 2,
        why: 'A product manager explains the reasons to everyone involved.',
      },
      { scale: 'creativity', weight: 1, why: 'Some problems need an answer nobody has tried.' },
    ],
  },
];
