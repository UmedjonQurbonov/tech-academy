import type { AssessmentScale, AssessmentSection } from '@wta/shared';

export interface Question {
  id: string;
  section: AssessmentSection;
  /** What the answer counts towards. */
  scale: AssessmentScale;
  text: string;
  options: { id: string; text: string; points: Points }[];
}

/** How much an answer sounds like the scale: 0 not at all, 3 very much. */
type Points = 0 | 1 | 2 | 3;

const inSection = (
  scale: AssessmentScale & AssessmentSection,
  questions: Omit<Question, 'section' | 'scale'>[],
): Question[] => questions.map((question) => ({ ...question, section: scale, scale }));

const interest = (id: string, scale: AssessmentScale, activity: string): Question => ({
  id,
  section: 'interests',
  scale,
  text: `How would you feel about a day of ${activity}?`,
  options: [
    { id: 'love', text: 'I would love it', points: 3 },
    { id: 'enjoy', text: 'I would enjoy it', points: 2 },
    { id: 'sometimes', text: 'Fine now and then', points: 1 },
    { id: 'no', text: 'It is not for me', points: 0 },
  ],
});

/**
 * The questions ask what someone does, not what they can do, so there are no right answers.
 *
 * Saved answers refer to these ids. Rewording is safe. When the meaning of a question or an option
 * changes, give it a new id, and unfinished attempts will simply be asked again.
 */
export const questions: Question[] = [
  ...inSection('logic', [
    {
      id: 'new-game',
      text: 'Friends teach you a new board game. What do you do first?',
      options: [
        { id: 'play', text: 'Start playing and pick it up on the way', points: 1 },
        { id: 'rules', text: 'Work out how the rules fit together', points: 3 },
        { id: 'company', text: 'Enjoy the company, the game is secondary', points: 0 },
        { id: 'ahead', text: 'Try to think one or two moves ahead', points: 2 },
      ],
    },
    {
      id: 'no-internet',
      text: 'The internet at home stops working. What happens next?',
      options: [
        { id: 'causes', text: 'I check one possible cause after another', points: 3 },
        { id: 'restart', text: 'I restart everything and see whether it helps', points: 1 },
        { id: 'look-up', text: 'I look up what solved it for others', points: 2 },
        { id: 'wait', text: 'I do something else until it comes back', points: 0 },
      ],
    },
    {
      id: 'directions',
      text: 'You explain how to get to your home. What does it sound like?',
      options: [
        { id: 'map', text: 'I send the address, the map does the rest', points: 0 },
        { id: 'places', text: 'A few places to look out for', points: 1 },
        { id: 'turns', text: 'The main turns, the rest is clear on the spot', points: 2 },
        { id: 'steps', text: 'Steps where each one follows from the last', points: 3 },
      ],
    },
  ]),
  ...inSection('analysis', [
    {
      id: 'new-phone',
      text: 'You need a new phone. How do you choose?',
      options: [
        { id: 'reviews', text: 'I read reviews and see what they agree on', points: 2 },
        { id: 'like', text: 'I take the one I like', points: 0 },
        { id: 'compare', text: 'I compare several models point by point', points: 3 },
        { id: 'ask', text: 'I ask someone I trust', points: 1 },
      ],
    },
    {
      id: 'headline',
      text: 'A headline says that people who drink coffee live longer. What is your first thought?',
      options: [
        { id: 'other-cause', text: '“Maybe something else explains it.”', points: 3 },
        { id: 'coffee', text: '“Time for a coffee.”', points: 0 },
        { id: 'how-many', text: '“How many people did they ask?”', points: 2 },
        { id: 'tell', text: '“Interesting, I know who would like this.”', points: 1 },
      ],
    },
    {
      id: 'spending',
      text: 'The month ends with less money than you expected. What do you do?',
      options: [
        { id: 'careful', text: 'I decide to be more careful next month', points: 1 },
        { id: 'largest', text: 'I look for the few largest payments', points: 2 },
        { id: 'happens', text: 'It happens, I do not look into it', points: 0 },
        { id: 'groups', text: 'I group the payments and look for what changed', points: 3 },
      ],
    },
  ]),
  ...inSection('creativity', [
    {
      id: 'late-gift',
      text: 'A friend has a birthday tomorrow and the shops are closed. What do you give?',
      options: [
        { id: 'later', text: 'A good present a few days later', points: 0 },
        { id: 'made', text: 'Something I invent and make myself', points: 3 },
        { id: 'outing', text: 'A promise to go somewhere together', points: 1 },
        { id: 'twist', text: 'An ordinary thing with an unusual idea behind it', points: 2 },
      ],
    },
    {
      id: 'recipe',
      text: 'How do you use a recipe?',
      options: [
        { id: 'own', text: 'As a starting point for my own version', points: 3 },
        { id: 'swap', text: 'I like to change an ingredient or two', points: 2 },
        { id: 'first', text: 'As written the first time, more freely later', points: 1 },
        { id: 'exact', text: 'As written, because it works', points: 0 },
      ],
    },
    {
      id: 'waiting',
      text: 'You wait half an hour for a bus. Where do your thoughts go?',
      options: [
        { id: 'plans', text: 'To the plans for the rest of the day', points: 0 },
        { id: 'listen', text: 'To something I read or listen to', points: 1 },
        { id: 'different', text: 'To how something around me could be different', points: 3 },
        { id: 'stories', text: 'To stories I make up about passers-by', points: 2 },
      ],
    },
  ]),
  ...inSection('detail', [
    {
      id: 'menu',
      text: 'There is a spelling mistake on a menu. What happens?',
      options: [
        { id: 'see', text: 'I notice it and move on', points: 2 },
        { id: 'shown', text: 'I notice it if someone shows me', points: 1 },
        { id: 'stays', text: 'I see it at once and it stays with me', points: 3 },
        { id: 'food', text: 'Nothing, I am there for the food', points: 0 },
      ],
    },
    {
      id: 'message',
      text: 'You have written an important message. What do you do before sending it?',
      options: [
        { id: 'several', text: 'Check it several times, names and dates too', points: 3 },
        { id: 'glance', text: 'Glance at the beginning and the end', points: 1 },
        { id: 'once', text: 'Read it through once', points: 2 },
        { id: 'send', text: 'Nothing, I can always write again', points: 0 },
      ],
    },
    {
      id: 'moved-things',
      text: 'Someone has moved a few things in your room. When do you notice?',
      options: [
        { id: 'never', text: 'Probably never', points: 0 },
        { id: 'need', text: 'When I need one of them', points: 1 },
        { id: 'look', text: 'When I look around', points: 2 },
        { id: 'at-once', text: 'As soon as I come in', points: 3 },
      ],
    },
  ]),
  ...inSection('collaboration', [
    {
      id: 'group-trip',
      text: 'Friends want to go away together, but nobody decides anything. What do you do?',
      options: [
        { id: 'part', text: 'I take on one part, such as the tickets', points: 2 },
        { id: 'plan', text: 'I collect everyone’s wishes and suggest a plan', points: 3 },
        { id: 'join', text: 'I join once it is decided', points: 0 },
        { id: 'wish', text: 'I say what I would like', points: 1 },
      ],
    },
    {
      id: 'misunderstanding',
      text: 'Two people you know misunderstand each other. What do you do?',
      options: [
        { id: 'leave', text: 'I leave it to them', points: 0 },
        { id: 'listen', text: 'I listen to both sides', points: 2 },
        { id: 'advise', text: 'I advise them to talk', points: 1 },
        { id: 'meaning', text: 'I help each one see what the other meant', points: 3 },
      ],
    },
    {
      id: 'explain-topic',
      text: 'Someone does not understand a topic that you know well. What do you do?',
      options: [
        { id: 'explain', text: 'I try new explanations until it is clear', points: 3 },
        { id: 'video', text: 'I recommend a good video', points: 1 },
        { id: 'expert', text: 'I suggest asking a teacher', points: 0 },
        { id: 'notes', text: 'I show my notes and answer questions', points: 2 },
      ],
    },
  ]),
  interest('day-people', 'people', 'talking with different people to find out what they need'),
  interest('day-data', 'data', 'looking for answers in tables and charts'),
  interest('day-systems', 'systems', 'finding out how devices and programs work inside'),
  interest('day-visuals', 'visuals', 'choosing colours, shapes and layouts'),
  interest('day-words', 'words', 'writing and improving texts'),
];
