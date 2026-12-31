'use client';

import { SiteLink } from './SiteLink';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { SiteContent } from '@/lib/types';
import { Icon } from './icons';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function ContactForm({ contact, initialTopic = '' }: {
  contact: SiteContent['contact'];
  initialTopic?: string;
}) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [warn, setWarn] = useState('');
  const sending = useRef(false);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const startingOver = useRef(false);

  useEffect(() => {
    if (status === 'sent') successHeading.current?.focus();
    if (status === 'idle' && startingOver.current) {
      startingOver.current = false;
      nameInput.current?.focus();
    }
  }, [status]);

  const configuredTopics =
    Array.isArray(contact.topics) && contact.topics.length > 0
      ? contact.topics
      : [
          'Sosyal medya yönetimi',
          'Reklam & prodüksiyon',
          'Yazılım / web projesi',
          'YouTube içerik üretimi',
          'Diğer'
        ];

  const topics = initialTopic && !configuredTopics.includes(initialTopic)
    ? [initialTopic, ...configuredTopics]
    : configuredTopics;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || ''),
      email: String(data.get('email') || ''),
      company: String(data.get('company') || ''),
      topic: String(data.get('topic') || ''),
      message: String(data.get('message') || ''),
      website: String(data.get('website') || '')
    };

    setStatus('sending');
    setError('');
    setWarn('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        message?: string;
        stored?: boolean;
      };

      if (response.ok && result.ok) {
        setStatus('sent');
        setWarn(
          result.stored === false
            ? 'Mesajın e-posta ile ulaştı. Panel kaydı şu anda tamamlanamadı.'
            : ''
        );
        form.reset();
        return;
      }

      setStatus('error');
      setError(result.message || contact.errorGeneric || 'Mesaj gönderilemedi. Lütfen tekrar dene.');
    } catch {
      setStatus('error');
      setError(contact.errorNetwork || 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.');
    } finally {
      sending.current = false;
    }
  }

  if (status === 'sent') {
    return (
      <div className="contact-form contact-form--state" role="status">
        <span className="contact-form__state-icon">
          <Icon name="check" size={26} />
        </span>
        <h3 tabIndex={-1} ref={successHeading}>
          {contact.successTitle || 'Mesajın bize ulaştı.'}
        </h3>
        <p>
          {contact.successMessage ||
            '24 saat içinde dönüş yapacağız. Bu arada işlerimize göz atabilirsin.'}
        </p>
        {warn ? (
          <p className="contact-form__warning">
            {warn}
          </p>
        ) : null}
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => {
            startingOver.current = true;
            setStatus('idle');
          }}
        >
          {contact.newMessageLabel || 'Yeni mesaj yaz'}
        </button>
      </div>
    );
  }

  return (
    <form
      className="contact-form"
      method="post"
      action="/api/contact"
      aria-labelledby="brief-title"
      onSubmit={handleSubmit}
    >
      <div className="contact-form__head">
        <h3 id="brief-title">{contact.formTitle || 'Brief formu'}</h3>
        {contact.formNote ? <p>{contact.formNote}</p> : null}
      </div>

      <div className="contact-form__row">
        <label className="field">
          <span>{contact.nameLabel || 'Ad Soyad'}</span>
          <input
            ref={nameInput}
            name="name"
            maxLength={120}
            type="text"
            required
            autoComplete="name"
            placeholder={contact.namePlaceholder || 'Adın Soyadın'}
          />
        </label>
        <label className="field">
          <span>{contact.emailLabel || 'E-posta'}</span>
          <input
            name="email"
            maxLength={200}
            type="email"
            required
            autoComplete="email"
            placeholder={contact.emailPlaceholder || 'ornek@marka.com'}
          />
        </label>
      </div>

      <div className="contact-form__row">
        <label className="field">
          <span>{contact.companyLabel || 'Marka / Şirket'} <small>(isteğe bağlı)</small></span>
          <input
            name="company"
            maxLength={140}
            type="text"
            autoComplete="organization"
            placeholder={contact.companyPlaceholder || 'Marka adı (opsiyonel)'}
          />
        </label>
        <label className="field">
          <span>{contact.topicLabel || 'Konu'}</span>
          <select name="topic" defaultValue={initialTopic}>
            <option value="">Konu seç (isteğe bağlı)</option>
            {topics.map((topic, index) => (
              <option key={`${topic}-${index}`} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        <span>{contact.messageLabel || 'Proje notu'}</span>
        <textarea
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={5000}
          placeholder={
            contact.messagePlaceholder ||
            'Hedefini, takvimini veya aklındaki fikri kısaca anlat...'
          }
        />
      </label>

      <label className="contact-form__honeypot" aria-hidden="true">
        <span>Website</span>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      {status === 'error' ? (
        <p className="contact-form__error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="contact-form__foot">
        <button type="submit" className="btn btn--accent" disabled={status === 'sending'}>
          {status === 'sending'
            ? contact.sendingLabel || 'Gönderiliyor...'
            : contact.submitLabel || 'Brief’i gönder'}
          <Icon name="arrowUpRight" size={16} />
        </button>
        <p>
          {contact.privacyNote ||
            'Bilgilerin yalnızca sana dönüş yapmak için kullanılır.'}{' '}
          <SiteLink href="/kvkk">KVKK Aydınlatma Metni</SiteLink>
        </p>
      </div>
    </form>
  );
}
