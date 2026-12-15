import { PUBLIC_PAGES } from '@wta/shared';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { text } from '../../i18n/index.ts';
import { useCareerPaths } from '../courses/queries.ts';
import { PathList } from './path-list.tsx';

export function PathsPage() {
  return (
    <div className="container-page py-12">
      <PageMeta {...PUBLIC_PAGES['/paths']} />
      <PageHeader eyebrow={text.home.paths.eyebrow} title="Career paths">
        Digital work has room for very different people. Read what each path is like day to day and
        notice what makes you curious.
      </PageHeader>
      <QueryView query={useCareerPaths()} lines={10}>
        {(paths) => <PathList paths={paths} headingLevel="h2" />}
      </QueryView>
    </div>
  );
}
