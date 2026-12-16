import type { BookCategory, BookCover } from '@wta/shared';

interface SeedBook {
  slug: string;
  title: string;
  author: string;
  category: BookCategory;
  cover: BookCover;
  chapters: number;
  summary: string;
  description: string;
  aboutAuthor: string;
  topics: string[];
}

/** The first library, from the layout. Descriptions are ours: the books are under copyright. */
export const books: SeedBook[] = [
  {
    slug: 'the-design-of-everyday-things',
    title: 'The Design of Everyday Things',
    author: 'Don Norman',
    category: 'TECHNOLOGY',
    cover: 'INK',
    chapters: 7,
    summary: 'Why usability and human psychology sit at the heart of every great product.',
    description:
      'Why do we push doors that should be pulled? This book starts with small everyday failures and shows that most of them are not our fault: the object did not tell us how to use it.\n\nStep by step it explains how people form an idea of how a thing works, what hints a good object gives and why feedback matters. Everything said here about doors and stoves is just as true for screens and forms.',
    aboutAuthor:
      'Don Norman is a cognitive scientist and usability engineer who helped to bring the term "user experience" into everyday use. He is a co-founder of the Nielsen Norman Group.',
    topics: [
      'Which object at home do you use wrongly again and again? What does it fail to tell you?',
      'Think of an error message you saw this week. Whose mistake was it really?',
      'Where have you met too much feedback rather than too little?',
    ],
  },
  {
    slug: 'thinking-fast-and-slow',
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    category: 'PSYCHOLOGY',
    cover: 'LILAC',
    chapters: 38,
    summary: 'How intuitive and analytical systems shape every decision we make.',
    description:
      'We like to believe that we decide with reason. This book describes two ways of thinking, a quick one that jumps to conclusions and a slow one that checks them, and shows how often the quick one wins.\n\nChapters are short, so it suits slow reading: one or two at a time, with a question to your own decisions after each.',
    aboutAuthor:
      'Daniel Kahneman was a psychologist who studied judgement and decision making. He received the Nobel Memorial Prize in Economic Sciences in 2002.',
    topics: [
      'Remember a decision you made quickly and later regretted. What did you not notice?',
      'Where does the first number you hear influence you: a price, a salary, a deadline?',
      'How could a team protect itself from being too confident?',
    ],
  },
  {
    slug: 'klara-and-the-sun',
    title: 'Klara and the Sun',
    author: 'Kazuo Ishiguro',
    category: 'FICTION',
    cover: 'SAND',
    chapters: 6,
    summary: 'A quiet literary meditation on artificial intelligence, devotion, and humanity.',
    description:
      'Klara is an artificial friend who waits in a shop to be chosen by a child. She sees people with great attention and understands them in her own way.\n\nThe novel says little about technology and a lot about care, hope and what makes a person impossible to replace. It is divided into six parts, so we count parts here instead of chapters.',
    aboutAuthor:
      'Kazuo Ishiguro is a British novelist born in Nagasaki. He received the Nobel Prize in Literature in 2017.',
    topics: [
      'What does Klara understand better than the people around her, and what does she get wrong?',
      'Could you be friends with someone like Klara? What would be missing?',
      'Who is responsible for a machine that cares for a child?',
    ],
  },
  {
    slug: 'invisible-women',
    title: 'Invisible Women',
    author: 'Caroline Criado Perez',
    category: 'SCIENCE',
    cover: 'PLUM',
    chapters: 16,
    summary: 'Exposing the gender data gap and why inclusive research transforms design.',
    description:
      'Much of what surrounds us was designed with a man in mind as the standard person. The book collects examples from transport, work, medicine and technology where data about women is missing, and shows what that costs.\n\nIt is useful for anyone who works with data or designs products: it teaches you to ask who is not in the table.',
    aboutAuthor:
      'Caroline Criado Perez is a writer and campaigner based in the United Kingdom. Invisible Women received the Royal Society Science Book Prize in 2019.',
    topics: [
      'Which thing you use every day seems to be made for somebody else?',
      'If you collected data for an app in your city, whom would you risk forgetting?',
      'Which example in the book surprised you the most?',
    ],
  },
  {
    slug: 'meditations',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    category: 'PHILOSOPHY',
    cover: 'DUSK',
    chapters: 12,
    summary: 'Timeless reflections on clarity, focus, and steady leadership under pressure.',
    description:
      'A Roman emperor wrote these notes to himself and did not plan to publish them. They are reminders to stay calm, to do the work in front of him and not to depend on praise.\n\nThe twelve parts, called books, can be read in any order. Many readers keep it nearby and open it for a page a day.',
    aboutAuthor:
      'Marcus Aurelius was Roman emperor from 161 to 180 and is one of the best known Stoic philosophers.',
    topics: [
      'What is in your control this week, and what is not?',
      'Which note would you write down for yourself?',
      'Where does calm end and indifference begin?',
    ],
  },
  {
    slug: 'a-room-of-ones-own',
    title: 'A Room of One’s Own',
    author: 'Virginia Woolf',
    category: 'CLASSICS',
    cover: 'BERRY',
    chapters: 6,
    summary: 'An enduring essay on creative independence, education, and intellectual space.',
    description:
      'In 1928 Virginia Woolf gave two lectures about women and fiction. The essay that grew out of them asks a plain question: what does a person need in order to create?\n\nHer answer is time, money and a door that closes. It is short, sharp and often funny, and its question is still open for anyone who studies at a kitchen table.',
    aboutAuthor:
      'Virginia Woolf was an English writer, one of the most important authors of the twentieth century.',
    topics: [
      'What is your room of your own? Does it have to be a room?',
      'What stops people around you from studying: time, money or something else?',
      'Which of her arguments no longer holds, and which still does?',
    ],
  },
  {
    slug: 'west-with-the-night',
    title: 'West with the Night',
    author: 'Beryl Markham',
    category: 'ADVENTURE',
    cover: 'LILAC',
    chapters: 24,
    summary: 'A pioneering aviator’s lyrical memoir of courage, navigation, and solitude.',
    description:
      'Beryl Markham grew up in Kenya, trained horses and became a pilot when very few women flew. In 1936 she crossed the Atlantic alone from east to west.\n\nThe book is about learning a craft in which mistakes are expensive, and about being the only woman in the room, or in the sky.',
    aboutAuthor:
      'Beryl Markham was a pilot and racehorse trainer who grew up in Kenya. She was the first person to fly alone and without a stop from England to North America.',
    topics: [
      'What did learning to fly have in common with how you learn now?',
      'When did you last do something alone for the first time?',
      'How does she write about fear?',
    ],
  },
  {
    slug: 'deep-work',
    title: 'Deep Work',
    author: 'Cal Newport',
    category: 'PERSONAL_DEVELOPMENT',
    cover: 'INK',
    chapters: 7,
    summary: 'Practical habits for focused learning and mastering complex technical skills.',
    description:
      'The ability to concentrate is becoming rare exactly when it is worth the most. The book first explains why, and then offers rules for protecting your attention.\n\nWe count its three chapters and four rules as seven parts. Take what fits your life: not everyone can close a door for four hours.',
    aboutAuthor:
      'Cal Newport is a professor of computer science at Georgetown University who writes about work and technology.',
    topics: [
      'When during the day do you concentrate best, and what usually interrupts you?',
      'Which rule is realistic for someone with a family or a job, and which is not?',
      'Try one hour without a phone. What did you notice?',
    ],
  },
];

export const bookLists = [
  {
    slug: 'human-centered-thinking',
    title: 'Human-Centered Thinking',
    summary: 'For future designers and researchers: how people see, decide and make mistakes.',
    books: ['the-design-of-everyday-things', 'invisible-women', 'thinking-fast-and-slow'],
  },
  {
    slug: 'focus-and-calm',
    title: 'Focus and Calm',
    summary: 'For busy weeks: how to protect your attention and keep a steady mind.',
    books: ['deep-work', 'meditations', 'a-room-of-ones-own'],
  },
  {
    slug: 'courage-and-imagination',
    title: 'Courage and Imagination',
    summary: 'Stories about going where nobody expected you, on this planet and beyond it.',
    books: ['west-with-the-night', 'klara-and-the-sun', 'a-room-of-ones-own'],
  },
];

/** The first Book of the Month. Moderators choose the next ones. */
export const firstPick = 'the-design-of-everyday-things';
