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
 * current month through December of (current year + `extraYears`), inclusive.
 *
 * With the default (extraYears = 1) the list runs from the current month
 * up to and including December of next year — e.g. in Dec 2026 it returns
 * ['December 2026', 'January 2027', ... 'December 2027'].
 *
 * @param {number} extraYears  Full calendar years ahead to include (default 1).
 * @returns {string[]}
 */
export function buildStartMonths(extraYears = 1) {
  const now = new Date();
  const startYear = now.getFullYear();
  const startMonth = now.getMonth(); // 0-indexed, starts from the current month
  const endYear = startYear + extraYears; // include through December of this year
  const out = [];
  let year = startYear;
  let month = startMonth;
  while (year < endYear || (year === endYear && month <= 11)) {
    out.push(`${MONTHS[month]} ${year}`);
    month += 1;
    if (month > 11) { month = 0; year += 1; }
  }
  return out;
}

export default buildStartMonths;
