import type { Metadata } from 'next';
import { ProjectCallout } from '@/components/ProjectCallout';
import { WorksExplorer } from '@/components/WorksExplorer';
import { getContent } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return pageMetadata(content, { title: 'Çalışmalar', description: content.works.description, path: '/calismalar' });
}

export default async function WorksPage() {
  const { works, contact } = await getContent();

  return (
    <main id="main" tabIndex={-1}>
      <div className="container page-intro">
        <p className="eyebrow">Portfolyo</p>
        <h1>Çalışmalar<span className="blue">.</span></h1>
        <p>{works.description}</p>
      </div>
      <section className="container section section--catalog" aria-label="Projeler">
        <WorksExplorer items={works.items} filterAllLabel={works.filterAllLabel} />
      </section>
      <ProjectCallout contact={contact} callout={works} />
    </main>
  );
}
