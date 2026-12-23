import { useState, useEffect } from 'react';
import './AnnouncementBar.css';

/*
 * Site-wide announcement bar (e.g. festive closure notice).
 * - Date-gated: only shows between SHOW_FROM and SHOW_UNTIL (inclusive of the day).
 * - Dismissible: once closed it stays hidden for this announcement (remembered in
 *   localStorage under STORAGE_KEY). Bump the version in STORAGE_KEY when the message
 *   changes so a new notice re-appears for everyone.
 * - Auto-scrolling marquee (pauses on hover, disabled for prefers-reduced-motion).
 *
 * To update next year: change SHOW_FROM / SHOW_UNTIL, the MESSAGE text, and bump the
 * STORAGE_KEY version (e.g. festive-2027).
 */

const SHOW_FROM = new Date('2026-12-23T00:00:00');
const SHOW_UNTIL = new Date('2027-01-04T23:59:59');
const STORAGE_KEY = 'tec_announcement_festive_2026';

function Message() {
  return (
    <span className="announcement-bar__msg" aria-hidden="true">
      <span className="announcement-bar__tag">Festive Closure</span>
      Our offices close at <strong>5&nbsp;pm, Wed 23&nbsp;December 2026</strong> and reopen at{' '}
      <strong>9&nbsp;am, Mon 4&nbsp;January 2027</strong>. Wishing you a restful break and a happy New Year.
      <span className="announcement-bar__sep">✦</span>
    </span>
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
      <div className="announcement-bar__viewport">
        <div className="announcement-bar__track">
          {/* Duplicated for a seamless continuous loop */}
          <Message />
          <Message />
        </div>
      </div>
      {/* Accessible, non-animated copy for screen readers */}
      <span className="announcement-bar__sr">
        Festive Closure. Our offices close at 5 pm, Wednesday 23 December 2026 and reopen at
        9 am, Monday 4 January 2027. Wishing you a restful break and a happy New Year.
      </span>
      <button
        type="button"
        className="announcement-bar__close"
        onClick={dismiss}
        aria-label="Dismiss announcement"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}
