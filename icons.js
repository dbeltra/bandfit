const icon = d => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const icons = {
  play: icon('<path class="fill" d="M7 4.5v15l12-7.5z"/>'),
  pause: icon('<path d="M8 5v14M16 5v14" stroke-width="4"/>'),
  prev: icon('<path d="M6 5v14"/><path class="fill" d="M19 5v14L9 12z"/>'),
  next: icon('<path d="M18 5v14"/><path class="fill" d="M5 5v14l10-7z"/>'),
  back: icon('<path d="M15 5l-7 7 7 7"/>'),
  forward: icon('<path d="M9 5l7 7-7 7"/>'),
  turn: icon('<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300L20 9.300M20 4v5.300h-5.300"/>'),
  close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  sound: icon('<path class="fill" d="M4 9.5v5h3.5L12 18V6L7.500 9.500z"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'),
  mute: icon('<path class="fill" d="M4 9.500v5h3.500L12 18V6L7.500 9.500z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'),
  mats: icon('<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" class="fill" stroke="none"/>'),
  calendar: icon('<path d="M4 6h16v14H4zM4 10.500h16M8.500 3v4M15.500 3v4"/>'),
};
