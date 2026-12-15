import type { Trait } from '@wta/shared';

export interface Question {
  id: string;
  text: string;
  /** Choosing an option counts once towards each of its traits. */
  options: { id: string; text: string; traits: Trait[] }[];
}

/**
 * Saved answers refer to these ids. Rewording is safe. When the meaning of a question or an option
 * changes, give it a new id, and unfinished attempts will simply be asked again.
 */
export const questions: Question[] = [
  {
    id: 'online-shop',
    text: 'A friend opens a small online shop and asks for help. What would you pick up first?',
    options: [
      { id: 'look', text: 'Make the pages look inviting', traits: ['visuals', 'creativity'] },
      {
        id: 'numbers',
        text: 'See what people open and what they buy',
        traits: ['data', 'analysis'],
      },
      {
        id: 'texts',
        text: 'Write descriptions that answer buyers’ questions',
        traits: ['words', 'communication'],
      },
      {
        id: 'orders',
        text: 'Put orders, delivery and stock in order',
        traits: ['organisation', 'systems'],
      },
    ],
  },
  {
    id: 'broken-thing',
    text: 'Something at home stops working. What do you do?',
    options: [
      { id: 'test', text: 'Test one possible cause after another', traits: ['logic', 'systems'] },
      { id: 'manual', text: 'Read the instructions closely', traits: ['detail', 'words'] },
      {
        id: 'ask',
        text: 'Ask someone who has had the same problem',
        traits: ['people', 'communication'],
      },
      { id: 'improvise', text: 'Find an unusual way to manage without it', traits: ['creativity'] },
    ],
  },
  {
    id: 'compliment',
    text: 'Which compliment would please you most?',
    options: [
      {
        id: 'noticed',
        text: '“You noticed what everyone else missed.”',
        traits: ['detail', 'analysis'],
      },
      {
        id: 'explained',
        text: '“Now that you explained it, I understand.”',
        traits: ['communication', 'words'],
      },
      {
        id: 'on-time',
        text: '“With you, everything is ready on time.”',
        traits: ['organisation', 'detail'],
      },
      { id: 'clever', text: '“What a clever solution!”', traits: ['creativity', 'logic'] },
    ],
  },
  {
    id: 'trip',
    text: 'You are planning a trip with friends. Which part do you enjoy?',
    options: [
      {
        id: 'route',
        text: 'Working out the route and timetable',
        traits: ['organisation', 'logic'],
      },
      {
        id: 'wishes',
        text: 'Finding out what each person would love',
        traits: ['people', 'communication'],
      },
      { id: 'compare', text: 'Comparing prices and ratings', traits: ['data', 'analysis'] },
      {
        id: 'places',
        text: 'Collecting pictures of beautiful places',
        traits: ['visuals', 'creativity'],
      },
    ],
  },
  {
    id: 'magazine',
    text: 'You are leafing through a magazine. Where do you stop?',
    options: [
      { id: 'chart', text: 'A chart of how habits have changed', traits: ['data', 'analysis'] },
      { id: 'interview', text: 'An interview about an unusual life', traits: ['people', 'words'] },
      {
        id: 'machine',
        text: 'A drawing of how a machine works inside',
        traits: ['systems', 'logic'],
      },
      {
        id: 'room',
        text: 'A room before and after its redesign',
        traits: ['visuals', 'creativity'],
      },
    ],
  },
  {
    id: 'confusing-app',
    text: 'A new app confuses you. What is your first thought?',
    options: [
      { id: 'inside', text: '“I wonder how it works inside.”', traits: ['systems', 'logic'] },
      {
        id: 'buttons',
        text: '“That button belongs somewhere else.”',
        traits: ['visuals', 'detail'],
      },
      {
        id: 'instructions',
        text: '“These instructions need rewriting.”',
        traits: ['words', 'communication'],
      },
      {
        id: 'audience',
        text: '“Who is it for, and did anyone ask them?”',
        traits: ['people', 'analysis'],
      },
    ],
  },
  {
    id: 'group-work',
    text: 'In a group project, which role do you usually end up with?',
    options: [
      { id: 'tracking', text: 'I keep track of who does what', traits: ['organisation', 'people'] },
      {
        id: 'ideas',
        text: 'I suggest new ideas when we are stuck',
        traits: ['creativity', 'communication'],
      },
      {
        id: 'checking',
        text: 'I check the result before others see it',
        traits: ['detail', 'logic'],
      },
      { id: 'facts', text: 'I gather the facts we need to decide', traits: ['analysis', 'data'] },
    ],
  },
  {
    id: 'puzzle',
    text: 'Which game would you choose for a quiet evening?',
    options: [
      { id: 'rules', text: 'A puzzle with strict rules', traits: ['logic', 'detail'] },
      { id: 'word-game', text: 'A crossword or another word game', traits: ['words', 'detail'] },
      { id: 'building', text: 'A building set or a jigsaw', traits: ['visuals', 'systems'] },
      {
        id: 'mystery',
        text: 'A mystery about what people are hiding',
        traits: ['people', 'analysis'],
      },
    ],
  },
  {
    id: 'proud',
    text: 'A busy week is over. What are you proud of?',
    options: [
      {
        id: 'talk',
        text: 'Someone felt better after talking with me',
        traits: ['people', 'communication'],
      },
      { id: 'order', text: 'Something messy is now in order', traits: ['organisation', 'detail'] },
      {
        id: 'made',
        text: 'I made something that did not exist before',
        traits: ['creativity', 'visuals'],
      },
      { id: 'understood', text: 'I understood something difficult', traits: ['logic', 'analysis'] },
    ],
  },
  {
    id: 'survey',
    text: 'You receive a thousand answers to a survey. Where do you begin?',
    options: [
      { id: 'patterns', text: 'I look for patterns and surprises', traits: ['data', 'analysis'] },
      { id: 'gaps', text: 'I check for mistakes and gaps', traits: ['detail', 'data'] },
      {
        id: 'picture',
        text: 'I turn the numbers into a clear picture',
        traits: ['visuals', 'data'],
      },
      {
        id: 'comments',
        text: 'I read what people wrote in their own words',
        traits: ['people', 'words'],
      },
    ],
  },
  {
    id: 'two-offers',
    text: 'A friend cannot choose between two job offers. How do you help?',
    options: [
      {
        id: 'listen',
        text: 'I listen and ask what matters to her',
        traits: ['people', 'communication'],
      },
      { id: 'table', text: 'I compare the offers point by point', traits: ['analysis', 'logic'] },
      {
        id: 'letter',
        text: 'I help her write to both employers',
        traits: ['words', 'communication'],
      },
      { id: 'steps', text: 'I plan the next steps and dates with her', traits: ['organisation'] },
    ],
  },
  {
    id: 'one-day',
    text: 'You can try one of these for a day. Which one?',
    options: [
      { id: 'screens', text: 'Draw the screens of a new app', traits: ['visuals', 'creativity'] },
      { id: 'weak-spots', text: 'Search a system for weak spots', traits: ['systems', 'detail'] },
      { id: 'script', text: 'Write the script of a short video', traits: ['words', 'creativity'] },
      { id: 'campaign', text: 'Find out why a campaign worked', traits: ['data', 'analysis'] },
    ],
  },
  {
    id: 'new-skill',
    text: 'How do you like to start something new?',
    options: [
      { id: 'plan', text: 'With a plan of small steps', traits: ['organisation', 'logic'] },
      {
        id: 'try',
        text: 'By trying things to see what happens',
        traits: ['creativity', 'systems'],
      },
      {
        id: 'talk',
        text: 'By talking with people who have done it',
        traits: ['communication', 'people'],
      },
      { id: 'read', text: 'By reading and taking notes', traits: ['words', 'analysis'] },
    ],
  },
  {
    id: 'annoying-service',
    text: 'What annoys you most when you use a service?',
    options: [
      { id: 'rules', text: 'Rules that contradict each other', traits: ['logic', 'systems'] },
      {
        id: 'silence',
        text: 'Nobody tells you what happens next',
        traits: ['communication', 'organisation'],
      },
      { id: 'mistakes', text: 'Small mistakes everywhere', traits: ['detail', 'words'] },
      {
        id: 'guesses',
        text: 'Decisions based on guesses, not facts',
        traits: ['data', 'analysis'],
      },
    ],
  },
  {
    id: 'event',
    text: 'You are helping to prepare an event. What would you like to take on?',
    options: [
      { id: 'schedule', text: 'The schedule and the budget', traits: ['organisation', 'data'] },
      {
        id: 'registration',
        text: 'Online registration that runs by itself',
        traits: ['systems', 'logic'],
      },
      { id: 'posters', text: 'The invitation and the posters', traits: ['visuals', 'words'] },
      { id: 'guests', text: 'Welcoming the guests', traits: ['people', 'communication'] },
    ],
  },
];
