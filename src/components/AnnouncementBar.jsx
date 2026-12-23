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
      <div className="announcement-bar__inner">
        <span className="announcement-bar__tag">Festive Closure</span>
        <p className="announcement-bar__text">
          Our offices close at <strong>5&nbsp;pm, Wed 23&nbsp;December 2026</strong> and reopen at{' '}
          <strong>9&nbsp;am, Mon 4&nbsp;January 2027</strong>. Wishing you a restful break and a happy New Year.
        </p>
      </div>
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
