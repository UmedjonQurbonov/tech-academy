export const NOTIFICATION_TYPES = [
  'WORK_ACCEPTED',
  'WORK_CHANGES_REQUESTED',
  'COHORT_APPROVED',
  'COHORT_DECLINED',
  'COHORT_CHANGED',
  'COHORT_CANCELLED',
  'EVENT_SOON',
  'EVENT_CHANGED',
  'EVENT_CANCELLED',
  'POST_COMMENTED',
  'CONTENT_HIDDEN',
  'CONTENT_RESTORED',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** They are deleted after this many days, read or not. */
export const NOTIFICATION_KEEP_DAYS = 90;

export interface Notification {
  id: string;
  type: NotificationType;
  /** What it is about, such as the title of a course. */
  subject: string;
  /** A page of the site. */
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPage {
  items: Notification[];
  page: number;
  pageSize: number;
  total: number;
  /** Over all pages. */
  unread: number;
}
