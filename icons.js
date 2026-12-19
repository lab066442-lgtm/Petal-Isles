const icons = {
  lulu: '<path fill="#ffdcaf" d="M18 22C6 12-1 46 8 47q8 1 12-18m26-7c12-10 19 24 10 25q-8 1-12-18"/><ellipse fill="#ffe1bc" cx="32" cy="34" rx="23" ry="20"/><ellipse fill="#fff3da" stroke="none" cx="32" cy="42" rx="10" ry="7"/><path d="M22 32v4m20-4v4" stroke-width="4"/><path stroke="#ff9b9a" stroke-width="4" d="M16 40h3m26 0h3"/><path d="M30 38h4m-6 4q2 2 4-2 2 4 4 2" stroke-width="2"/><path fill="#66d2a8" d="M32 16Q12 12 20 5q7-2 12 11 8-15 14-10 4 8-14 10"/><path fill="#ff6684" d="M27 8a5 5 0 0 1 10 0q11 0 5 8 2 9-10 5-10 4-10-5-6-8 5-8"/><circle fill="#ffdc65" cx="32" cy="14" r="4"/>',
  heart:
    '<path fill="#ff6387" stroke="#d43e63" d="M32 56S6 41 6 23C6 7 25 4 32 17 39 4 58 7 58 23q0 16-26 33Z"/><path stroke="white" stroke-width="5" d="M15 24q0-6 6-6"/>',
  apple:
    '<path d="M33 24 29 8" stroke-width="5"/><path stroke="#3caa69" fill="#8edf78" d="M31 17Q34 0 52 6q-5 15-21 11Z"/><path fill="#ff615d" stroke="#cd4147" d="M32 20C3 8 0 52 24 57q8-2 16 0c24-5 21-49-8-37Z"/><path stroke="white" stroke-width="5" d="M16 35q0-6 6-7"/>',
  pin: '<path fill="#ff789c" stroke="#dc5074" d="M32 58S12 38 12 24a20 20 0 1 1 40 0c0 14-20 34-20 34Z"/><circle cx="32" cy="24" r="8" fill="white" stroke="none"/>',
  music:
    '<path stroke-width="5" d="M23 43V16l28-6v28M23 25l28-6"/><g fill="currentColor"><ellipse cx="15" cy="46" rx="9" ry="7"/><ellipse cx="43" cy="40" rx="9" ry="7"/></g>',
  full: '<path stroke-width="6" d="M10 24V11h14m16 0h14v13M10 40v13h14m16 0h14V40"/>',
  gear: '<path stroke-width="5" d="m26 10 2-5h9l2 6 7 3 6-1 5 8-5 5v11l5 5-5 8-7-1-7 4-2 6h-9l-2-6-7-4-7 1-5-8 5-5V26l-5-5 5-8 7 1Z"/><circle cx="32" cy="32" r="9" stroke-width="5"/>',
  book: '<path fill="#ff9cba" stroke="#a75679" d="M12 8h37q5 0 5 5v43H15q-7 0-7-7V14q0-6 4-6Z"/><path fill="white" d="M53 46H15q-9 4 0 10h38Z"/><path stroke="#fff" d="M17 9v33"/><path fill="#ffdb63" d="m35 15 4 7 8 1-6 7 1 7-7-3-7 3 1-8-6-6 8-1Z"/>',
  bag: '<path stroke-width="5" d="M23 17Q22 2 32 4q10-2 9 13"/><rect fill="#ff88ac" x="9" y="13" width="46" height="45" rx="13"/><path fill="#ffcbdb" d="M9 28Q5 12 23 12h18q18 0 14 16l-23 9Z"/><rect x="16" y="36" width="32" height="16" rx="5" fill="#ff618c"/><path fill="#ffe16e" d="m32 21 4 7 8 1-6 6 1 8-7-4-7 4 1-8-6-6 8-1Z"/>',
  map: '<path fill="#ffdf8d" d="m4 18 18-8 20 7 16-6 2 36-17 8-20-7-19 7Z"/><path fill="#88e0b0" d="m22 10 20 7 1 38-20-7Z"/><path stroke-dasharray="3 6" d="M13 42q10-22 16-10t14 4"/><path fill="#ff6385" d="M44 35S32 23 32 16a12 12 0 1 1 24 0q0 8-12 19Z"/><circle fill="white" stroke="none" cx="44" cy="16" r="5"/>',
  jump: '<path stroke-width="7" d="M32 46V10m-17 17 17-17 17 17M15 55h34"/>',
  run: '<circle cx="43" cy="10" r="6" fill="currentColor"/><path stroke-width="6" d="m14 28 9-10 13 4 8 11 11-3M35 22 24 37l15 5-3 14M24 37l-9 12H5"/>',
  retry: '<path stroke-width="6" d="M10 27a22 22 0 1 1 4 20M9 10v18h18"/>',
}
export function icon(k) {
  return (
    '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
    icons[k] +
    '</svg>'
  )
}
document.querySelectorAll('[data-icon]').forEach((e) => (e.innerHTML = icon(e.dataset.icon)))
