import { useEffect, useState } from 'react';
import './HolidayBanner.css';

/*
 * Festive Christmas banner for the home page main section.
 * Date-gated to the festive window (shares the same dates as the top AnnouncementBar).
 * To reuse next year, update SHOW_FROM / SHOW_UNTIL and the text.
 */

const SHOW_FROM = new Date('2026-12-23T00:00:00');
const SHOW_UNTIL = new Date('2027-01-04T23:59:59');

export const holidayActive = () => {
  const now = new Date();
  return now >= SHOW_FROM && now <= SHOW_UNTIL;
};

export default function HolidayBanner({ variant = 'section', gated = true }) {
  const [visible, setVisible] = useState(!gated);

  useEffect(() => {
    if (!gated) return;
    if (holidayActive()) setVisible(true);
  }, [gated]);

  if (!visible) return null;

  return (
    <section
      className={`holiday-banner ${variant === 'hero' ? 'holiday-banner--hero' : ''}`}
      aria-label="Season's Greetings from Trent Education Centre"
    >
      {/* Falling snow */}
      <div className="hb-snow" aria-hidden="true">
        {Array.from({ length: 26 }).map((_, i) => (
          <span key={i} className="hb-flake">❆</span>
        ))}
      </div>

      {/* Decorative pine/holly corners */}
      <Sprig className="hb-sprig hb-sprig--tl" />
      <Sprig className="hb-sprig hb-sprig--tr" />
      <Sprig className="hb-sprig hb-sprig--bl" />
      <Sprig className="hb-sprig hb-sprig--br" />

      <div className="hb-inner">
        <span className="hb-star" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="46" height="46" fill="none">
            <path d="M24 3l3.2 13.6L40.9 12l-9.3 10.6L45 26l-13.4 3.4L36 42.8l-12-7.6L12 42.8l4.4-13.4L3 26l13.4-3.4L7.1 12l13.7 4.6L24 3z"
              fill="url(#hbStar)" stroke="#e9c84a" strokeWidth="0.6" strokeLinejoin="round" />
            <defs>
              <linearGradient id="hbStar" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f4dd8b" />
                <stop offset="1" stopColor="#c9a227" />
              </linearGradient>
            </defs>
          </svg>
        </span>

        <p className="hb-eyebrow">Trent Education Centre</p>
        <h2 className="hb-title">Season&rsquo;s Greetings</h2>
        <span className="hb-rule" aria-hidden="true" />
        <p className="hb-dates">
          Our offices close at <strong>5&nbsp;pm, Wednesday 23&nbsp;December 2026</strong>
          <br className="hb-br" /> and reopen at <strong>9&nbsp;am, Monday 4&nbsp;January 2027</strong>.
        </p>
        <p className="hb-wish">Wishing you a peaceful festive break and a happy New Year.</p>
      </div>
    </section>
  );
}

function Sprig({ className }) {
  return (
    <svg className={className} viewBox="0 0 120 70" fill="none" aria-hidden="true">
      <g stroke="#c9a227" strokeWidth="1.6" strokeLinecap="round" opacity="0.9">
        <path d="M8 62C30 58 52 44 70 20" />
        <path d="M18 56c-2-7-1-13 2-18M28 50c-1-7 1-13 5-18M40 42c0-7 3-12 8-16M52 33c1-6 5-11 10-14" />
        <path d="M22 55c6-3 11-3 16-1M33 48c6-4 11-4 16-2M45 39c6-3 11-4 16-2" />
      </g>
      <g fill="#b23a48">
        <circle cx="66" cy="20" r="3.2" />
        <circle cx="72" cy="24" r="3.2" />
        <circle cx="64" cy="27" r="3.2" />
      </g>
    </svg>
  );
}
