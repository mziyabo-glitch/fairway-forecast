import { esc } from "../../../shared/utils.js?v=20261231-analytics-2";
import { createMockRadarProvider, createRadarAdapter } from "../radar/radarAdapter.js?v=20261231-analytics-2";

export function loadRadarFoundation() {
  const adapter = createRadarAdapter(createMockRadarProvider(), { allowLiveFetch: false });
  return adapter.load();
}

export const MET_OFFICE_RADAR_URL = "https://www.metoffice.gov.uk/weather/maps-and-charts/rainfall-radar-forecast-map";

export function renderRadarPanel() {
  return `
    <section class="fw-radar-panel" aria-label="Rain radar">
      <h2 class="fw-section-title">Rain radar</h2>
      <p class="fw-radar-status">Radar is not live on FairwayWeather. Open the Met Office rainfall radar for the latest map.</p>
      <p><a class="fw-radar-link" href="${MET_OFFICE_RADAR_URL}" target="_blank" rel="noopener">Open Met Office rainfall radar</a></p>
    </section>`;
}
