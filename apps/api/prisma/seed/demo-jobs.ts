/** Sample jobs of employers that do not exist. The site marks them as demo. */
const note =
  '> This is a sample. The employer does not exist, and an application will not lead to a job.\n\n';

export const demoJobs = [
  {
    slug: 'demo-junior-web-developer',
    title: 'Junior Web Developer',
    company: 'Example Studio',
    summary: 'Help a small team build and improve websites for local organisations.',
    description: `${note}## What you would do\n\n- Build pages from ready designs\n- Fix small problems and learn from reviews\n- Discuss solutions with a designer\n\n## What helps\n\n- HTML, CSS and the basics of JavaScript\n- One or two small projects of your own\n- The habit of asking when something is unclear`,
    path: 'software-development',
    type: 'FULL_TIME',
    level: 'JUNIOR',
    workplace: 'HYBRID',
    location: 'Dushanbe',
  },
  {
    slug: 'demo-data-internship',
    title: 'Data Analytics Internship',
    company: 'Sample Analytics',
    summary: 'Three months of real questions, tidy tables and a mentor who answers.',
    description: `${note}## What you would do\n\n- Clean data in spreadsheets\n- Prepare simple charts\n- Present one small study at the end\n\n## What helps\n\n- Confidence with spreadsheets\n- Curiosity about where numbers come from`,
    path: 'data-analytics',
    type: 'INTERNSHIP',
    level: 'JUNIOR',
    workplace: 'REMOTE',
    location: 'Anywhere',
  },
  {
    slug: 'demo-content-editor',
    title: 'Content Editor',
    company: 'Placeholder Media',
    summary: 'Edit articles and interface texts so that readers understand them at once.',
    description: `${note}## What you would do\n\n- Edit texts by several authors\n- Plan topics for the month\n- Improve the wording in a mobile app\n\n## What helps\n\n- Two years of work with texts\n- Examples before and after your editing`,
    path: 'content-communication',
    type: 'PART_TIME',
    level: 'MIDDLE',
    workplace: 'ON_SITE',
    location: 'Khujand',
  },
] as const;
