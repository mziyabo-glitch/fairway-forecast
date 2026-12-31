import { esc } from "../../../shared/utils.js?v=20261231-analytics-2";

export function renderShareScoreSheet({ courseName, canShareFiles = false } = {}) {
  return `
    <div class="fw-share-sheet">
      <p class="fw-share-sheet-lead">Share a Playability Score card for ${esc(courseName || "this course")}.</p>
      <div class="fw-share-size" role="group" aria-label="Image size">
        <button type="button" class="fw-btn fw-btn-secondary is-selected" data-share-size="post">Post / WhatsApp<br><span>1080×1080</span></button>
        <button type="button" class="fw-btn fw-btn-ghost" data-share-size="story">Instagram Story<br><span>1080×1920</span></button>
      </div>
      <canvas id="fwShareCanvas" class="fw-share-canvas" width="1080" height="1080" aria-label="Score card preview"></canvas>
      <div class="fw-share-actions">
        ${
          canShareFiles
            ? `<button type="button" class="fw-btn fw-btn-primary" id="fwShareNative">Share image</button>`
            : ""
        }
        <button type="button" class="fw-btn ${canShareFiles ? "fw-btn-secondary" : "fw-btn-primary"}" id="fwShareDownload">Download image</button>
        <button type="button" class="fw-btn fw-btn-ghost" id="fwShareCopy">Copy link</button>
      </div>
      <p class="fw-muted" id="fwShareStatus" role="status"></p>
    </div>`;
}
