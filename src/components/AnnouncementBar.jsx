import { useState, useEffect } from 'react';
import './AnnouncementBar.css';

/*
 * Site-wide announcement bar (e.g. festive closure notice).
 * - Date-gated: only shows between SHOW_FROM and SHOW_UNTIL (inclusive of the day).
 * - Dismissible: once closed it stays hidden for this announcement (remembered in
 *   localStorage under STORAGE_KEY). Bump the version in STORAGE_KEY when the message
 *   changes so a new notice re-appears for everyone.
 *
 * To update next year: change SHOW_FROM / SHOW_UNTIL, the message text, and bump the
 * STORAGE_KEY version (e.g. festive-2027).
 */

const SHOW_FROM = new Date('2026-12-23T00:00:00');
const SHOW_UNTIL = new Date('2027-01-04T23:59:59');
const STORAGE_KEY = 'tec_announcement_festive_2026';

function Sprig() {
  // Elegant gold holly/berry sprig, mirrored on each side.
  return (
    <svg className="announcement-bar__sprig" viewBox="0 0 80 40" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <path d="M6 20h40" />
        <path d="M14 20c4-6 9-8 13-8M14 20c4 6 9 8 13 8" />
        <path d="M26 20c4-5 9-6 12-6M26 20c4 5 9 6 12 6" />
        <path d="M38 20c3-4 7-5 10-5M38 20c3 4 7 5 10 5" />
      </g>
      <g fill="currentColor">
        <circle cx="52" cy="16" r="2.4" />
        <circle cx="57" cy="21" r="2.4" />
        <circle cx="52" cy="25" r="2.4" />
      </g>
    </svg>
  );
}

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const now = new Date();
    if (now < SHOW_FROM || now > SHOW_UNTIL) return;
    let dismissed = false;
    try { dismissed = localStorage.getItem(STORAGE_KEY) === '1'; } catch { /* ignore */ }
    if (!dismissed) setVisible(true);
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch { /* ignore */ }
  };

  return (
    <div className="announcement-bar" role="region" aria-label="Site announcement">
      <Sprig />
      <div className="announcement-bar__inner">
        <span className="announcement-bar__greeting">Season&rsquo;s Greetings</span>
        <span className="announcement-bar__divider" aria-hidden="true" />
        <p className="announcement-bar__text">
          Our offices close at <strong>5&nbsp;pm on Wed 23&nbsp;December 2026</strong> and reopen at
          <strong> 9&nbsp;am on 4&nbsp;January 2027</strong>. Wishing you a peaceful festive break.
        </p>
      </div>
      <Sprig />
      <button
        type="button"
        className="announcement-bar__close"
        onClick={dismiss}
        aria-label="Dismiss announcement"
      >
        ×
      </button>
    </div>
  );
}
