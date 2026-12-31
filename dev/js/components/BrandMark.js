/**
 * The mark is drawn inline. An <img src="/dev/assets/..."> disappears when that
 * request 404s (project-site base path, or a service worker still serving the
 * pre-brand shell). currentColor keeps the symbol on the brand green.
 */

const MICRO_PATHS = `
  <path d="M6.4 3.2V28.8" fill="none" stroke="currentColor" stroke-width="3.25" stroke-linecap="round"/>
  <path d="M8 6L16.8 8.9L8 11.9Z" fill="currentColor" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M6.4 16.7C12.2 16.1 18.6 17.5 27 13" fill="none" stroke="currentColor" stroke-width="3.25" stroke-linecap="round"/>`;

const FULL_PATHS = `
  <path d="M43.5 22.5C53.5 12 65.5 13 70.5 23" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M11.5 10V70" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="round"/>
  <path d="M14.5 15.8L36.5 21.2L14.5 26.6Z" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M11.5 43C25.5 41.5 41.5 45 66.5 32.5" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="round"/>`;

function markSvg({ className, size, viewBox, paths }) {
  return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${size}" height="${size}" aria-hidden="true" focusable="false">${paths}</svg>`;
}

export function renderWordmark() {
  return `<span class="fw-shell-wordmark-fairway">Fairway</span><span class="fw-shell-wordmark-weather">Weather</span>`;
}

/** Header lockup. At 32px and under, the micro mark drops the horizon arc. */
export function renderShellMark(size = 32) {
  const micro = size <= 32;
  return markSvg({
    className: "fw-shell-mark",
    size,
    viewBox: micro ? "0 0 32 32" : "4.7 4.7 70.6 70.6",
    paths: micro ? MICRO_PATHS : FULL_PATHS,
  });
}

/** Compact mark for loading. Opacity pulse only — the symbol does not spin. */
export function renderLoadingMark(size = 18) {
  return `<span class="fw-mark-pulse" style="width:${size}px;height:${size}px" aria-hidden="true">
    <svg viewBox="0 0 32 32" width="${size}" height="${size}" focusable="false">${MICRO_PATHS}
    </svg>
  </span>`;
}

export function renderFirstRunIntro() {
  return `
    <div class="fw-brand-intro">
      <p class="fw-brand-intro-tagline">Know before<br>you tee.</p>
      <svg viewBox="0 0 400 200" aria-hidden="true" focusable="false" preserveAspectRatio="xMaxYMax meet">
        <defs>
          <linearGradient id="fwClubhouseSky" x2="0" y2="1">
            <stop stop-color="#0B2E24"/><stop offset="1" stop-color="#1E5B47"/>
          </linearGradient>
          <path id="fwPine" d="M0 0l-7 22 4-2-7 15 6-3-9 18h11v6h4v-6h11L4 32l6 3-7-15 4 2Z"/>
        </defs>
        <path fill="url(#fwClubhouseSky)" d="M0 0h400v200H0z"/>
        <path d="M0 118Q80 96 150 118T300 108T400 122V200H0Z" fill="#1E5B47"/>
        <path d="M0 138Q90 118 180 140T400 128V200H0Z" fill="#164536"/>
        <g fill="#0B2E24">
          <use href="#fwPine" transform="translate(374 78) scale(.8)"/>
          <use href="#fwPine" transform="translate(393 54) scale(1.1)"/>
          <use href="#fwPine" transform="translate(355 94) scale(.59)"/>
          <use href="#fwPine" transform="translate(151 98) scale(.5)"/>
          <use href="#fwPine" transform="translate(138 89) scale(.7)"/>
        </g>
        <path fill="#C6A15B" d="M145 158c19-5 25 4 51 3s42 7 5 8-81-5-56-11Z" opacity=".85"/>
        <ellipse cx="306" cy="148" rx="7" ry="2" fill="#0B2E24"/>
        <path stroke="#C6A15B" stroke-width="2.5" d="M306 148V78"/>
        <path fill="#C6A15B" d="M307 78l33 10-33 10Z"/>
        <path fill="#08241C" d="M0 168Q98 182 140 200H0ZM217 200Q329 168 400 182V200Z"/>
      </svg>
    </div>`;
}
