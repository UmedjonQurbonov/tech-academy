export const auth = {
  slogan: ['Your Potential.', 'Your Path.', 'Your Future.'],
  mission:
    'A calm place to explore what you enjoy, learn at your own pace and find where you fit in the digital world.',
  email: 'Email',
  password: 'Password',
  name: 'Your name',
  newPassword: 'New password',
  passwordHint: (least: number) => `At least ${least} characters. A few random words work well.`,
  login: {
    title: 'Welcome back',
    intro: 'Sign in to continue where you left off.',
    newHere: 'New to the academy?',
    passwordChanged: 'Your password was changed. Sign in with the new one.',
    forgot: 'Forgot your password?',
    submit: 'Sign in',
  },
  register: {
    title: 'Create your account',
    intro: 'It takes a minute. You can change your name later.',
    haveAccount: 'Already have an account?',
    submit: 'Create account',
    /** Links stand in place of {terms} and {privacy}. */
    agreement:
      'By creating an account you accept the {terms}. The {privacy} explains how we use your data.',
  },
  forgot: {
    title: 'Reset your password',
    intro: 'Enter the email you registered with and we will send you a link.',
    back: 'Back to login',
    sent: (email: string) =>
      `If ${email} has an account, a reset link is on its way. It works for 30 minutes. Check your spam folder if you do not see it.`,
    submit: 'Send reset link',
  },
  reset: {
    incompleteTitle: 'This link is incomplete',
    incomplete: 'Open the link from your email again, or request a new one.',
    title: 'Choose a new password',
    intro: 'You will be signed out on every device and can sign in with the new password.',
    request: 'Request a new link',
    submit: 'Save new password',
  },
};

export const assessment = {
  answered: (count: number, total: number) => `You have answered ${count} of ${total} questions.`,
  choose: 'Choose the answer that is closest to you.',
  progress: 'Assessment progress',
  sections: 'Sections',
  sectionOf: (index: number, total: number) => `${index} of ${total}`,
  question: 'Question',
  questionOf: (index: number, total: number) => `Question ${index} of ${total}`,
  /** As part of a sentence. */
  interests: {
    people: 'an interest in people',
    data: 'an interest in data',
    systems: 'an interest in systems',
    visuals: 'an interest in visual work',
    words: 'an interest in words',
  },
  back: 'Back',
  next: 'Continue',
  finish: 'See my result',
  result: {
    tab: 'Your result',
    open: (paths: string) =>
      `Your answers do not lean strongly in one direction, which leaves every path open. The closest ones are ${paths}.`,
    standsOut: (qualities: string, paths: string) =>
      `What stands out in your answers: ${qualities}. You could use this every day in ${paths}.`,
    chosen: (picks: number, chances: number) => `Chosen ${picks} out of ${chances} times`,
    completedOn: (date: string) => `Completed on ${date}.`,
    all: 'All results',
    change: 'Change my answers',
    keepTitle: 'Keep this result',
    keep: 'Without an account it disappears when you close this tab. Create one to save it, take the courses and compare results later.',
  },
  sample: {
    tab: 'Sample result',
    lead: 'The answers behind this sample are invented. The result is calculated from them in the same way as yours will be.',
    turnTitle: 'Now it is your turn',
    turn: 'Twenty short questions, no account needed. You can change any answer on the way.',
  },
  history: {
    title: 'My results',
    lead: 'What you discovered about yourself, newest first. Nobody else sees this page.',
    none: 'No results yet',
    noneBody:
      'Twenty short questions show your strengths and the career paths where they are useful.',
    start: 'Start',
    again: 'Take it again',
    open: 'See the result',
    of: (date: string) => `of ${date}`,
  },
  card: {
    title: 'Career Matches',
    match: (percent: number) => `${percent}% match`,
    open: 'See your result',
    invite: 'Twenty short questions show where your strengths are useful.',
    resume: 'Continue the questions',
    start: 'Discover your strengths',
  },
};

export const catalog = {
  length: 'Length',
  anyLength: 'Any length',
  lengths: { short: 'Under 2 hours', medium: '2 to 10 hours', long: 'Over 10 hours' },
  format: 'Format',
  anyFormat: 'Any format',
  sort: 'Sort',
  sorts: { newest: 'Newest first', title: 'By title', shortest: 'Shortest first' },
  none: 'No courses found',
  empty: 'The first courses are being prepared. Come back soon.',
};

export const myCourses = {
  title: 'My courses',
  lead: 'The one you touched last comes first.',
  enrolled: 'Enrolled courses',
  review: 'Review',
  start: 'Start',
  resume: 'Continue',
  none: 'Your first course is waiting',
  noneBody: 'Choose something that makes you curious. You can always change direction later.',
};

export const paths = {
  title: 'Career paths',
  lead: 'Digital work has room for very different people. Read what each path is like day to day and notice what makes you curious.',
  all: 'All career paths',
  skills: 'Skills you would grow',
  week: 'An ordinary week might include',
  begin: 'Where to begin',
  courses: 'Courses on this path',
  noCourses: 'There are no courses on this path yet.',
  seeCourses: 'See all courses',
};

export const events = {
  register: 'Register Free',
  view: 'View event',
  online: 'Online',
  inPerson: 'In person',
  lead: 'Workshops, webinars and meetups. Come to learn something or simply to meet others.',
  when: 'When',
  periods: {
    upcoming: 'All upcoming',
    week: 'Next 7 days',
    month: 'Next 30 days',
    past: 'Past events',
  },
  place: 'Place',
  anyPlace: 'Online and in person',
  none: 'No events found',
  noneBody: 'Try another period or fewer filters.',
  empty: 'Nothing is planned at the moment. Come back soon.',
  noSeats: 'No seats left',
  seatsLeft: (seats: string) => `${seats} left`,
  yourZone: 'In your time zone',
  yourTime: 'Your time',
  range: (start: string, end: string) => `${start} to ${end}`,
  all: 'All events',
  demo: 'A sample event. It will not take place.',
  about: 'About the event',
  where: 'Where',
  book: 'Book',
  seats: 'Seats',
  registered: 'You are registered.',
  join: 'Join online',
  joinNote: 'Only people who registered see this link.',
  noLink: 'The link to join will appear here before the event.',
  cancel: 'Cancel registration',
  cancelTitle: 'Cancel your registration?',
  cancelBody: 'Your seat will be free for someone else.',
  keep: 'Keep it',
  isCancelled: 'This event is cancelled.',
  isOver: 'This event is over.',
  started: 'This event has started. Registration is closed.',
  full: 'All seats are taken. A seat may become free if someone cancels.',
  createAccount: 'Create an account to register',
  submit: 'Register',
  mine: {
    title: 'My events',
    lead: 'We write to you if the time or place changes, or if an event is cancelled.',
    upcoming: 'Coming up',
    none: 'Nothing planned yet',
    noneBody: 'Choose an event and register. It will appear here.',
    see: 'See events',
  },
};

export const career = {
  title: 'Career Center',
  lead: 'Jobs and internships, and practical guides to getting one.',
  guides: 'Prepare for the next step',
  moreGuides: 'More guides',
  search: 'Job or employer',
  place: 'City or country',
  allPaths: 'All paths',
  workplace: 'Workplace',
  anyWorkplace: 'Any workplace',
  open: 'Open positions',
  none: 'No positions found',
  empty: 'There are no open positions right now. The guides below are always here.',
  applyBy: 'Apply by',
  job: {
    all: 'All positions',
    demo: 'A sample, not a real job. The employer does not exist.',
    about: 'About the job',
    location: 'Location',
    apply: 'Apply',
    yours: 'Your application',
    seenBy: (email: string) =>
      `Administrators of the academy will see your name, ${email}, and what you write here.`,
    message: 'About you',
    messageHint: 'Why this job, and what have you already tried or learned?',
    link: 'Link to your resume or portfolio',
    send: 'Send application',
    appliedOn: (date: string) => `You applied on ${date}.`,
    withdraw: 'Withdraw application',
    seeMine: 'See my applications',
    withdrawTitle: 'Withdraw your application?',
    withdrawBody: 'Your text will be deleted. You can apply again while the job is open.',
    withdrawConfirm: 'Withdraw',
    isClosed: 'This job no longer accepts applications.',
    elsewhere: 'The employer accepts applications on another website:',
    applyOn: (site: string) => `Apply on ${site}`,
    createAccount: 'Create an account to apply',
  },
  mine: {
    title: 'My applications',
    lead: 'Applications you sent through the academy. If there is an answer, it comes by email.',
    sentOn: (date: string) => `Sent on ${date}`,
    openJob: 'Open the job',
    resume: 'Your resume or portfolio',
    none: 'No applications yet',
    noneBody: 'Look at open positions, or begin with the guides to a resume and an interview.',
    toCenter: 'Go to the Career Center',
  },
};

export const saved = {
  title: 'Saved',
  lead: 'Courses, books and jobs you wanted to come back to.',
  none: 'Nothing saved yet',
  noneBody: 'Use the button “Save for later” on the page of a course, a book or a job.',
  seeJobs: 'See jobs',
  courses: 'Courses',
  books: 'Books',
  jobs: 'Jobs',
  save: 'Save for later',
  isSaved: 'Saved',
  signIn: 'Sign in to save',
};

export const profile = {
  tab: 'Profile',
  title: 'Your profile',
  lead: 'Tell us what to call you and what interests you.',
  about: 'About you',
  aboutHint: (most: number) => `Optional, up to ${most} characters. Only you can see it.`,
  saved: 'Your profile is saved.',
  save: 'Save profile',
  teacher: {
    title: 'On the pages of your courses',
    lead: 'Your name and these lines are public. Both are optional.',
    headline: 'What you do',
    headlineHint: 'For example: Product designer, 8 years in education.',
    bio: 'A few words to your students',
    bioHint: (most: number) => `Up to ${most} characters.`,
    saved: 'Students can see it now.',
    save: 'Save for students',
  },
};

export const about = {
  title: 'An academy for women who want to find their own way into the digital world',
  sections: [
    {
      title: 'What we believe',
      text: [
        'Talent does not come in one shape. A person who loves languages can become an excellent analyst, and a person who loves order can lead a team through a difficult project.',
        'So we do not sort people into "technical" and "not technical". We help each woman notice what gives her energy, and show where that is useful in digital work.',
      ],
    },
    {
      title: 'How learning works here',
      text: [
        'Courses are divided into short lessons with a small task to try. You study at your own pace, and your progress is saved, so a busy week never means starting again.',
        'You can follow one path or look into several. Changing your mind is part of finding your way.',
      ],
    },
    {
      title: 'What we do not promise',
      text: [
        'A course cannot guarantee a job, and we will not say that it does. We do not issue accredited certificates either.',
        'What we offer is clear material, honest descriptions of professions and respect for your time.',
      ],
    },
  ],
  fitTitle: 'See where you might fit',
  fit: 'Discover your strengths',
};

export const legalNotice: string =
  'This is a working draft. It describes how the site works today and has not been reviewed by a lawyer. A reviewed version with contact details will replace it before the academy opens to the public.';
