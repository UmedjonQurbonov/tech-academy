/** "Recent" in the figures for administrators means this many days. */
export const STATS_DAYS = 30;
export const STATS_MONTHS = 6;

export interface MonthStats {
  /** "2026-12" (UTC). */
  month: string;
  enrollments: number;
  assessments: number;
}

export interface CohortSeats {
  id: string;
  courseTitle: string;
  startsOn: string;
  approved: number;
  capacity: number;
}

export interface WaitingApplication {
  id: string;
  cohortId: string;
  name: string;
  courseTitle: string;
  startsOn: string;
  createdAt: string;
}

/** Every figure is counted in the database at the moment of the request. */
export interface AcademyStats {
  users: { total: number; recent: number };
  /** People who enrolled, completed a lesson or handed in work recently, and cohorts under way. */
  students: { active: number; liveCohorts: number };
  applications: { pending: number; waiting: WaitingApplication[] };
  assessments: { completed: number; started: number };
  /** People who keep track of a book or have written a note about one. */
  readers: number;
  courses: { published: number; enrollments: number };
  events: {
    upcoming: number;
    next: { id: string; title: string; startsAt: string; timeZone: string } | null;
  };
  /** The last months, the current one included, oldest first. */
  months: MonthStats[];
  /** Cohorts with a limited number of seats that are not over. */
  cohorts: CohortSeats[];
  mentor: {
    available: boolean;
    questionsToday: number;
    dailyTotal: number;
    perStudent: number;
    /** Recently. */
    questions: number;
    students: number;
    inputTokens: number;
    outputTokens: number;
  };
  questionBank: { questions: number; careerPaths: number };
  readingRoom: { bookTitle: string | null; notes: number; openReports: number };
  /** Sample records that should go before the academy opens. */
  demo: { courses: number; events: number; jobs: number };
}
