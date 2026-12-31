import { esc } from "../../../shared/utils.js?v=20261231-analytics-2";

export function renderAlertList(alerts = [], { compact = false } = {}) {
  if (!alerts?.length) {
    if (compact) return "";
    return `<p class="fw-muted">No weather changes on your saved rounds.</p>`;
  }
  return `
    <ul class="fw-alert-list ${compact ? "is-compact" : ""}" aria-label="Weather alerts">
      ${alerts
        .map(
          (alert) => `
        <li class="fw-alert">
          <div>
            <strong>${esc(alert.title)}</strong>
            <p>${esc(alert.detail)}</p>
          </div>
          <button type="button" class="fw-btn fw-btn-ghost" data-dismiss-alert="${esc(alert.fingerprint)}">Dismiss</button>
        </li>`
        )
        .join("")}
    </ul>`;
}

export function renderAlertsView({ alerts = [], lockedHtml = "" } = {}) {
  return `
    <div class="fw-view fw-view-alerts">
      <h1 class="fw-page-title">Alerts</h1>
      <div class="fw-alerts-help">
        <p>An alert is a note that the weather for a saved round has changed, for example more rain, stronger wind, or a lower Playability Score.</p>
        <p>You see alerts here, and on Rounds, when you open FairwayWeather and the latest forecast is checked. They are in-app only.</p>
        <p>Alerts do not need browser notification permission, an email address, or a phone number, because push, email, and text messages are not sent.</p>
        <p>To turn an alert off, tap Dismiss. To stop checks for a round, delete that saved round. Clearing site data on this device also removes saved rounds and dismissed alerts.</p>
      </div>
      ${lockedHtml || renderAlertList(alerts)}
    </div>`;
}

export function wireAlerts(container, handlers = {}) {
  container?.querySelectorAll("[data-dismiss-alert]").forEach((btn) => {
    btn.addEventListener("click", () => handlers.onDismiss?.(btn.getAttribute("data-dismiss-alert")));
  });
}
