import type { LessonInput } from '@wta/shared';

type DemoLesson = Pick<LessonInput, 'title' | 'content' | 'durationMinutes'> & Partial<LessonInput>;

/** Short original sample courses. They are always marked as demo in the interface. */
export const demoCourses: {
  slug: string;
  title: string;
  path: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  format: 'READING' | 'PRACTICE';
  summary: string;
  description: string;
  outcomes: string[];
  modules: { title: string; lessons: DemoLesson[] }[];
}[] = [
  {
    slug: 'demo-first-steps-in-web-development',
    title: 'First Steps in Web Development',
    path: 'frontend-development',
    level: 'BEGINNER',
    format: 'PRACTICE',
    summary: 'Understand how a web page works and build a small one yourself, with no experience.',
    description:
      'You will look behind an ordinary web page, write your first HTML and give it some style. All you need is a computer, a browser and a text editor.\n\nEvery lesson ends with a small task.',
    outcomes: [
      'Explain what happens when you open a web page',
      'Write a page with headings, text and links',
      'Change how a page looks with CSS',
    ],
    modules: [
      {
        title: 'How the web works',
        lessons: [
          {
            title: 'What happens when you open a page',
            durationMinutes: 15,
            content:
              '## A short conversation\n\nWhen you enter an address, your browser asks another computer, called a **server**, for a page. The server answers with text files, and the browser turns them into what you see.\n\nThree languages share the work:\n\n- **HTML** describes the content: this is a heading, this is a link.\n- **CSS** describes the look: colours, sizes, spacing.\n- **JavaScript** describes behaviour: what happens after a click.\n\nYou do not need all three to begin. HTML alone is enough for a real page.',
            task: 'Open any page, right-click and choose **View page source**. Find one heading and one link in the text.',
          },
          {
            title: 'Your first HTML file',
            durationMinutes: 25,
            content:
              '## Tags\n\nHTML marks pieces of text with **tags**. Most come in pairs:\n\n```html\n<h1>Hello!</h1>\n<p>This is my first page.</p>\n```\n\n`h1` is the main heading, `p` is a paragraph. A link also needs an address:\n\n```html\n<a href="https://example.com">Visit the example</a>\n```\n\nSave the text in a file called `index.html` and open it in your browser. You have made a web page.',
            task: 'Create a page about something you enjoy: one heading, two paragraphs and one link.',
            isAssignment: true,
            dueWeek: 1,
            materials: [
              {
                title: 'HTML elements reference',
                url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements',
              },
            ],
          },
        ],
      },
      {
        title: 'Make it yours',
        lessons: [
          {
            title: 'Colour and type with CSS',
            durationMinutes: 30,
            content:
              '## Rules\n\nA CSS rule says what to change and how:\n\n```css\nh1 {\n  color: rebeccapurple;\n  font-family: Georgia, serif;\n}\n```\n\nPut your rules between `<style>` and `</style>` at the top of the file. Change one value at a time and reload the page: small experiments teach faster than long ones.\n\nCheck that the text is still easy to read. Pale grey on white looks elegant and helps nobody.',
            task: 'Choose two colours and one font for your page. Ask someone whether it is easy to read.',
            isAssignment: true,
            dueWeek: 2,
            materials: [
              {
                title: 'Contrast checker',
                url: 'https://webaim.org/resources/contrastchecker/',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'demo-asking-good-questions-of-data',
    title: 'Asking Good Questions of Data',
    path: 'data-analytics',
    level: 'BEGINNER',
    format: 'READING',
    summary: 'Learn to think like an analyst before opening a single spreadsheet.',
    description:
      'Good analysis starts with a good question. In two short lessons you will practise turning a vague request into something data can answer, and reading a chart critically.',
    outcomes: ['Turn a vague request into a clear question', 'Spot common ways charts mislead'],
    modules: [
      {
        title: 'Before the numbers',
        lessons: [
          {
            title: 'From a vague wish to a question',
            durationMinutes: 20,
            content:
              '## "How are we doing?"\n\nThis question has no answer until we know who is asking and what they will decide. Try three follow-ups:\n\n1. **What will you do differently** depending on the answer?\n2. **Compared with what?** Last month, a plan, another group?\n3. **Which people or events** are we talking about?\n\n"How are we doing?" may become "Did more new students finish their first lesson in March than in February?" Now you know what to count.',
            task: 'Take a vague question from your own life, such as "Do I spend too much?", and rewrite it with the three follow-ups.',
          },
          {
            title: 'Reading a chart with care',
            durationMinutes: 20,
            content:
              '## Look at the edges first\n\nBefore the shape of a line, read the title, the axes and the source.\n\n- **An axis that does not start at zero** can make a small change in bars look dramatic.\n- **A short period** can hide the usual ups and downs.\n- **Two lines moving together** do not prove that one causes the other.\n\nA careful reader asks what the chart leaves out.',
          },
        ],
      },
    ],
  },
  {
    slug: 'demo-design-a-small-app-screen',
    title: 'Design a Small App Screen',
    path: 'ux-ui-design',
    level: 'INTERMEDIATE',
    format: 'PRACTICE',
    summary: 'Go from a real need to a tested paper prototype in one afternoon.',
    description:
      'You will talk with one person, sketch several ideas and test the best one on paper. No design software is needed.',
    outcomes: [
      'Hold a short user interview',
      'Compare several solutions on paper',
      'Test a prototype with another person',
    ],
    modules: [
      {
        title: 'Understand',
        lessons: [
          {
            title: 'A ten-minute interview',
            durationMinutes: 60,
            content:
              '## Ask about the past, not the future\n\n"Would you use an app for this?" invites a polite yes. "Tell me about the last time you did this" brings out what really happened.\n\nListen for workarounds: notes on the fridge, screenshots, reminders sent to oneself. Each one marks a need that nothing meets yet.',
            task: 'Ask someone about the last time they planned a meal, a trip or a week. Write down three things that surprised you.',
            isAssignment: true,
            dueWeek: 1,
          },
        ],
      },
      {
        title: 'Sketch and test',
        lessons: [
          {
            title: 'Six sketches in twelve minutes',
            durationMinutes: 40,
            content:
              '## Quantity first\n\nFold a sheet into six parts and give each two minutes. The first ideas are the obvious ones. The interesting ones tend to come after you think you have run out.\n\nChoose one and redraw it larger, with real words instead of scribbles.',
            task: 'Draw six versions of one screen that answers a need from your interview.',
          },
          {
            title: 'Test it on paper',
            durationMinutes: 45,
            content:
              '## Say little, watch closely\n\nPut the drawing in front of someone and give them a goal, not instructions: "You want to plan dinner for Friday." Ask them to point where they would tap and to think aloud.\n\nWhen they hesitate, do not help at once. That pause is what you came for.',
            task: 'Test your screen with one person and change at least one thing afterwards.',
            isAssignment: true,
            dueWeek: 3,
          },
        ],
      },
    ],
  },
];
