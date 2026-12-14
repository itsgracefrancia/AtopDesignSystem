// Original outline drawings for the documentation. The product uses native symbols.
const strokes = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  monitor: 'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM12 17v4M7 21h10',
  moon: 'M20.5 15.5A9 9 0 0 1 8.5 3.6a9 9 0 1 0 12 11.9Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.6 1.6M18.4 18.4L20 20M20 4l-1.6 1.6M5.6 18.4 4 20',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM16.4 7.6l-2.6 6.2-6.2 2.6 2.6-6.2Z',
  code: 'M8 6 2 12l6 6M16 6l6 6-6 6M14 3l-4 18',
  layers: 'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  path: 'M7 5h9a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h11m-3-3 3 3-3 3M7 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  box: 'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M7 5l9 5',
  history: 'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l4 2',
  notch: 'M2 3h20M4 3v11q0 5 5 5h6q5 0 5-5V3M9 8h6',
  layout: 'M3 4h18v16H3zM3 9h18M13 9v11M13 14h8',
  spark: 'M12 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9ZM20 2v5m-2.5-2.5h5',
  users: 'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20q0-6 8-6t8 6M17 5q5 2 0 6M19 14q3 1 3 5',
  list: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  tasks:'M3 5h4v4H3zM3 15h4v4H3zM11 7h10M11 17h10',
  message:'M6 4h12q4 0 4 4v6q0 4-4 4h-7l-5 4v-4q-4 0-4-4V8q0-4 4-4Z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15.2 15.2 21 21',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  right:'M8 4l8 8-8 8',left:'M16 4l-8 8 8 8',down:'M4 8l8 8 8-8',up:'M4 16l8-8 8 8',
  send:'M12 21V3M4 11l8-8 8 8',x:'M5 5l14 14M19 5 5 19',plus:'M12 3v18M3 12h18',
  external:'M6 18 18 6M6 6h12v12', check:'M4 12l5 5L20 6',
  pin:'M7 3h10l-2 7 3.5 3v1H5.5v-1L9 10ZM12 14v8',
  edit:'M5 16 17 4l3 3L8 19l-4 1zM15 6l3 3',
  gear:'M9.7 2h4.6l.5 2.5 2.2.9 2.2-1.2 2.3 3.9-1.9 1.7v4.4l1.9 1.7-2.3 3.9-2.2-1.2-2.2.9-.5 2.5H9.7l-.5-2.5-2.2-.9-2.2 1.2-2.3-3.9 1.9-1.7V9.8L2.5 8.1l2.3-3.9L7 5.4l2.2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
  more:'M5 12h.2M12 12h.2M19 12h.2',
  window:'M6 15H3V4h14v3M7 9h14v11H7Z',
  calendar:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M7 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  music:'M9 17V6l11-3v12M9 10l11-3M9 17c0 5-7 5-7 1s7-5 7-1ZM20 15c0 5-7 5-7 1s7-5 7-1Z',
  clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 6v6l4 2',
  activity:'M2 12h5l3-9 4 18 3-9h5',
  copy:'M9 9h12v12H9zM15 5V3H3v12h2',
  link:'M9 14l6-6M8 9l5-5a5 5 0 0 1 7 7l-4 4M16 15l-5 5a5 5 0 0 1-7-7l4-4',
  wifi:'M2 8q10-8 20 0M5.5 12q6.5-5.2 13 0M9 16q3-2.5 6 0M12 19h.1',
  battery:'M2 6h17v12H2zM22 10v4M5 9h10v6H5z',
  alert:'M12 3 2 21h20ZM12 9v5m0 3v.3',
  shield:'M12 2 4 5v6q0 8 8 11 8-3 8-11V5zM8.5 11l2.5 2.5 5-5',
  book:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14',
  file:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h7',
  refresh:'M4 11a8 8 0 1 1 1 5M4 5v6h6'
}
export function icon(name, size=18) {
  const path = name === 'hand'
    ? '<path fill="currentColor" stroke="none" d="M4 12V6.4c0-2.1 2.7-2.1 2.7 0v5h1V3.9c0-2.1 2.8-2.1 2.8 0v7.5h1V2.8c0-2.1 2.9-2.1 2.9 0v8.6h1V5c0-2.1 2.8-2.1 2.8 0v9.3l2-3c1-1.4 3.2-.1 2.4 1.5l-3.7 6c-1.7 2.7-3.6 3.6-7.2 3.5C6.7 22.3 4 19 4 12Z"/>'
    : '<path stroke-width="'+(name==='more'?4:1.8)+'" d="'+(strokes[name]||strokes.file)+'"/>'
  return '<svg class="ico" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>'
}
export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
