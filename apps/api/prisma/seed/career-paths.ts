/** Reference content: descriptions of real professions, written for the academy. */
export const careerPaths = [
  {
    slug: 'frontend-development',
    title: 'Frontend Development',
    summary:
      'Craft responsive, accessible web interfaces where visual design meets clean interactive code.',
    description:
      'Frontend developers build the part of a product that people see and touch: pages, forms, menus and everything that reacts to a click. They work between design and engineering and speak the language of both.\n\nYou might enjoy it if you like to see the result of your work at once, and care about the small things that make a page pleasant to use.',
    tasks: [
      'Turn a design into a working page',
      'Check a page on a phone, with a keyboard and with a screen reader',
      'Find out why something looks or behaves unexpectedly',
      'Review code and discuss solutions with designers',
    ],
    skills: ['HTML and CSS', 'JavaScript', 'Accessibility', 'Version control', 'An eye for layout'],
    steps: [
      'HTML, CSS and how a web page works',
      'JavaScript and interactive pages',
      'A small project of your own, published online',
    ],
  },
  {
    slug: 'backend-development',
    title: 'Backend Development',
    summary: 'Architect APIs, databases, and scalable server logic that power modern applications.',
    description:
      'Backend developers build what happens after someone presses a button: where the data is kept, who may see it and how the answer gets back quickly. Their work is invisible when it is done well.\n\nYou might enjoy it if you like order, rules and the question of how things work inside, and do not need a picture to feel that something is finished.',
    tasks: [
      'Design how data is stored',
      'Write the rules an application follows',
      'Find the cause of a slow or wrong answer',
      'Write tests and review code',
    ],
    skills: [
      'A programming language',
      'Databases and SQL',
      'How the web exchanges data',
      'Testing',
      'Security basics',
    ],
    steps: ['Programming basics in one language', 'Databases and SQL', 'A small API with tests'],
  },
  {
    slug: 'ux-ui-design',
    title: 'UI/UX Design',
    summary: 'Research human behavior and design clear, dignified digital experiences.',
    description:
      'UX designers study what people need and where they get stuck. UI designers shape how the answer looks and feels. In many teams one person does both.\n\nDrawing talent is not required. Curiosity about people, and the patience to try a fifth version, matter more.',
    tasks: [
      'Interview people about how they do things today',
      'Sketch and compare solutions',
      'Build a clickable prototype',
      'Watch someone use it and improve it',
    ],
    skills: [
      'User research',
      'Visual hierarchy',
      'Prototyping',
      'Accessibility',
      'Explaining decisions',
    ],
    steps: [
      'User research and information architecture',
      'Wireframes, typography and layout',
      'An interactive prototype tested with people',
    ],
  },
  {
    slug: 'quality-assurance',
    title: 'Quality Assurance',
    summary:
      'Protect software reliability through structured testing and sharp attention to detail.',
    description:
      'QA specialists look at a product from every angle: the usual way, the unusual way and the way nobody planned for. They protect users and give a team the confidence to release.\n\nAttention to detail and a healthy suspicion are a strong start. It is also a common first step into a technical team.',
    tasks: [
      'Plan what to check and why',
      'Explore a new feature',
      'Describe a problem so it can be repeated',
      'Automate routine checks',
    ],
    skills: [
      'Attention to detail',
      'Test design',
      'Clear bug reports',
      'Basic programming',
      'Empathy for users',
    ],
    steps: [
      'Testing fundamentals and test cases',
      'Tools for checking websites and APIs',
      'Automated testing basics',
    ],
  },
  {
    slug: 'data-analytics',
    title: 'Data Analytics',
    summary: 'Uncover meaningful trends in complex datasets and guide evidence-based strategy.',
    description:
      'Analysts start with a question, find the data that can answer it and explain what it does and does not show. The explanation is as important as the calculation.\n\nYou might enjoy it if you notice patterns, ask "how do we know that?" and like a tidy table.',
    tasks: [
      'Clarify the question behind a request',
      'Collect and clean data',
      'Build charts and reports',
      'Present findings and their limits',
    ],
    skills: ['Spreadsheets', 'SQL', 'Basic statistics', 'Data visualisation', 'Storytelling'],
    steps: [
      'Spreadsheets and good questions',
      'SQL and basic statistics',
      'Charts and a small study of your own',
    ],
  },
  {
    slug: 'project-management',
    title: 'Project Management',
    summary: 'Coordinate timelines, unblock teams, and deliver ambitious initiatives on schedule.',
    description:
      'Project managers make work visible: who does what, by when, and what is in the way. They notice trouble early and help a team deal with it.\n\nIf friends already ask you to organise the trip, you know part of this job.',
    tasks: [
      'Agree on goals and scope',
      'Build and update a plan',
      'Remove obstacles',
      'Keep everyone informed',
    ],
    skills: ['Planning', 'Communication', 'Risk management', 'Negotiation', 'Agile basics'],
    steps: [
      'Goals, scope and a simple plan',
      'Agile basics and team routines',
      'Leading a small project from start to finish',
    ],
  },
  {
    slug: 'business-analysis',
    title: 'Business Analysis',
    summary:
      'Translate stakeholder goals into clear technical requirements and process improvements.',
    description:
      'Business analysts stand between the people who need something and the people who build it. They ask questions until a vague wish becomes a clear description that both sides agree on.\n\nYou might enjoy it if you often find yourself explaining one person to another, and like to understand how an organisation really works.',
    tasks: [
      'Interview people about how they work today',
      'Draw a process and find where it gets stuck',
      'Write requirements that cannot be misread',
      'Check that the result solves the problem',
    ],
    skills: ['Interviewing', 'Process mapping', 'Clear writing', 'SQL basics', 'Facilitation'],
    steps: [
      'Requirements and user stories',
      'SQL and data interpretation',
      'Process mapping and work with stakeholders',
    ],
  },
  {
    slug: 'it-administration',
    title: 'IT Administration',
    summary: 'Maintain secure cloud infrastructure, networks, and reliable organizational systems.',
    description:
      'IT administrators keep the systems of an organisation running and safe: accounts, networks, servers and the rules that protect them. Part of the job is technical, and part is helping colleagues calmly when something stops working.\n\nYou might enjoy it if you like to find the cause of a problem, prepare for bad days in advance and be the person others can rely on.',
    tasks: [
      'Set up accounts and access',
      'Watch over systems and install updates',
      'Find and repair the cause of a failure',
      'Prepare backups and practise restoring them',
    ],
    skills: [
      'Networks and operating systems',
      'Cloud services',
      'Security basics',
      'Troubleshooting',
      'Documentation',
    ],
    steps: [
      'Networks and operating systems',
      'Access, backups and security basics',
      'Cloud services and simple automation',
    ],
  },
  {
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    summary:
      'Connect technology products with global audiences through data-informed storytelling.',
    description:
      'Digital marketers combine creative ideas with measurement. They write, plan, test and compare, then do more of what works.\n\nIt is a good fit for people who enjoy both words and numbers and are curious about why people choose what they choose.',
    tasks: [
      'Study an audience',
      'Plan a campaign',
      'Create texts and visuals with colleagues',
      'Compare results and adjust',
    ],
    skills: ['Copywriting', 'Audience research', 'Web analytics', 'Experimentation', 'Planning'],
    steps: [
      'Audience research and clear texts',
      'Channels, campaigns and planning',
      'Web analytics and experiments',
    ],
  },
  {
    slug: 'technical-writing',
    title: 'Technical Writing',
    summary:
      'Turn intricate engineering concepts into clear documentation, guides, and API references.',
    description:
      'Technical writers explain how something works to the people who have to use it. They talk with engineers, try the product themselves and write the guide they would have wanted to read.\n\nLanguages, journalism and teaching are all excellent backgrounds. Curiosity about technology matters more than knowing it already.',
    tasks: [
      'Interview engineers',
      'Try a product and write down each step',
      'Write and edit guides and references',
      'Improve the texts in an interface',
    ],
    skills: [
      'Writing and editing',
      'Structure',
      'Research',
      'Markdown and version control',
      'Reading simple code',
    ],
    steps: [
      'Clear writing and structure',
      'Markdown, version control and API basics',
      'A guide to a product you know',
    ],
  },
  {
    slug: 'it-recruitment',
    title: 'IT Recruitment',
    summary: 'Identify engineering talent and build thriving, inclusive technology teams.',
    description:
      'Recruiters and people partners in technology companies meet candidates, guide managers and improve how a company hires, welcomes and supports its staff.\n\nNo coding is needed, but curiosity about technical work helps you ask good questions.',
    tasks: [
      'Understand what a team really needs',
      'Interview candidates',
      'Make the first weeks of a new colleague easier',
      'Collect feedback and act on it',
    ],
    skills: ['Listening', 'Interviewing', 'Fair assessment', 'Organisation', 'Confidentiality'],
    steps: [
      'Technology roles and what they do',
      'Searching for people and writing to them',
      'Fair interviews and feedback',
    ],
  },
  {
    slug: 'product-management',
    title: 'Product Management',
    summary:
      'Define product vision, prioritize user needs, and unite design, data, and engineering around meaningful outcomes.',
    description:
      'Product managers connect what users need, what a business can support and what a team can build. They rarely give orders. They listen, choose priorities and explain the reasons.\n\nIt suits people who like variety, can live with uncertainty and enjoy helping others do good work.',
    tasks: [
      'Talk with users',
      'Choose priorities',
      'Describe a problem and what success looks like',
      'Follow results after a release',
    ],
    skills: ['Prioritisation', 'Interviewing', 'Working with data', 'Writing', 'Facilitation'],
    steps: [
      'User problems and interviews',
      'Priorities, goals and product metrics',
      'A product case of your own',
    ],
  },
];
