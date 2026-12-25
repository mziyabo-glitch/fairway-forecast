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
          <linearGradient id="fwSunrise" x2="0" y2="1">
            <stop stop-color="#ccebe4"/><stop offset=".65" stop-color="#fff4ce"/>
          </linearGradient>
          <path id="fwPine" d="M0 0l-7 22 4-2-7 15 6-3-9 18h11v6h4v-6h11L4 32l6 3-7-15 4 2Z"/>
        </defs>
        <path fill="url(#fwSunrise)" d="M0 0h400v200H0z"/>
        <circle cx="305" cy="67" r="35" fill="#ffce68"/>
        <path d="M337 54h68M365 46h24M222 82h58" stroke="#fff9e8" stroke-width="4" stroke-linecap="round"/>
        <path d="M217 50q6-1 10 4 2-6 9-7m5-9q4-1 7 3 2-5 7-5" stroke="#38685e" fill="none" stroke-linecap="round" stroke-width="2"/>
        <path fill="#8cbcaf" d="M0 115Q59 99 119 119C203 148 257 66 330 91Q364 104 400 73V200H0Z"/>
        <path fill="#50947a" d="M0 107C130 150 166 79 272 113Q350 136 400 89V200H0Z"/>
        <g fill="#215e50">
          <use href="#fwPine" transform="translate(374 72) scale(.8)"/>
          <use href="#fwPine" transform="translate(393 48) scale(1.1)"/>
          <use href="#fwPine" transform="translate(355 88) scale(.59)"/>
          <use href="#fwPine" transform="translate(151 92) scale(.5)"/>
          <use href="#fwPine" transform="translate(138 83) scale(.7)"/>
          <path d="M0 132Q119 99 216 128T400 104V200H0Z"/>
        </g>
        <path fill="#90be71" d="M0 112C138 114 144 174 279 139Q355 116 400 130V200H0Z"/>
        <path fill="#44875a" d="M0 130C170 129 162 184 400 146V200H0Z"/>
        <path fill="#e9dbac" d="M145 155c19-5 25 4 51 3s42 7 5 8-81-5-56-11Z"/>
        <path fill="#c5dd83" d="M252 141c49-16 143-12 159 1s-58 8-77 13c-40 10-130 1-82-14Z"/>
        <ellipse cx="306" cy="145" rx="7" ry="2" fill="#164b40"/>
        <path stroke="#164b40" stroke-width="2.5" d="M306 145V75"/>
        <path fill="#de5835" d="M307 75l33 10-33 10Z"/>
        <path fill="#175c4d" d="M0 147Q81 149 189 180T400 156V200H0Z"/>
        <path fill="#103f35" d="M0 163Q98 177 140 200H0ZM217 200Q329 163 400 178V200Z"/>
      </svg>
    </div>`;
}
