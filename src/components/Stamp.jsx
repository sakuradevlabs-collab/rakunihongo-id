// Hanamaru: cap bunga yang diberikan guru di Jepang untuk pekerjaan yang bagus.
export const Stamp = ({ draw = false, label }) => (
  <svg className={`stamp${draw ? ' draw' : ''}`} viewBox="-42 -42 84 84" role="img" aria-label={label}>
    <path pathLength="100" d="M2 0C3 4-3 6-6 2C-10-4-3-11 4-9C13-7 13 6 5 11C-6 18-18 6-14-6C-10-19 10-21 18-9C26 4 16 22 0 22C-10 22-18 17-21 9" />
    <path pathLength="100" d="M0-27A11.5 11.5 0 0 1 19-19A11.5 11.5 0 0 1 27 0A11.5 11.5 0 0 1 19 19A11.5 11.5 0 0 1 0 27A11.5 11.5 0 0 1-19 19A11.5 11.5 0 0 1-27 0A11.5 11.5 0 0 1-19-19A11.5 11.5 0 0 1 0-27Z" />
  </svg>
);
