/** Site-wide trust links. Production and /dev share this footer. */

export const INSTAGRAM_URL = "https://www.instagram.com/fairwayweather.golf";
export const YOUTUBE_URL = "https://www.youtube.com/@FairwayWeatherGolf";
/** TODO(Brian): confirm the public Facebook URL before adding a live link. */
export const FACEBOOK_URL = "";
export const CONTACT_EMAIL = "hello@fairwayweather.com";
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}`;

export function renderSiteFooter() {
  return `
    <footer class="fw-site-footer" aria-label="Site links">
      <a class="fw-site-footer-link" href="${INSTAGRAM_URL}" target="_blank" rel="noopener">Follow @fairwayweather.golf on Instagram</a>
      <a class="fw-site-footer-link" href="${YOUTUBE_URL}" target="_blank" rel="noopener">Follow @FairwayWeatherGolf on YouTube</a>
      ${FACEBOOK_URL ? `<a class="fw-site-footer-link" href="${FACEBOOK_URL}" target="_blank" rel="noopener">Follow FairwayWeather on Facebook</a>` : `<!-- TODO: Facebook URL pending Brian confirmation -->`}
      <a class="fw-site-footer-link" href="${CONTACT_MAILTO}">Contact us</a>
      <a class="fw-site-footer-link" href="/about/">About / How it works</a>
      <a class="fw-site-footer-link" href="/privacy/">Privacy</a>
      <a class="fw-site-footer-link" href="/terms/">Terms</a>
      <p class="fw-site-footer-osm">Course data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</p>
    </footer>`;
}
