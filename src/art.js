// Miniature engravings for the traveller's guide.
const drawings = {
  building:`<path fill="#dfae86" d="M13 52V22A17 17 0 0 1 47 22V52Z"/>
  <path d="M8 54h44M10 51h40M13 51V22A17 17 0 0 1 47 22V51M17 51V22A13 13 0 0 1 43 22V51M11 22h38v4H11zM12 47h36M15 14l4 2M22 7l2 4m14-4-2 4m9 3-4 2"/>
  <path fill="#fff9e9" d="M20 46V22a10 10 0 0 1 20 0V46Z"/>
  <path d="M20 22h20M20 26h20M30 12v34M20 36h20M23 15l7 7 7-7M23 26v20M37 26v20M20 32h20M26 26v20M34 26v20M12 33h5m26 0h5M12 40h5m26 0h5M28 4h4l-1 6h-2z"/>
  <path stroke="#f8f4ea" d="M14.5 29v17M44.5 29v17"/>`,
  route:`<path fill="#f0dfb8" d="M4 18 18 11l17 5 17-7 4 34-18 8-17-5-13 7Z"/>
  <path fill="#fff9ed" d="M18 11l17 5 3 35-17-5Z"/>
  <path stroke="#80958a" d="M7 44l12-15 9 7 11-12 15 6M13 14l3 18 8 15M6 26l14-6 8 8 10-4m-9 25 9-16 16 6"/>
  <path stroke-dasharray="2.4 3" stroke-width="2" d="M14 42q-5-13 10-11t12 10q10 1 9-13"/>
  <circle cx="14" cy="42" r="2.6" fill="currentColor"/>
  <path d="M45 30Q35 19 35 13a10 10 0 0 1 20 0Q55 19 45 30Z" fill="#b85639"/><circle cx="45" cy="13" r="4" fill="#fff9ed"/>`,
  taxi:`<g transform="rotate(-9 30 30)">
  <rect x="5" y="9" width="49" height="37" fill="#f1d5aa" rx="2"/><path d="M8 12h43v31H8zM12 17h20M12 21h13"/>
  <path fill="#fff9ed" d="M38 15h10v10H38zM41 22v-2a2 2 0 1 1 4 0v2"/></g>
  <path fill="#fff9ed" d="M9 34Q14 23 19 23h20q4 0 9 11l5 3v10H5V37Z"/>
  <path d="M8 46v5h7v-5m28 0v5h7v-5" fill="#894534"/>
  <path d="M5 37q2-4 9-4h30q7 0 9 4v9H5z" fill="#ce7651"/>
  <path d="M13 33l5-8h22l5 8ZM29 25v8M24 23v-4h10v4M22 38h14m-14 3h14M4 45h50"/>
  <circle cx="13" cy="39" r="3" fill="#fff9ed"/><circle cx="45" cy="39" r="3" fill="#fff9ed"/>`
}
export const art = name => `<svg width="60" height="60" aria-hidden="true" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45">${drawings[name]}</svg>`
export const bell = `<svg width="35" height="35" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#64401b" stroke-width="1.5" stroke-linejoin="round">
<defs><linearGradient id="brass"><stop stop-color="#bf8135"/><stop offset=".34" stop-color="#fff2bc"/><stop offset=".76" stop-color="#d19940"/><stop offset="1" stop-color="#efc46c"/></linearGradient></defs>
<path d="M22 15V9h4v6" fill="#dbab60"/><rect x="19" y="6" width="10" height="4" rx="2" fill="#ffecad"/>
<path fill="url(#brass)" d="M6 33a18 18 0 1 1 36 0Z"/><path d="M12 25q2-5 8-7" stroke="#fff8cb" stroke-linecap="round" stroke-width="2.5"/>
<path d="M5 34h38l2 5H3z" fill="#9d6a2f"/><rect x="2" y="37" width="44" height="4" rx="2" fill="url(#brass)"/><rect x="4" y="31" width="40" height="3" rx="1.5" fill="url(#brass)"/></svg>`
