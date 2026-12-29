import type { Metadata, Viewport } from 'next';
import './admin.css';

export const metadata: Metadata = {
  title: 'Studio Panel',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    noarchive: true,
    nosnippet: true
  }
};

export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#070910' };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-root">{children}</div>;
}
