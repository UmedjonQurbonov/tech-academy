import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { text } from '../../i18n/index.ts';
import { useFilters } from '../../lib/use-filters.ts';
import { MarkAllRead, NotificationList } from './notification-list.tsx';
import { useNotifications } from './queries.ts';

const t = text.dashboard.notifications;

export function NotificationsPage() {
  const filters = useFilters();
  const page = Math.max(1, Math.trunc(Number(filters.params.get('page'))) || 1);
  return (
    <div className="container-page py-12">
      <PageMeta title={t.title} />
      <PageHeader title={t.title}>{t.lead}</PageHeader>
      <div className="max-w-2xl">
        <QueryView query={useNotifications(page)} lines={6}>
          {(data) =>
            data.total === 0 ? (
              <EmptyState title={t.none}>
                <p>{t.noneBody}</p>
              </EmptyState>
            ) : (
              <>
                <div className="mb-5">
                  <MarkAllRead unread={data.unread} />
                </div>
                <NotificationList items={data.items} />
                <Pagination
                  data={data}
                  noun={text.common.units.notification}
                  onPage={(next) => filters.set('page', String(next))}
                />
              </>
            )
          }
        </QueryView>
      </div>
    </div>
  );
}
