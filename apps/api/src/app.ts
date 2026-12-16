import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { Env } from './config/env.ts';
import { unauthenticated } from './lib/errors.ts';
import type { KeepAlive } from './lib/keep-alive.ts';
import type { Logger } from './lib/logger.ts';
import { createMailSender } from './lib/mail-sender.ts';
import type { Mailer } from './lib/mailer.ts';
import type { Db } from './lib/prisma.ts';
import { loadSession } from './middleware/auth.ts';
import { handleError, handleNotFound } from './middleware/error-handler.ts';
import { requireSameOrigin } from './middleware/origin.ts';
import { createRateLimiter } from './middleware/rate-limit.ts';
import { createActivityRepository } from './modules/activity/activity.repository.ts';
import { createActivityRoutes } from './modules/activity/activity.routes.ts';
import { createAssessmentRepository } from './modules/assessment/assessment.repository.ts';
import { createAssessmentRoutes } from './modules/assessment/assessment.routes.ts';
import { createAssessmentService } from './modules/assessment/assessment.service.ts';
import { createAuthRepository } from './modules/auth/auth.repository.ts';
import { createAuthRoutes } from './modules/auth/auth.routes.ts';
import { createAuthService } from './modules/auth/auth.service.ts';
import { createSessionCookie } from './modules/auth/session-cookie.ts';
import { createBookmarksRepository } from './modules/bookmarks/bookmarks.repository.ts';
import { createBookmarkRoutes } from './modules/bookmarks/bookmarks.routes.ts';
import { createBookmarksService } from './modules/bookmarks/bookmarks.service.ts';
import { createBooksRepository } from './modules/books/books.repository.ts';
import {
  createBookRoutes,
  createManageBookRoutes,
  createManageCollectionRoutes,
  createMyReadingRoutes,
  createReadingRoomRoutes,
} from './modules/books/books.routes.ts';
import { createBooksService } from './modules/books/books.service.ts';
import { createCareerPathsRepository } from './modules/career-paths/career-paths.repository.ts';
import { createCareerPathRoutes } from './modules/career-paths/career-paths.routes.ts';
import { createCareerPathsService } from './modules/career-paths/career-paths.service.ts';
import { createCohortsRepository } from './modules/cohorts/cohorts.repository.ts';
import {
  createCohortRoutes,
  createManageCohortRoutes,
  createMyCohortRoutes,
} from './modules/cohorts/cohorts.routes.ts';
import { createCohortsService } from './modules/cohorts/cohorts.service.ts';
import { createCommunityRepository } from './modules/community/community.repository.ts';
import { createCommunityRoutes, createMyPostRoutes } from './modules/community/community.routes.ts';
import { createCommunityService } from './modules/community/community.service.ts';
import { createModerationRepository } from './modules/community/moderation.repository.ts';
import { createModerationRoutes } from './modules/community/moderation.routes.ts';
import { createModerationService } from './modules/community/moderation.service.ts';
import { createCatalogRepository } from './modules/courses/catalog.repository.ts';
import {
  createCourseRoutes,
  createLessonRoutes,
  createMyCourseRoutes,
} from './modules/courses/courses.routes.ts';
import { createCoursesService } from './modules/courses/courses.service.ts';
import { createLearningRepository } from './modules/courses/learning.repository.ts';
import { createManageRepository } from './modules/courses/manage.repository.ts';
import { createManageCourseRoutes } from './modules/courses/manage.routes.ts';
import { createManageService } from './modules/courses/manage.service.ts';
import { createEventsRepository } from './modules/events/events.repository.ts';
import {
  createEventRoutes,
  createManageEventRoutes,
  createMyEventRoutes,
} from './modules/events/events.routes.ts';
import { createEventsService } from './modules/events/events.service.ts';
import { createJobsRepository } from './modules/jobs/jobs.repository.ts';
import {
  createJobRoutes,
  createManageJobRoutes,
  createMyApplicationRoutes,
} from './modules/jobs/jobs.routes.ts';
import { createJobsService } from './modules/jobs/jobs.service.ts';
import type { AskModel } from './modules/mentor/mentor.model.ts';
import { createMentorRepository } from './modules/mentor/mentor.repository.ts';
import { createMentorRoutes } from './modules/mentor/mentor.routes.ts';
import { createMentorService } from './modules/mentor/mentor.service.ts';
import { mentorProvider } from './modules/mentor/provider.ts';
import { createNotificationsRepository } from './modules/notifications/notifications.repository.ts';
import { createNotificationRoutes } from './modules/notifications/notifications.routes.ts';
import { createNotificationsService } from './modules/notifications/notifications.service.ts';
import { createSiteRoutes } from './modules/site/site.routes.ts';
import { createStatsRepository } from './modules/stats/stats.repository.ts';
import { createStatsRoutes } from './modules/stats/stats.routes.ts';
import { createStatsService } from './modules/stats/stats.service.ts';
import { createSubmissionsRepository } from './modules/submissions/submissions.repository.ts';
import {
  createManageSubmissionRoutes,
  createSubmissionRoutes,
} from './modules/submissions/submissions.routes.ts';
import { createSubmissionsService } from './modules/submissions/submissions.service.ts';
import { createUsersRepository } from './modules/users/users.repository.ts';
import { createAdminUserRoutes, createMeRoutes } from './modules/users/users.routes.ts';
import { createUsersService } from './modules/users/users.service.ts';
import { createUpkeep } from './upkeep.ts';

export interface AppDeps {
  env: Env;
  db: Db;
  mailer: Mailer;
  logger: Logger;
  /** The language model behind Aira. Without it the site says that Aira is not available. */
  ask?: AskModel;
  /** Folder with the built website. In development Vite serves it instead. */
  webDist?: string;
  keepAlive?: KeepAlive;
  /** See createRateLimiter. */
  limitScope?: string;
}

/** Compares without revealing through timing how much of the secret was right. */
function isSameSecret(given: string, expected: string) {
  const hash = (text: string) => createHash('sha256').update(text).digest();
  return timingSafeEqual(hash(given), hash(expected));
}

export function createApp({
  env,
  db,
  mailer,
  logger,
  ask,
  webDist,
  keepAlive = () => undefined,
  limitScope,
}: AppDeps) {
  const cookie = createSessionCookie(env);
  const sendLater = createMailSender({ mailer, logger, keepAlive });
  const limit = createRateLimiter({ db, keepAlive, scope: limitScope });
  const notifications = createNotificationsService(createNotificationsRepository(db), logger);
  const { notify } = notifications;
  const auth = createAuthService({
    repository: createAuthRepository(db),
    mailer,
    sendLater,
    webOrigin: env.WEB_ORIGIN,
    sessionTtlDays: env.SESSION_TTL_DAYS,
  });
  const users = createUsersService(createUsersRepository(db));
  const webOrigin = env.WEB_ORIGIN;
  const cohorts = createCohortsService({
    repository: createCohortsRepository(db),
    sendLater,
    notify,
    webOrigin,
  });
  const courses = createCoursesService(
    createCatalogRepository(db),
    createLearningRepository(db),
    cohorts,
  );
  const submissions = createSubmissionsService({
    repository: createSubmissionsRepository(db),
    cohorts,
    sendLater,
    notify,
    webOrigin,
  });
  const careerPaths = createCareerPathsService(createCareerPathsRepository(db));
  const events = createEventsService({
    repository: createEventsRepository(db),
    sendLater,
    notify,
    webOrigin,
  });
  const jobs = createJobsService(createJobsRepository(db));
  const books = createBooksService(createBooksRepository(db));
  const community = createCommunityService(createCommunityRepository(db), notify);
  const moderation = createModerationService(createModerationRepository(db), notify);
  const bookmarks = createBookmarksService(createBookmarksRepository(db));
  const assessment = createAssessmentService(createAssessmentRepository(db));
  const mentor = createMentorService({
    repository: createMentorRepository(db),
    assessment,
    courses,
    ask,
    provider: mentorProvider(env),
    limits: { perStudent: env.AIRA_DAILY_MESSAGES, total: env.AIRA_DAILY_TOTAL },
  });

  const stats = createStatsService({
    repository: createStatsRepository(db),
    mentor: {
      available: ask !== undefined,
      perStudent: env.AIRA_DAILY_MESSAGES,
      dailyTotal: env.AIRA_DAILY_TOTAL,
    },
  });

  const app = express();
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(
    pinoHttp({
      logger,
      genReqId: (_req, res) => {
        const id = randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
      },
      // An allowlist: headers carry cookies, and bodies carry passwords.
      serializers: {
        req: (req: { id: unknown; method: string; url: string }) => ({
          id: req.id,
          method: req.method,
          url: req.url,
        }),
        res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
      },
    }),
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Lesson videos. Keep in step with parseVideoUrl in packages/shared.
          frameSrc: ['https://www.youtube-nocookie.com', 'https://player.vimeo.com'],
        },
      },
    }),
  );

  const api = express.Router();
  api.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  api.get('/health', async (_req, res) => {
    await db.$queryRaw`SELECT 1`;
    res.json({ status: 'ok' });
  });
  const cronSecret = env.CRON_SECRET;
  if (cronSecret) {
    const upkeep = createUpkeep(db, logger);
    api.get('/cron', async (req, res) => {
      if (!isSameSecret(req.get('authorization') ?? '', `Bearer ${cronSecret}`)) {
        throw unauthenticated();
      }
      const isDone = await upkeep();
      res.status(isDone ? 200 : 500).json({ status: isDone ? 'ok' : 'failed' });
    });
  }
  api.use(
    requireSameOrigin(env.WEB_ORIGIN),
    // A 50,000-character lesson in Cyrillic takes about 100 KB.
    express.json({ limit: '300kb' }),
    cookieParser(),
    loadSession(auth, cookie),
  );
  api.use('/auth', createAuthRoutes({ auth, cookie, limit, keepAlive }));
  api.use('/career-paths', createCareerPathRoutes(careerPaths));
  api.use('/courses', createCourseRoutes(courses));
  api.use('/lessons', createLessonRoutes(courses), createSubmissionRoutes(submissions));
  api.use('/cohorts', createCohortRoutes(cohorts));
  api.use('/assessment', createAssessmentRoutes(assessment));
  api.use('/mentor', createMentorRoutes(mentor, keepAlive));
  api.use('/events', createEventRoutes(events));
  api.use('/jobs', createJobRoutes(jobs));
  api.use('/reading-room', createReadingRoomRoutes(books));
  api.use('/books', createBookRoutes(books));
  api.use('/community', createCommunityRoutes(community, limit));
  api.use('/me/notifications', createNotificationRoutes(notifications));
  api.use('/me/activity', createActivityRoutes(createActivityRepository(db)));
  api.use('/me/events', createMyEventRoutes(events));
  api.use('/me/applications', createMyApplicationRoutes(jobs));
  api.use('/me/bookmarks', createBookmarkRoutes(bookmarks));
  api.use('/me/reading', createMyReadingRoutes(books));
  api.use('/me/posts', createMyPostRoutes(community));
  api.use('/me/cohorts', createMyCohortRoutes(cohorts));
  api.use('/me/courses', createMyCourseRoutes(courses));
  api.use('/me', createMeRoutes(users));
  api.use('/admin/stats', createStatsRoutes(stats));
  api.use('/admin/users', createAdminUserRoutes(users));
  api.use(
    '/admin/courses',
    createManageCourseRoutes(createManageService(createManageRepository(db))),
  );
  api.use('/admin/cohorts', createManageCohortRoutes(cohorts));
  api.use('/admin/submissions', createManageSubmissionRoutes(submissions));
  api.use('/admin/events', createManageEventRoutes(events));
  api.use('/admin/jobs', createManageJobRoutes(jobs));
  api.use('/admin/books', createManageBookRoutes(books));
  api.use('/admin/book-lists', createManageCollectionRoutes(books));
  api.use('/admin/reports', createModerationRoutes(moderation));
  app.use('/api/v1', api);
  app.use('/api', handleNotFound);

  if (webDist) {
    app.use(
      createSiteRoutes({
        webDist,
        origin: env.WEB_ORIGIN,
        courses,
        careerPaths,
        events,
        jobs,
        books,
      }),
    );
  }

  app.use(handleError);
  return app;
}
