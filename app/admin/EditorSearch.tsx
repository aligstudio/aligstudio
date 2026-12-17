'use client';

import { useRef, useState } from 'react';
import { Icon } from '@/components/icons';
import { ADMIN_TABS, type AdminField } from '@/lib/admin-schema';

export type EditorDestination = {
  tabId: string;
  groupIndex: number;
  fieldKey: string;
};

function normalize(value: string) {
  return value.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');
}

function fieldTerms(field: AdminField): string {
  return [field.label, field.hint, field.key, ...(field.fields ?? []).map(fieldTerms)].join(' ');
}

const entries = ADMIN_TABS.flatMap((tab) =>
  tab.groups.flatMap((group, groupIndex) =>
    group.fields.map((field) => ({
      tabId: tab.id,
      groupIndex,
      fieldKey: field.key,
      label: field.label,
      location: tab.label + ' / ' + group.title,
      terms: normalize(fieldTerms(field) + ' ' + tab.label + ' ' + group.title)
    }))
  )
);

export function EditorSearch({ onChoose }: { onChoose: (result: EditorDestination) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const search = normalize(query.trim());
  const words = search.split(/\s+/);
  const results = search.length >= 2
    ? entries.filter((entry) => words.every((word) => entry.terms.includes(word)))
    : [];
  const visible = results.slice(0, 20);

  return (
    <>
      <button
        type="button"
        className="admin-btn admin-btn--ghost"
        onClick={() => {
          setQuery('');
          dialog.current?.showModal();
          input.current?.focus();
        }}
        aria-haspopup="dialog"
      >
        Alan ara
      </button>
      <dialog className="admin-dialog admin-search" ref={dialog} aria-labelledby="admin-search-title">
        <header>
          <h2 id="admin-search-title">İçerikte alan ara</h2>
          <button type="button" aria-label="Aramayı kapat" onClick={() => dialog.current?.close()}>
            <Icon name="close" size={18} />
          </button>
        </header>
        <input
          ref={input}
          type="search"
          aria-label="Alan veya bölüm adı"
          placeholder="Hizmet detayı, kapak görseli, WhatsApp"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || !visible[0]) return;
            event.preventDefault();
            dialog.current?.close();
            onChoose(visible[0]);
          }}
        />
        <p role="status">
          {search.length < 2
            ? 'Aramak için en az iki karakter yaz.'
            : results.length === 0
              ? 'Eşleşen alan bulunamadı.'
              : results.length > visible.length
                ? results.length + ' sonuçtan ilk ' + visible.length + ' tanesi'
                : results.length + ' sonuç'}
        </p>
        {visible.length ? (
          <ul className="admin-search__results" role="list">
            {visible.map((entry) => (
              <li key={entry.tabId + ':' + entry.groupIndex + ':' + entry.fieldKey}>
                <button
                  type="button"
                  onClick={() => {
                    dialog.current?.close();
                    onChoose(entry);
                  }}
                >
                  <strong>{entry.label}</strong>
                  <small>{entry.location}</small>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </dialog>
    </>
  );
}
