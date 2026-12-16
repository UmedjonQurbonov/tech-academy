export type ActivityType =
  | 'LESSON_COMPLETED'
  | 'WORK_SUBMITTED'
  | 'ASSESSMENT_COMPLETED'
  | 'BOOK_FINISHED'
  | 'NOTE_WRITTEN'
  | 'POST_WRITTEN'
  | 'EVENT_REGISTERED';

export interface ActivityItem {
  type: ActivityType;
  /** Empty for the assessment. */
  subject: string;
  link: string;
  at: string;
}

/** What the student has done lately. Only she sees it. */
export interface Activity {
  /** Days (UTC) among the last 30 on which she completed a lesson or handed in work. */
  studyDays: number;
  recent: ActivityItem[];
}
