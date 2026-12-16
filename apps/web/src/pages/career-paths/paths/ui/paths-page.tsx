import { PathList, useCareerPaths } from '@/entities/career-path';
import { publicPage, text } from '@/shared/i18n';
import { PageHeader, PageMeta, QueryView } from '@/shared/ui';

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
