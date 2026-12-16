import { z } from './zod.ts';
import { httpsUrlSchema, paginationSchema, searchSchema } from './api.ts';
import { isTimeZone } from './time-zone.ts';

export const EVENT_TYPES = ['WORKSHOP', 'WEBINAR', 'MEETUP'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const EVENT_STATUSES = ['DRAFT', 'PUBLISHED', 'CANCELLED'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

/** Everything but "past" means events that have not ended yet. */
export const EVENT_PERIODS = ['upcoming', 'week', 'month', 'past'] as const;
export type EventPeriod = (typeof EVENT_PERIODS)[number];

export const eventListQuerySchema = paginationSchema.extend({
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
  type: z.enum(EVENT_TYPES).optional(),
  place: z.enum(['online', 'offline']).optional(),
  when: z.enum(EVENT_PERIODS).default('upcoming'),
});
export type EventListQuery = z.infer<typeof eventListQuerySchema>;

const DAY_MS = 86_400_000;

export const eventInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Use at least 3 characters.')
      .max(120, 'Use at most 120 characters.'),
    summary: z
      .string()
      .trim()
      .min(10, 'Describe the event in at least 10 characters.')
      .max(240, 'Use at most 240 characters.'),
    description: z.string().trim().max(10_000, 'Use at most 10,000 characters.'),
    type: z.enum(EVENT_TYPES, 'Choose a type.'),
    isOnline: z.boolean(),
    /** Where to come. Empty for online events. */
    place: z.string().trim().max(200, 'Use at most 200 characters.'),
    /** Where to join. Empty for events in person. */
    joinUrl: httpsUrlSchema,
    startsAt: z.iso.datetime('Enter the date and time.'),
    endsAt: z.iso.datetime('Enter the date and time.'),
    timeZone: z.string().max(60).refine(isTimeZone, 'Choose a time zone.'),
    capacity: z
      .number('Enter a number.')
      .int('Use a whole number.')
      .min(1, 'Enter at least 1.')
      .max(100_000, 'Enter at most 100,000.')
      .nullable(),
    /** For events of The Reading Room. */
    bookId: z.uuid('Choose a book.').nullable(),
  })
  .refine((event) => event.isOnline || event.place !== '', {
    message: 'Say where the event takes place.',
    path: ['place'],
  })
  .refine((event) => Date.parse(event.endsAt) > Date.parse(event.startsAt), {
    message: 'The end must be after the start.',
    path: ['endsAt'],
  })
  .refine((event) => Date.parse(event.endsAt) - Date.parse(event.startsAt) <= 14 * DAY_MS, {
    message: 'An event can last at most 14 days.',
    path: ['endsAt'],
  })
  .transform((event) => (event.isOnline ? { ...event, place: '' } : { ...event, joinUrl: '' }));
export type EventInput = z.infer<typeof eventInputSchema>;

export const eventStatusSchema = z.object({ status: z.enum(['PUBLISHED', 'CANCELLED']) });

export interface EventCard {
  id: string;
  slug: string;
  title: string;
  summary: string;
  type: EventType;
  status: EventStatus;
  isOnline: boolean;
  place: string;
  startsAt: string;
  endsAt: string;
  timeZone: string;
  /** null when the number of seats is not limited. */
  seatsLeft: number | null;
  /** The book under discussion. */
  book: { slug: string; title: string } | null;
  isDemo: boolean;
}

export interface EventDetail extends EventCard {
  description: string;
  /** For the signed-in visitor. */
  registered: boolean;
  /** Only for people who registered. */
  joinUrl: string;
}

export interface MyEvents {
  upcoming: EventCard[];
  past: EventCard[];
}

export const managedEventQuerySchema = paginationSchema.extend({
  search: searchSchema,
  status: z.enum(EVENT_STATUSES).optional(),
});
export type ManagedEventQuery = z.infer<typeof managedEventQuerySchema>;

export interface ManagedEvent extends EventInput {
  id: string;
  slug: string;
  status: EventStatus;
  isDemo: boolean;
  registrationCount: number;
}
export type ManagedEventListItem = Pick<
  ManagedEvent,
  'id' | 'title' | 'status' | 'isDemo' | 'startsAt' | 'timeZone' | 'capacity' | 'registrationCount'
>;
