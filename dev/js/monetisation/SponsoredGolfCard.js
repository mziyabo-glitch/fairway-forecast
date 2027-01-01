import { esc } from "../../../shared/utils.js?v=20270101-affiliate-1";
import { track } from "../../../shared/analytics.js?v=20270101-affiliate-1";

/** Renders nothing unless placement selection returned a card. */
export function renderSponsoredGolfCard(selection) {
  if (!selection?.placement || !selection.card) return "";
  const card = selection.card;
  return `
    <aside class="fw-sponsored" aria-label="Paid link suggestion">
      <p class="fw-sponsored-kicker">Paid link</p>
      <h3>${esc(card.title)}</h3>
      <p class="fw-sponsored-body">${esc(card.reason)}</p>
      <a class="fw-sponsored-link" data-affiliate-category="${esc(card.category)}" href="${esc(card.href)}"
        rel="sponsored nofollow noopener" target="_blank">View at ${esc(card.retailer)}</a>
    </aside>`;
}

export function wireSponsoredGolfCards(container) {
  container?.querySelectorAll("[data-affiliate-category]").forEach(link => {
    link.addEventListener("click", () => track("affiliate_click", {
      category: link.getAttribute("data-affiliate-category"),
    }));
  });
}

/** No iframe and no ad script unless a slot is explicitly enabled. */
export function renderAdsenseSlot({ enabled = false, slotId = "" } = {}) {
  if (enabled !== true || !slotId) return "";
  return `<div class="fw-adsense" data-ad-slot="${esc(slotId)}" role="complementary" aria-label="Advertisement"></div>`;
}
