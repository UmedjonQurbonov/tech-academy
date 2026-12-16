import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { text } from '../../i18n/index.ts';
import { useCareerPaths } from '../courses/queries.ts';
import { PathList } from './path-list.tsx';
import { publicPage } from '../../i18n/pages.ts';

export function PathsPage() {
  return (
    <div className="container-page py-12">
      <PageMeta {...publicPage('/paths')} />
      <PageHeader eyebrow={text.home.paths.eyebrow} title={text.paths.title}>
        {text.paths.lead}
      </PageHeader>
      <QueryView query={useCareerPaths()} lines={10}>
        {(paths) => <PathList paths={paths} headingLevel="h2" />}
      </QueryView>
    </div>
  );
}
