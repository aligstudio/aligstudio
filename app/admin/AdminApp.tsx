'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import defaultSiteJson from '@/content/site.json';
import { Icon } from '@/components/icons';
import { ADMIN_TABS, THEME_PRESETS, type ThemePreset } from '@/lib/admin-schema';
import type { SiteContent, StorageMode } from '@/lib/types';
import { contrastInk, deepMerge, isPlainObject } from '@/lib/utils';
import { FieldRenderer } from './fields';
import { ConsentView } from './ConsentView';
import { InboxView } from './InboxView';
import { EditorSearch, type EditorDestination } from './EditorSearch';

type Toast = { type: 'success' | 'error'; text: string };

const factoryDefaults = defaultSiteJson as unknown as SiteContent;

function getByPath(object: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((accumulator, key) => {
    if (accumulator && typeof accumulator === 'object') {
      return (accumulator as Record<string, unknown>)[key];
    }
    return undefined;
  }, object);
}

function setByPath<T>(object: T, path: string, value: unknown): T {
  const clone = structuredClone(object) as Record<string, unknown>;
  const keys = path.split('.');
  let cursor: Record<string, unknown> = clone;
  keys.slice(0, -1).forEach((key) => {
    const next = cursor[key];
    if (!next || typeof next !== 'object' || Array.isArray(next)) {
      cursor[key] = {};
    }
    cursor = cursor[key] as Record<string, unknown>;
  });
  cursor[keys[keys.length - 1]] = value;
  return clone as T;
}

const INBOX_TAB_ID = 'inbox';
const CONSENT_TAB_ID = 'consent';
const INBOX_META = {
  title: 'Gelen Kutusu',
  description: 'Brief formundan gelen mesajları oku, cevapla ve yönet.'
};

const STORAGE_LABELS: Record<StorageMode, {
  label: string;
  destination: string;
  tone: string;
  success: string;
}> = {
  blob: { label: 'Vercel Blob bağlı', destination: 'Vercel Blob', tone: 'ok', success: 'İçerik Vercel Blob’a kaydedildi.' },
  github: { label: 'GitHub deposu bağlı', destination: 'GitHub deposu', tone: 'ok', success: 'İçerik GitHub deposuna kaydedildi.' },
  local: { label: 'Yerel geliştirme', destination: 'Bu geliştirme ortamı', tone: 'warn', success: 'Değişiklikler yerel ortamda kaydedildi.' },
  locked: { label: 'Depolama bağlı değil', destination: 'Depolama bağlı değil', tone: 'error', success: '' }
};

export function AdminApp({
  initialContent,
  storageMode
}: {
  initialContent: SiteContent;
  storageMode: StorageMode;
}) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [savedContent, setSavedContent] = useState<SiteContent>(initialContent);
  const [tabId, setTabId] = useState(ADMIN_TABS[0].id);
  const [menuOpen, setMenuOpen] = useState(false);
  const [groupIndex, setGroupIndex] = useState(0);
  const [destination, setDestination] = useState<EditorDestination | null>(null);
  const confirmDialog = useRef<HTMLDialogElement>(null);
  const cancelPublish = useRef<HTMLButtonElement>(null);
  const saveInFlight = useRef(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const pageTitle = useRef<HTMLHeadingElement>(null);
  const menuClose = useRef<HTMLButtonElement>(null);
  const leaving = useRef(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [inboxUnread, setInboxUnread] = useState(0);

  const dirty = useMemo(
    () => JSON.stringify(content) !== JSON.stringify(savedContent),
    [content, savedContent]
  );

  const dirtyTabs = useMemo(() => {
    const set = new Set<string>();
    for (const item of ADMIN_TABS) {
      const hasDiff = item.groups.some((group) =>
        group.fields.some(
          (field) =>
            JSON.stringify(getByPath(content, field.key)) !==
            JSON.stringify(getByPath(savedContent, field.key))
        )
      );
      if (hasDiff) set.add(item.id);
    }
    return set;
  }, [content, savedContent]);

  const tab = ADMIN_TABS.find((item) => item.id === tabId) ?? ADMIN_TABS[0];
  const isInbox = tabId === INBOX_TAB_ID;
  const isConsent = tabId === CONSENT_TAB_ID;
  const isEditor = !isInbox && !isConsent;
  const group = tab.groups[groupIndex] ?? tab.groups[0];
  const storage = STORAGE_LABELS[storageMode];
  const isLocal = storageMode === 'local';
  const canSave = dirty && !saving && storageMode !== 'locked';
  const saveLabel = saving ? 'Kaydediliyor…' : isLocal ? 'Yerelde kaydet' : 'Yayınla';

  function selectTab(nextTab: string) {
    setDestination(null);
    setGroupIndex(0);
    setTabId(nextTab);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (menuOpen) requestAnimationFrame(() => pageTitle.current?.focus({ preventScroll: true }));
  }

  function goToField(result: EditorDestination) {
    setTabId(result.tabId);
    setGroupIndex(result.groupIndex);
    setDestination(result);
  }

  useEffect(() => {
    if (!destination) return;
    const field = document.getElementById('editor-field-' + destination.fieldKey);
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: 'center', behavior: 'instant' });
    setDestination(null);
  }, [destination]);

  useEffect(() => {
    if (!menuOpen) return;
    menuClose.current?.focus();
    const desktop = window.matchMedia('(min-width: 901px)');
    const onResize = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        requestAnimationFrame(() => menuToggle.current?.focus());
      }
    };
    desktop.addEventListener('change', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      desktop.removeEventListener('change', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    let stored: string | null = null;
    try { stored = window.localStorage.getItem('alig-admin-tab'); } catch { return; }
    if (
      stored &&
      (stored === INBOX_TAB_ID ||
        stored === CONSENT_TAB_ID ||
        ADMIN_TABS.some((item) => item.id === stored))
    ) {
      setTabId(stored);
    }
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem('alig-admin-tab', tabId); } catch { /* Panel çalışmaya devam eder. */ }
  }, [tabId]);

  // Unread brief badge (best-effort, refreshed on load and inbox actions).
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch('/api/admin/inbox', { cache: 'no-store' });
        const result = (await response.json().catch(() => ({}))) as { ok?: boolean; unread?: number };
        if (!cancelled && response.ok && result.ok && typeof result.unread === 'number') {
          setInboxUnread(result.unread);
        }
      } catch {
        // Rozet kritik değil; sessiz geç.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      if (leaving.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const save = useCallback(async () => {
    if (saveInFlight.current || !dirty || storageMode === 'locked') return;
    saveInFlight.current = true;
    const snapshot = content;
    setSaving(true);
    try {
      const response = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ content: snapshot }),
        signal: AbortSignal.timeout(20000)
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        content?: SiteContent;
        message?: string;
      };

      if (response.status === 401) {
        setToast({
          type: 'error',
          text: 'Oturum sona erdi. Sayfayı yenileyip tekrar giriş yap.'
        });
        return;
      }

      if (!response.ok || !result.ok) {
        throw new Error(result.message || 'İçerik kaydedilemedi.');
      }

      const nextContent = result.content ?? snapshot;
      setContent((current) => current === snapshot ? nextContent : current);
      setSavedContent(nextContent);
      setLastSaved(new Date());
      setToast({ type: 'success', text: STORAGE_LABELS[storageMode].success });
    } catch (error) {
      setToast({
        type: 'error',
        text: error instanceof Error ? error.message : 'İçerik kaydedilemedi.'
      });
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  }, [content, dirty, storageMode]);

  const requestSave = useCallback(() => {
    if (!canSave || saveInFlight.current) return;
    if (isLocal) {
      void save();
    } else if (confirmDialog.current && !confirmDialog.current.open) {
      confirmDialog.current.showModal();
      cancelPublish.current?.focus();
    }
  }, [canSave, isLocal, save]);

  function discardChanges() {
    if (window.confirm('Kaydedilmemiş değişiklikler geri alınsın mı?')) setContent(savedContent);
  }

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        if (!document.querySelector('dialog[open]')) requestSave();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [requestSave]);

  async function logout() {
    if (saveInFlight.current || (dirty && !window.confirm('Kaydetmeden çıkış yapılsın mı?'))) return;
    setLoggingOut(true);
    try {
      const response = await fetch('/api/admin/logout', { method: 'POST' });
      if (!response.ok) throw new Error();
      leaving.current = true;
      window.location.reload();
    } catch {
      setLoggingOut(false);
      setToast({ type: 'error', text: 'Çıkış yapılamadı. Tekrar dene.' });
    }
  }

  function applyThemePreset(preset: ThemePreset) {
    setContent((prev) => ({
      ...prev,
      brand: {
        ...prev.brand,
        ...preset.colors
      }
    }));
    setToast({
      type: 'success',
      text: `"${preset.name}" tema paleti uygulandı. Değişiklikleri kaydettiğinde palet uygulanır.`
    });
  }

  function resetToFactoryDefaults() {
    if (
      !window.confirm(
        'Tüm site renkleri ve metinleri fabrika varsayılanlarına döndürülsün mü? Değişiklikler kaydedilene kadar taslakta kalacak.'
      )
    ) {
      return;
    }
    setContent(structuredClone(factoryDefaults));
    setToast({
      type: 'success',
      text: 'Varsayılan içerik düzenleyiciye yüklendi.'
    });
  }

  function downloadBackup() {
    const blob = new Blob([JSON.stringify(content, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aligstudio-icerik.json';
    link.click();
    URL.revokeObjectURL(url);
    setToast({ type: 'success', text: 'İçerik yedeği indirildi.' });
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      if (!isPlainObject(parsed)) {
        throw new Error('Geçersiz yedek dosyası.');
      }
      const merged = deepMerge(savedContent, parsed);
      setContent(merged);
      setToast({
        type: 'success',
        text: 'Yedek düzenleyiciye yüklendi.'
      });
    } catch {
      setToast({
        type: 'error',
        text: 'Yedek dosyası okunamadı. Geçerli bir JSON dosyası seç.'
      });
    }
  }

  const isPresetActive = (preset: ThemePreset) =>
    content.brand.bg?.toUpperCase() === preset.colors.bg.toUpperCase() &&
    content.brand.accent?.toUpperCase() === preset.colors.accent.toUpperCase() &&
    content.brand.ink?.toUpperCase() === preset.colors.ink.toUpperCase();

  return (
    <div className="admin-shell">
      <aside id="admin-sections" className={`admin-side ${menuOpen ? 'is-open' : ''}`}>
        <div className="admin-side__brand">
          {content.brand.logoImage ? (
            <img className="admin-side__logo" src={content.brand.logoImage} alt={content.brand.name} />
          ) : (
            <span className="admin-side__mark">
              <Icon name="spark" size={17} strokeWidth={1.9} />
            </span>
          )}
          <span className="admin-side__brand-text">
            <strong>{content.brand.logoText}</strong>
            <small>Yönetim paneli</small>
          </span>
          <button
            type="button"
            ref={menuClose}
            className="admin-side__close"
            aria-label="Bölümleri kapat"
            onClick={() => {
              setMenuOpen(false);
              requestAnimationFrame(() => menuToggle.current?.focus());
            }}
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className={`admin-storage admin-storage--${storage.tone}`}>
          <i aria-hidden="true" />
          {storage.label}
        </div>

        <nav className="admin-nav" aria-label="Panel bölümleri">
          <button
            type="button"
            className={`admin-nav__item ${isInbox ? 'is-active' : ''}`}
            aria-current={isInbox ? 'page' : undefined}
            onClick={() => selectTab(INBOX_TAB_ID)}
          >
            <span className="admin-nav__icon">
              <Icon name="mail" size={17} />
            </span>
            <span>Gelen Kutusu</span>
            {inboxUnread > 0 ? (
              <span className="admin-nav__badge">{inboxUnread > 99 ? '99+' : inboxUnread}</span>
            ) : (
              <span className="admin-nav__num">—</span>
            )}
          </button>
          <button
            type="button"
            className={`admin-nav__item ${isConsent ? 'is-active' : ''}`}
            aria-current={isConsent ? 'page' : undefined}
            onClick={() => selectTab(CONSENT_TAB_ID)}
          >
            <span className="admin-nav__icon">
              <Icon name="lock" size={17} />
            </span>
            <span>Çerez Onayları</span>
            <span className="admin-nav__num">—</span>
          </button>
          <span className="admin-nav__divider">İçerik</span>
          {ADMIN_TABS.map((item) => {
            const tabDirty = dirtyTabs.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={item.id === tabId ? 'is-active' : undefined}
                aria-current={item.id === tabId ? 'page' : undefined}
                onClick={() => selectTab(item.id)}
              >
                <span className="admin-nav__icon">
                  <Icon name={item.icon} size={17} />
                </span>
                <span>{item.label}</span>
                {tabDirty ? <i className="admin-nav__dot" role="img" aria-label="Kaydedilmemiş değişiklik" /> : null}
              </button>
            );
          })}
        </nav>

        <div className="admin-side__foot">
          <a href="/" target="_blank" rel="noreferrer" className="admin-side__link">
            <Icon name="monitor" size={16} /> Siteyi görüntüle
            <Icon name="external" size={12} />
          </a>
          <button type="button" className="admin-side__link" onClick={downloadBackup}>
            <Icon name="download" size={16} /> Yedek indir (.json)
          </button>
          <label className="admin-side__link admin-side__upload">
            <Icon name="upload" size={16} /> Yedek yükle (.json)
            <input
              type="file"
              accept="application/json,.json"
              onChange={(event) => void importBackup(event)}
            />
          </label>
          <button type="button" className="admin-side__link" onClick={resetToFactoryDefaults}>
            <Icon name="layers" size={16} /> Varsayılanları yükle
          </button>
          <button
            type="button"
            className="admin-side__link"
            onClick={logout}
            disabled={loggingOut}
          >
            <Icon name="logout" size={16} /> {loggingOut ? 'Çıkılıyor...' : 'Çıkış yap'}
          </button>
          <p className="admin-side__hint">
            <Icon name="lock" size={12} /> Panel adresi gizli tutuluyor.
          </p>
        </div>
      </aside>

      <div
        className={`admin-backdrop ${menuOpen ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={() => {
          setMenuOpen(false);
          requestAnimationFrame(() => menuToggle.current?.focus());
        }}
      />

      <main className="admin-main" inert={menuOpen}>
        <header className="admin-top">
          <button
            type="button"
            className={`admin-menu-btn ${menuOpen ? 'is-open' : ''}`}
            ref={menuToggle}
            aria-controls="admin-sections"
            aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="admin-top__copy">
            <span className="admin-top__kicker">
              {isEditor ? storage.destination : 'Yönetim paneli'}
            </span>
            <h1 ref={pageTitle} tabIndex={-1}>
              {isInbox ? INBOX_META.title : isConsent ? 'Çerez Onayları' : tab.title}
            </h1>
            <p>
              {isInbox
                ? INBOX_META.description
                : isConsent
                  ? 'Zorunlu çerez bildirimi onaylarının kayıtları ve özeti.'
                  : tab.description}
            </p>
          </div>
          <div className="admin-top__actions">
            <EditorSearch onChoose={goToField} />
            {isEditor || dirty ? (
              <div className="admin-editor-actions">
                {dirty ? <span className="admin-editor-status" role="status">Kaydedilmemiş değişiklik</span> : null}
                {dirty ? (
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost"
                    onClick={discardChanges}
                    disabled={saving}
                  >
                    Geri al
                  </button>
                ) : null}
                <button
                  type="button"
                  className="admin-btn admin-btn--primary"
                  onClick={requestSave}
                  disabled={!canSave}
                >
                  {saveLabel}
                </button>
              </div>
            ) : null}
          </div>
        </header>

        <div className="admin-content">
          {storageMode === 'locked' ? (
            <div className="admin-banner admin-banner--error">
              <Icon name="bolt" size={18} />
              <div>
                <strong>İçerik deposu bağlı değil</strong>
                <p>
                  Vercel panelinde <b>Storage → Blob</b> oluşturup projeye bağla.{' '}
                  <code>BLOB_READ_WRITE_TOKEN</code> otomatik eklenir; ardından yeniden deploy
                  et. O zamana kadar değişiklikler kaydedilemez.
                </p>
              </div>
              <a
                href="https://vercel.com/docs/storage/vercel-blob"
                target="_blank"
                rel="noreferrer"
                className="admin-banner__link"
              >
                Rehber <Icon name="external" size={13} />
              </a>
            </div>
          ) : null}

          {storageMode === 'local' ? (
            <div className="admin-banner admin-banner--warn">
              <Icon name="monitor" size={18} />
              <div>
                <strong>Yerel geliştirme modu</strong>
                <p>
                  Kayıtlar bu ortamın <code>.data/content.json</code> dosyasına yazılır.
                </p>
              </div>
            </div>
          ) : null}

          {isEditor && tab.groups.length > 1 ? (
            <nav className="admin-group-nav" aria-label="İçerik grupları">
              {tab.groups.map((item, index) => (
                <button
                  type="button"
                  key={item.title}
                  aria-pressed={index === groupIndex}
                  onClick={() => setGroupIndex(index)}
                >
                  {item.title}
                </button>
              ))}
            </nav>
          ) : null}

          {isEditor && tab.id === 'brand' && group.fields.some((field) => field.key === 'brand.accent') ? (
            <section className="admin-theme-studio">
              <div className="admin-theme-studio__head">
                <div>
                  <h2>Tema paletleri</h2>
                  <p>
                    Bir palet seç ve aşağıdaki önizlemede renkleri kontrol et.
                  </p>
                </div>
              </div>

              <div className="admin-presets">
                {THEME_PRESETS.map((preset) => {
                  const active = isPresetActive(preset);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`admin-preset ${active ? 'is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => applyThemePreset(preset)}
                    >
                      <div className="admin-preset__swatches">
                        <span style={{ background: preset.colors.bg }} title="Arka plan" />
                        <span style={{ background: preset.colors.bgElevated }} title="Yüzey" />
                        <span style={{ background: preset.colors.ink }} title="Ana yazı" />
                        <span style={{ background: preset.colors.accent }} title="Ana vurgu" />
                      </div>
                      <strong>{preset.name}</strong>
                      <small>{preset.subtitle}</small>
                    </button>
                  );
                })}
              </div>

              <div
                className="admin-live-preview"
                style={{
                  background: content.brand.bg,
                  color: content.brand.ink,
                  borderColor: content.brand.accent
                }}
              >
                <div className="admin-live-preview__copy">
                  <span
                    className="admin-live-preview__tag"
                    style={{ color: content.brand.muted }}
                  >
                    Tema önizlemesi · {content.brand.name}
                  </span>
                  <strong>
                    {content.hero.title}{' '}
                    <em style={{ color: content.brand.accent, fontFamily: 'inherit', fontStyle: 'normal', fontWeight: 'inherit' }}>
                      {content.hero.titleAccent}
                    </em>
                  </strong>
                  <p style={{ color: content.brand.muted }}>{content.hero.description}</p>
                </div>
                <div
                  className="admin-live-preview__card"
                  style={{ background: content.brand.bgElevated }}
                >
                  <span
                    className="admin-live-preview__btn"
                    style={{
                      background: content.brand.accent,
                      color: contrastInk(content.brand.accent)
                    }}
                  >
                    {content.hero.primaryCta.label} ↗
                  </span>
                </div>
              </div>
            </section>
          ) : null}

          {isInbox ? (
            <InboxView onUnreadChange={setInboxUnread} />
          ) : isConsent ? (
            <ConsentView />
          ) : (
            <div className="admin-groups">
              <section className="admin-group" key={tabId + groupIndex}>
                <header className="admin-group__head">
                  <h2>{group.title}</h2>
                  {group.description ? <p>{group.description}</p> : null}
                </header>
                <div className="admin-grid">
                  {group.fields.map((field) => (
                    <FieldRenderer
                      key={field.key}
                      anchorId={'editor-field-' + field.key}
                      field={field}
                      value={getByPath(content, field.key)}
                      onChange={(value) =>
                        setContent((previous) => setByPath(previous, field.key, value))
                      }
                    />
                  ))}
                </div>
              </section>
            </div>
          )}

          <footer className="admin-footer">
            <span>
              {dirty
                ? 'Kaydedilmemiş değişiklikler var'
                : lastSaved
                  ? 'Son kayıt ' + lastSaved.toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'})
                  : 'Kaydedilmemiş değişiklik yok'}
            </span>
            <span>
              <kbd>Ctrl</kbd> + <kbd>S</kbd> ile hızlı kaydet
            </span>
          </footer>
        </div>
      </main>

      {dirty ? (
        <div className="admin-savebar" inert={menuOpen}>
          <span>{dirtyTabs.size ? dirtyTabs.size + ' bölümde değişiklik' : 'Kaydedilmemiş değişiklik'}</span>
          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            onClick={discardChanges}
            disabled={saving}
          >
            Geri al
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            onClick={requestSave}
            disabled={!canSave}
          >
            {saveLabel}
          </button>
        </div>
      ) : null}

      <dialog ref={confirmDialog} className="admin-dialog" aria-labelledby="admin-publish-title">
        <header>
          <h2 id="admin-publish-title">Değişiklikleri yayınla</h2>
        </header>
        <p>
          Kayıt hedefi <strong>{storage.destination}</strong>. Bu depoyu kullanan site sürümlerinde
          içerik güncellenebilir.
        </p>
        {dirtyTabs.size ? (
          <p>Düzenlenen bölümler: {ADMIN_TABS.filter((item) => dirtyTabs.has(item.id)).map((item) => item.label).join(', ')}</p>
        ) : null}
        <div className="admin-dialog__actions">
          <button ref={cancelPublish} type="button" className="admin-btn admin-btn--ghost" onClick={() => confirmDialog.current?.close()}>
            Vazgeç
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            disabled={!canSave}
            onClick={() => {
              confirmDialog.current?.close();
              void save();
            }}
          >
            Yayınla
          </button>
        </div>
      </dialog>

      {toast ? (
        <div className={`admin-toast admin-toast--${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
          <Icon name={toast.type === 'success' ? 'check' : 'bolt'} size={16} />
          {toast.text}
          <button type="button" aria-label="Kapat" onClick={() => setToast(null)}>
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
