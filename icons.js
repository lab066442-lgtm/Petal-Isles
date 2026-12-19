const icons = {
  kitty:
    '<g stroke="#362632" stroke-width="2.35"><path fill="white" d="M7 34Q7 28 10 23Q8 14 11 10Q14 8 23 14Q31 12 40 14Q51 8 53 10Q56 13 54 24Q58 30 57 37Q56 54 32 54Q7 54 7 34Z"/><path d="M14 33 3 31m11 7L3 39m13 4L6 47m44-14 11-2m-11 7 11 1m-13 4 10 4"/><path stroke-width="4.1" d="M20 33v2m24-2v2"/><ellipse cx="32" cy="38" rx="3" ry="2" fill="#ffca1a" stroke-width="1.6"/><g transform="rotate(19 46 16)" fill="var(--bow,#f41440)"><path d="M46 16Q31-1 32 16Q31 30 46 16Q61 30 60 16Q61 0 46 16Z"/><circle cx="46" cy="16" r="5"/></g></g>',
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
