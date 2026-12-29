'use client';

import { useSearchParams } from 'next/navigation';
import type { SiteContent } from '@/lib/types';
import { ContactForm } from './ContactForm';

type Choice = { id: string; label: string };

export function BriefForm({ contact, services, projects }: {
  contact: SiteContent['contact'];
  services: Choice[];
  projects: Choice[];
}) {
  const search = useSearchParams();
  const service = services.find(({ id }) => id === search.get('hizmet'));
  const project = projects.find(({ id }) => id === search.get('ornek'));
  const topic = service?.label || (project ? `${project.label} benzeri proje` : '');
  return <ContactForm key={topic} contact={contact} initialTopic={topic} />;
}
