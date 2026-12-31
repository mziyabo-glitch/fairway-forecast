import { esc } from "../../../shared/utils.js?v=20261231-cache-fix-1";

export function renderMoreMenu(items = []) {
  if (!items.length) {
    return `<p class="fw-muted">Nothing else is switched on in this preview.</p>`;
  }
  return `
    <nav class="fw-more-menu" aria-label="More">
      ${items
        .map((item) => {
          if (item.href) {
            const external = item.external
              ? ` target="_blank" rel="${esc(item.rel || "noopener")}"`
              : "";
            return `
        <a class="fw-more-item" href="${esc(item.href)}"${external}>
          <span class="fw-more-item-label">${esc(item.label)}</span>
          <span class="fw-more-item-hint">${esc(item.hint || "")}</span>
        </a>`;
          }
          return `
        <button type="button" class="fw-more-item" data-more-tab="${esc(item.id)}">
          <span class="fw-more-item-label">${esc(item.label)}</span>
          <span class="fw-more-item-hint">${esc(item.hint || "")}</span>
        </button>`;
        })
        .join("")}
    </nav>`;
}
