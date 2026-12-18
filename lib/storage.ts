import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { SiteContent, StorageMode } from './types';

/**
 * Content is stored as a versioned JSON document.
 * - On Vercel it lives in Vercel Blob (BLOB_READ_WRITE_TOKEN).
 * - Locally it lives in .data/content.json so you can edit without any cloud setup.
 */
const CONTENT_PREFIX = 'aligstudio/data/content-';
const UPLOAD_PREFIX = 'aligstudio/uploads/';
const LOCAL_CONTENT_FILE = path.join(process.cwd(), '.data', 'content.json');
const INBOX_BLOB_PATH = 'aligstudio/data/inbox.json';
const LOCAL_INBOX_FILE = path.join(process.cwd(), '.data', 'inbox.json');

function getBlobToken(): string | undefined {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return process.env.BLOB_READ_WRITE_TOKEN;
  }
  for (const [key, val] of Object.entries(process.env)) {
    if (key.endsWith('_READ_WRITE_TOKEN') && val && val.startsWith('vercel_blob_rw_')) {
      return val;
    }
  }
  return undefined;
}

const GH_CONTENT_PATH = '_data/content.json';
const GH_INBOX_PATH = '_data/inbox.json';
const GH_CONSENT_PATH = '_data/consent.json';
const GH_UPLOAD_PREFIX = 'public/uploads/';

function ghRepo(): { owner: string; repo: string } | null {
  const explicit = process.env.GITHUB_STORAGE_REPO;
  if (explicit) {
    const [owner, repo] = explicit.split('/');
    if (owner && repo) return { owner, repo };
  }
  const owner = process.env.VERCEL_GIT_REPO_OWNER;
  const repo = process.env.VERCEL_GIT_REPO_SLUG;
  if (!owner || !repo) return null;
  return { owner, repo };
}

function ghHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${process.env.GITHUB_STORAGE_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
}

function ghRawUrl(path: string): string {
  const repo = ghRepo();
  if (!repo) throw new Error('GitHub deposu bulunamadı (VERCEL_GIT_REPO_*).');
  return `https://raw.githubusercontent.com/${repo.owner}/${repo.repo}/main/${path}`;
}

async function ghReadJson(path: string, signal?: AbortSignal): Promise<unknown | null> {
  // raw.githubusercontent CDN ~5dk cache'li; query param ile her okuma guncel origin'den gelir
  const response = await fetch(`${ghRawUrl(path)}?t=${Date.now()}`, { cache: 'no-store', signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub okuma hatası (${response.status})`);
  return (await response.json()) as unknown;
}

async function ghPutFile(path: string, base64: string, message: string): Promise<void> {
  const repo = ghRepo();
  if (!repo) throw new Error('GitHub deposu bulunamadı.');
  const api = `https://api.github.com/repos/${repo.owner}/${repo.repo}/contents/${path}`;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    let sha: string | undefined;
    // API edge cache'i atla: her denemede taze sha al (aksi halde 2. yazış 409/422 ile kalır)
    const meta = await fetch(`${api}?t=${Date.now()}`, { headers: ghHeaders(), cache: 'no-store' });
    if (meta.ok) {
      const data = (await meta.json()) as { sha?: string };
      sha = data.sha;
    }
    const response = await fetch(api, {
      method: 'PUT',
      headers: { ...ghHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, content: base64, ...(sha ? { sha } : {}) })
    });
    if (response.ok) return;
    const detail = await response.text().catch(() => '');
    // sha çakışması (dosya bu sırada başkası tarafından güncellendiyse) → yeni sha ile 1 kez daha dene
    if ((response.status === 409 || response.status === 422) && attempt === 0) continue;
    throw new Error(
      `GitHub yazma hatası (${response.status}) — hedef: ${repo.owner}/${repo.repo} @ ${path}. ` +
        `Token fine-grained olmalı, 'Repository access'e bu repo ekli olmalı ve 'Contents: Read and write' izni verilmeli; token sahibi bu repo'da yazma yetkisine sahip olmalı. ${detail.slice(0, 160)}`
    );
  }
}

async function ghWriteJson(path: string, data: unknown): Promise<void> {
  await ghPutFile(path, Buffer.from(JSON.stringify(data, null, 2)).toString('base64'), `panel: update ${path}`);
}

export function getStorageMode(): StorageMode {
  if (getBlobToken()) return 'blob';
  if (process.env.GITHUB_STORAGE_TOKEN && ghRepo()) return 'github';
  if (process.env.VERCEL) return 'locked';
  return 'local';
}

async function blobSdk() {
  return import('@vercel/blob');
}

function newestFirst<T extends { uploadedAt: Date | string }>(blobs: T[]): T[] {
  return [...blobs].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  );
}

export async function readStoredContent(signal: AbortSignal): Promise<unknown | null> {
  const mode = getStorageMode();
  if (mode === 'github') return ghReadJson(GH_CONTENT_PATH, signal);
  if (mode === 'blob') {
    const token = getBlobToken();
    const { list } = await blobSdk();
    const { blobs } = await list({ prefix: CONTENT_PREFIX, limit: 100, token, abortSignal: signal });
    if (!blobs.length) return null;
    const latest = newestFirst(blobs)[0];
    const response = await fetch(latest.url, { cache: 'no-store', signal });
    if (!response.ok) throw new Error(`Blob okunamadı (${response.status})`);
    return (await response.json()) as unknown;
  }

  if (mode === 'local') {
    try {
      const raw = await fs.readFile(LOCAL_CONTENT_FILE, { encoding: 'utf8', signal });
      return JSON.parse(raw) as unknown;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }
  }

  return null;
}

export async function writeStoredContent(content: SiteContent): Promise<void> {
  const mode = getStorageMode();
  const body = JSON.stringify(content, null, 2);

  if (mode === 'github') {
    await ghWriteJson(GH_CONTENT_PATH, content);
    return;
  }

  if (mode === 'locked') {
    throw new Error(
      'İçerik deposu bağlı değil. Vercel projesine bir Blob store ekleyip BLOB_READ_WRITE_TOKEN ortam değişkenini tanımlayın.'
    );
  }

  if (mode === 'blob') {
    const token = getBlobToken();
    const { put, list, del } = await blobSdk();
    await put(`${CONTENT_PREFIX}${Date.now()}.json`, body, {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      token
    });

    // Keep the last three snapshots; delete the rest so the store stays tidy.
    try {
      const { blobs } = await list({ prefix: CONTENT_PREFIX, limit: 100, token });
      const stale = newestFirst(blobs).slice(3);
      if (stale.length) await del(stale.map((blob) => blob.url), { token });
    } catch {
      // Cleanup is best-effort.
    }
    return;
  }

  await fs.mkdir(path.dirname(LOCAL_CONTENT_FILE), { recursive: true });
  await fs.writeFile(LOCAL_CONTENT_FILE, body, 'utf8');
}

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif'
};

export async function saveUpload(file: File, verifiedMime?: string): Promise<string> {
  const mode = getStorageMode();
  const mime = verifiedMime || file.type;
  const ext = MIME_EXTENSIONS[mime] || '.jpg';
  const baseName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(-60);
  const filename = `${Date.now()}-${baseName || 'gorsel'}${ext}`;

  if (mode === 'blob') {
    const token = getBlobToken();
    const { put } = await blobSdk();
    const blob = await put(`${UPLOAD_PREFIX}${filename}`, file, {
      access: 'public',
      addRandomSuffix: true,
      contentType: mime,
      token
    });
    return blob.url;
  }

  if (mode === 'github') {
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.length > 1024 * 1024) {
      throw new Error('Görsel en fazla 1 MB olabilir (GitHub deposu modu).');
    }
    const ghPath = `${GH_UPLOAD_PREFIX}${filename}`;
    await ghPutFile(ghPath, bytes.toString('base64'), `panel: upload ${filename}`);
    return ghRawUrl(ghPath);
  }

  if (mode === 'local') {
    const dir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(dir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(dir, filename), bytes);
    return `/uploads/${filename}`;
  }

  throw new Error(
    'Görsel deposu bağlı değil. Vercel Blob store ekleyip BLOB_READ_WRITE_TOKEN tanımlayın.'
  );
}

/**
 * Brief inbox (contact form submissions) is stored as a single JSON document
 * next to the content: Vercel Blob in production, .data/inbox.json locally.
 */
export async function readStoredInbox(): Promise<unknown | null> {
  if (getStorageMode() === 'github') return ghReadJson(GH_INBOX_PATH);
  if (getStorageMode() === 'blob') {
    const token = getBlobToken();
    const { list } = await blobSdk();
    const { blobs } = await list({ prefix: INBOX_BLOB_PATH, limit: 10, token });
    if (!blobs.length) return null;
    const latest = newestFirst(blobs)[0];
    const response = await fetch(latest.url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Gelen kutusu okunamadı (${response.status})`);
    return (await response.json()) as unknown;
  }

  if (getStorageMode() === 'local') {
    try {
      const raw = await fs.readFile(LOCAL_INBOX_FILE, 'utf8');
      return JSON.parse(raw) as unknown;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }
  }

  return null;
}

export async function writeStoredInbox(data: unknown): Promise<void> {
  const mode = getStorageMode();
  const body = JSON.stringify(data, null, 2);

  if (mode === 'github') {
    await ghWriteJson(GH_INBOX_PATH, data);
    return;
  }

  if (mode === 'locked') {
    throw new Error(
      'İçerik deposu bağlı değil. Vercel projesine bir Blob store ekleyip BLOB_READ_WRITE_TOKEN ortam değişkenini tanımlayın.'
    );
  }

  if (mode === 'blob') {
    const token = getBlobToken();
    const { put } = await blobSdk();
    await put(INBOX_BLOB_PATH, body, {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      token
    });
    return;
  }

  await fs.mkdir(path.dirname(LOCAL_INBOX_FILE), { recursive: true });
  await fs.writeFile(LOCAL_INBOX_FILE, body, 'utf8');
}


/**
 * Cookie consent log is stored as a single JSON document next to the inbox:
 * Vercel Blob in production, .data/consent.json locally. Records contain no
 * personal data (timestamp, page path, coarse client info) so — unlike the
 * inbox — the document is kept in plain JSON.
 */
const CONSENT_BLOB_PATH = 'aligstudio/data/consent.json';
const LOCAL_CONSENT_FILE = path.join(process.cwd(), '.data', 'consent.json');

export async function readStoredConsent(): Promise<unknown | null> {
  if (getStorageMode() === 'github') return ghReadJson(GH_CONSENT_PATH);
  if (getStorageMode() === 'blob') {
    const token = getBlobToken();
    const { list } = await blobSdk();
    const { blobs } = await list({ prefix: CONSENT_BLOB_PATH, limit: 10, token });
    if (!blobs.length) return null;
    const latest = newestFirst(blobs)[0];
    const response = await fetch(latest.url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Çerez kayıtları okunamadı (${response.status})`);
    return (await response.json()) as unknown;
  }

  if (getStorageMode() === 'local') {
    try {
      const raw = await fs.readFile(LOCAL_CONSENT_FILE, 'utf8');
      return JSON.parse(raw) as unknown;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }
  }

  return null;
}

export async function writeStoredConsent(data: unknown): Promise<void> {
  const mode = getStorageMode();
  const body = JSON.stringify(data, null, 2);

  if (mode === 'github') {
    await ghWriteJson(GH_CONSENT_PATH, data);
    return;
  }

  if (mode === 'locked') {
    throw new Error(
      'İçerik deposu bağlı değil. Vercel projesine bir Blob store ekleyip BLOB_READ_WRITE_TOKEN ortam değişkenini tanımlayın.'
    );
  }

  if (mode === 'blob') {
    const token = getBlobToken();
    const { put } = await blobSdk();
    await put(CONSENT_BLOB_PATH, body, {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      token
    });
    return;
  }

  await fs.mkdir(path.dirname(LOCAL_CONSENT_FILE), { recursive: true });
  await fs.writeFile(LOCAL_CONSENT_FILE, body, 'utf8');
}
