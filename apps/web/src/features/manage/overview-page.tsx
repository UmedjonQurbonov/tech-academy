import { useQuery } from '@tanstack/react-query';
import type { AcademyStats, WaitingApplication } from '@wta/shared';
import { STATS_DAYS, STATS_MONTHS } from '@wta/shared';
import type { ReactNode } from 'react';
import { ColumnChart } from '../../components/shared/column-chart.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { ActionLink } from '../../components/ui/action-link.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { ProgressBar } from '../../components/ui/progress-bar.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { api } from '../../lib/api.ts';
import { formatCount, formatDate, formatMonth, formatShortDay, plural } from '../../lib/format.ts';
import { formatStart } from '../events/event-time.tsx';
import { STATS_KEY, useManagedItemChange } from './queries.ts';

const RECENTLY = `in ${STATS_DAYS} days`;

function Tiles({ stats }: { stats: AcademyStats }) {
  const { users, students, applications, assessments, readers, courses, events } = stats;
  const share = assessments.started
    ? `${Math.round((assessments.completed / assessments.started) * 100)}% of those started`
    : 'None started yet';
  const tiles: [string, number, string][] = [
    ['Total Users', users.total, `+${formatCount(users.recent)} ${RECENTLY}`],
    [
      'Active Students',
      students.active,
      `${RECENTLY} • ${plural(students.liveCohorts, 'live cohort')}`,
    ],
    ['Applications', applications.pending, 'Pending review'],
    ['Assessments Done', assessments.completed, share],
    ['Book Club Readers', readers, 'The Reading Room'],
    ['Published Courses', courses.published, plural(courses.enrollments, 'enrollment')],
    [
      'Upcoming Events',
      events.upcoming,
      events.next ? `Next: ${events.next.title}, ${formatStart(events.next)}` : 'Nothing planned',
    ],
  ];
  return (
    <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map(([label, value, note]) => (
        <div
          key={label}
          className="rounded-card border border-line bg-white p-5 last:sm:col-span-2"
        >
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1 text-h3 font-semibold">{formatCount(value)}</dd>
          <dd className="mono mt-1 text-primary">{note}</dd>
        </div>
      ))}
    </dl>
  );
}

function Panel({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const id = `panel-${title.replaceAll(/\W+/g, '-').toLowerCase()}`;
  return (
    <Card aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="text-h4">
        {title}
      </h2>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      <div className="mt-6">{children}</div>
    </Card>
  );
}

function Waiting({ application }: { application: WaitingApplication }) {
  const { id, cohortId, name, courseTitle, startsOn, createdAt } = application;
  const change = useManagedItemChange('cohorts', cohortId);
  return (
    <li className="py-4 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">
            {name} — {courseTitle}
          </p>
          <p className="mt-1 text-sm text-muted">
            Starts {formatShortDay(startsOn)} • Applied {formatDate(createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <TextLink to={`/admin/cohorts/${cohortId}`}>
            Read<span className="sr-only"> the application of {name}</span>
          </TextLink>
          <Button
            size="small"
            pending={change.isPending}
            aria-label={`Approve ${name}`}
            onClick={() =>
              change.mutate({
                method: 'POST',
                path: `/applications/${id}/decision`,
                body: { status: 'APPROVED' },
              })
            }
          >
            Approve
          </Button>
        </div>
      </div>
      {change.error && (
        <div className="mt-3">
          <Alert tone="error">{change.error.message}</Alert>
        </div>
      )}
    </li>
  );
}

function Facts({ rows }: { rows: [string, string | number][] }) {
  return (
    <dl className="divide-y divide-line text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-6 py-2.5">
          <dt className="text-muted">{label}</dt>
          <dd className="text-right font-semibold">
            {typeof value === 'number' ? formatCount(value) : value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Overview({ stats }: { stats: AcademyStats }) {
  const { applications, months, cohorts, mentor, questionBank, readingRoom, demo } = stats;
  const isQuiet = months.every(({ enrollments, assessments }) => enrollments + assessments === 0);
  return (
    <div className="space-y-6">
      <Tiles stats={stats} />
      <div className="grid items-start gap-6 xl:grid-cols-[531fr_373fr]">
        <Panel
          title="Monthly Enrollment & Assessments"
          note={`The last ${STATS_MONTHS} months, this one included.`}
        >
          {isQuiet ? (
            <p className="text-muted">Nobody has enrolled or finished the assessment yet.</p>
          ) : (
            <ColumnChart
              title="Enrollments and assessments by month"
              axis="Month"
              series={['Enrollments', 'Assessments']}
              groups={months.map(({ month, enrollments, assessments }) => ({
                label: formatMonth(month),
                values: [enrollments, assessments],
              }))}
            />
          )}
        </Panel>
        <Panel title="Cohort Seat Utilization" note="Cohorts with limited seats that are not over.">
          {cohorts.length === 0 ? (
            <p className="text-muted">There are none now.</p>
          ) : (
            <ul className="space-y-5">
              {cohorts.map(({ id, courseTitle, startsOn, approved, capacity }) => (
                <li key={id}>
                  <p className="mb-2 flex flex-wrap justify-between gap-x-4 text-sm">
                    <TextLink to={`/admin/cohorts/${id}`}>{courseTitle}</TextLink>
                    <span className="text-muted">{formatShortDay(startsOn)}</span>
                  </p>
                  <ProgressBar
                    done={approved}
                    total={capacity}
                    label={`Seats taken: ${courseTitle}, ${formatShortDay(startsOn)}`}
                    text={`${approved} of ${plural(capacity, 'seat')}, ${Math.round((approved / capacity) * 100)}%`}
                  />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel
          title="Cohort Applications"
          note={`${formatCount(applications.pending)} pending. Those who have waited longest come first.`}
        >
          {applications.waiting.length === 0 ? (
            <p className="text-muted">Every application has an answer.</p>
          ) : (
            <ul className="divide-y divide-line">
              {applications.waiting.map((application) => (
                <Waiting key={application.id} application={application} />
              ))}
            </ul>
          )}
          <p className="mt-5">
            <ActionLink to="/admin/cohorts">All cohorts</ActionLink>
          </p>
        </Panel>
        <Panel
          title="Aira AI Mentor"
          note="Conversations are private. Only the number of questions is counted."
        >
          <p className="mb-3">
            {mentor.available ? (
              <Badge tone="success">Connected</Badge>
            ) : (
              <Badge tone="danger">No API key</Badge>
            )}
          </p>
          <Facts
            rows={[
              [
                'Questions today',
                `${formatCount(mentor.questionsToday)} of ${formatCount(mentor.dailyTotal)}`,
              ],
              ['Daily limit for one person', mentor.perStudent],
              [`Questions ${RECENTLY}`, mentor.questions],
              [`People who asked ${RECENTLY}`, mentor.students],
              [`Tokens read ${RECENTLY}`, mentor.inputTokens],
              [`Tokens written ${RECENTLY}`, mentor.outputTokens],
            ]}
          />
          <p className="mt-4 text-sm text-muted">
            The key and the limits are set in the configuration of the server.
          </p>
        </Panel>
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Assessment Bank">
          <Facts
            rows={[
              ['Questions', questionBank.questions],
              ['Career paths', questionBank.careerPaths],
            ]}
          />
        </Panel>
        <Panel title="The Reading Room">
          <Facts
            rows={[
              ['Book of the Month', readingRoom.bookTitle ?? 'Not chosen'],
              ['Notes on books', readingRoom.notes],
              ['Open reports', readingRoom.openReports],
            ]}
          />
        </Panel>
        <Panel title="Demo Content" note="Samples to remove before the academy opens.">
          <Facts
            rows={[
              ['Courses', demo.courses],
              ['Events', demo.events],
              ['Jobs', demo.jobs],
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}

export function OverviewPage() {
  const stats = useQuery({
    queryKey: STATS_KEY,
    queryFn: () => api<AcademyStats>('/admin/stats'),
    staleTime: 0,
  });
  return (
    <>
      <PageMeta title="Operations Overview" />
      <PageHeader title="Operations Overview">
        Counted in the database when you open this page.
      </PageHeader>
      <QueryView query={stats} lines={10}>
        {(data) => <Overview stats={data} />}
      </QueryView>
    </>
  );
}
