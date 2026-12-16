import type { Report } from '@wta/shared';
import { REPORT_STATUSES } from '@wta/shared';
import { useState } from 'react';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextAreaField } from '../../components/ui/field.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { formatDate, plural } from '../../lib/format.ts';
import { useFilters } from '../../lib/use-filters.ts';
import { useReportChange, useReports } from './queries.ts';

const labels = { OPEN: 'Waiting', HIDDEN: 'Content hidden', DISMISSED: 'Content kept' };
const quote = 'mt-4 whitespace-pre-line wrap-anywhere rounded-control p-4';

function Decision({ report }: { report: Report }) {
  const change = useReportChange(report.id);
  const [note, setNote] = useState('');
  const [chosen, setChosen] = useState<'HIDDEN' | 'DISMISSED'>();
  const decide = (decision: 'HIDDEN' | 'DISMISSED') => {
    setChosen(decision);
    change.mutate({ decision, note });
  };
  return (
    <div className="mt-6 space-y-4 border-t border-line pt-5">
      <TextAreaField
        label="Note for other moderators"
        hint="Optional."
        rows={2}
        maxLength={500}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {change.isError && <Alert tone="error">{change.error.message}</Alert>}
      <div className="flex flex-wrap gap-3">
        {report.postId && (
          <Button
            variant="danger"
            disabled={change.isPending}
            pending={change.isPending && chosen === 'HIDDEN'}
            onClick={() => decide('HIDDEN')}
          >
            Hide from everyone
          </Button>
        )}
        <Button
          variant="secondary"
          disabled={change.isPending}
          pending={change.isPending && chosen === 'DISMISSED'}
          onClick={() => decide('DISMISSED')}
        >
          {report.postId ? 'Keep it' : 'Close report'}
        </Button>
      </div>
    </div>
  );
}

function Restore({ report }: { report: Report }) {
  const change = useReportChange(report.id);
  return (
    <div className="mt-5 space-y-4">
      {change.isError && <Alert tone="error">{change.error.message}</Alert>}
      <Button
        variant="secondary"
        pending={change.isPending}
        onClick={() => change.mutate('restore')}
      >
        Show it again
      </Button>
    </div>
  );
}

function ReportCard({ report }: { report: Report }) {
  const isOpen = report.status === 'OPEN';
  return (
    <li className="rounded-card border border-line bg-white p-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Badge tone="danger">{text.community.report.reasons[report.reason]}</Badge>
        {isOpen && report.openCount > 1 && <Badge>{plural(report.openCount, 'report')}</Badge>}
        <span className="text-sm text-muted">
          {report.kind === 'comments' ? 'Comment' : 'Post'} by{' '}
          <strong className="wrap-anywhere text-ink">{report.author.name}</strong>, reported{' '}
          {report.reporterName && `by ${report.reporterName} `}on {formatDate(report.createdAt)}
        </span>
      </div>
      <p className={`${quote} bg-cream`}>{report.text}</p>
      {report.currentText !== null && (
        <>
          <p className="mt-4 text-sm font-semibold">The author has changed it since. Now:</p>
          <p className={`${quote} bg-lilac/45`}>{report.currentText}</p>
        </>
      )}
      {!report.postId && (
        <p className="mt-4 text-sm text-muted">The author has deleted it. This is the copy.</p>
      )}
      {report.details && (
        <p className="mt-4 text-sm wrap-anywhere whitespace-pre-line">
          <strong>What the reporter says:</strong> {report.details}
        </p>
      )}
      {report.postId && !report.isHidden && (
        <p className="mt-4 text-sm">
          <TextLink to={`/community/posts/${report.postId}`}>Open it on the site</TextLink>
        </p>
      )}
      {isOpen ? (
        <Decision report={report} />
      ) : (
        <div className="mt-5 border-t border-line pt-4 text-sm">
          <p className="text-muted">
            {labels[report.status]}
            {report.decidedBy && ` by ${report.decidedBy}`}
            {report.decidedAt && ` on ${formatDate(report.decidedAt)}`}
          </p>
          {report.note && <p className="mt-2 wrap-anywhere whitespace-pre-line">{report.note}</p>}
          {report.isHidden && report.status === 'HIDDEN' && <Restore report={report} />}
        </div>
      )}
    </li>
  );
}

export function ReportsPage() {
  const filters = useFilters();
  const reports = useReports(filters.params.toString());
  return (
    <div className="max-w-4xl">
      <PageMeta title="Reports" />
      <PageHeader title="Reports">
        What members ask you to look at. One decision closes every report about the same text.
      </PageHeader>
      <div className="mb-8 w-56">
        <SelectField
          label="Show"
          options={REPORT_STATUSES.map((value) => ({ value, label: labels[value] }))}
          {...filters.select('status', 'OPEN')}
        />
      </div>
      <QueryView query={reports} lines={8}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <ul className="space-y-6">
                {data.items.map((report) => (
                  <ReportCard key={report.id} report={report} />
                ))}
              </ul>
              <Pagination
                data={data}
                noun="report"
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title="Nothing here">
              <p>When a member reports a post or a comment, it appears on this page.</p>
            </EmptyState>
          )
        }
      </QueryView>
    </div>
  );
}
