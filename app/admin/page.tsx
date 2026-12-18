import { cookies } from 'next/headers';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { getContentSnapshot, getStorageMode } from '@/lib/content';
import { AdminApp } from './AdminApp';
import { AdminLogin } from './AdminLogin';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const store = await cookies();
  const authed = verifySessionToken(store.get(SESSION_COOKIE)?.value);
  const { content, storageReadFailed } = await getContentSnapshot();

  if (!authed) {
    return <AdminLogin brand={content.brand} />;
  }

  if (storageReadFailed) {
    return (
      <main className="login__form-wrap">
        <div className="login__form" role="alert">
          <h1>İçerik deposuna ulaşılamadı</h1>
          <p className="login__lead">Kayıtlı içerik okunana kadar düzenleme beklemede.</p>
          <a href="" className="admin-btn admin-btn--primary">Yeniden dene</a>
        </div>
      </main>
    );
  }

  return <AdminApp initialContent={content} storageMode={getStorageMode()} />;
}
