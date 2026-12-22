// Dynamic "Month Year" intake options for course-start dropdowns.
// Generated from the current month forward so the list never goes stale.
//
// Used by the "When would you like to start study?" dropdown on the
// Application and International Application forms.

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * Build a list of "Month Year" strings covering every month from the
 * current month through `yearsAhead` years ahead (inclusive).
 *
 * @param {number} yearsAhead  How many years forward to include (default 4).
 * @returns {string[]}         e.g. ['December 2026', 'January 2027', ...]
 */
export function buildStartMonths(yearsAhead = 4) {
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth(); // 0-indexed, starts from the current month
  const count = yearsAhead * 12;
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(`${MONTHS[month]} ${year}`);
    month += 1;
    if (month > 11) { month = 0; year += 1; }
  }
  return out;
}

export default buildStartMonths;
