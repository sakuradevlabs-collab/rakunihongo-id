const PATHS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  book: 'M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14',
  pattern: 'M4 4h16v16H4zM12 4v16M4 12h16',
  cards: 'M8 3h12v14H8zM8 7H4v14h12v-4',
  repeat: 'M5 12a7 7 0 0 1 12-5l2 2M19 4v5h-5M19 12a7 7 0 0 1-12 5l-2-2M5 20v-5h5',
  chart: 'M4 20h16M7 20v-7M12 20V5M17 20v-10',
  settings: 'M4 7h9M19 7h1M4 17h2M12 17h8M16 4.5v5M9 14.5v5',
  kanji: 'M4 4h16v16H4zM8 9h8M12 7v10M12 9c-1 3-2.5 5-4 6M12 9c1 3 2.5 5 4 6',
  game: 'M4 4h7v7H4zM13 13h7v7h-7zM16.5 4v7M13 7.5h7M4 13l7 7M11 13l-7 7',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20',
  save: 'M6 4h12v16l-6-4-6 4z',
  note: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8 9h8M8 13h4',
  exam: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3',
  stop: 'M7 7h10v10H7z',
  sound: 'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6',
};
export const Icon = ({ name }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
