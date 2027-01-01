import { affiliateLinks } from "./affiliateLinks.js?v=20270101-affiliate-1";

export const FORBIDDEN_SURFACES = ["above_verdict", "rain_timeline", "tee_selector", "above_core"];
export const ALLOWED_PLACEMENT = "beside_guidance";
const products = {
  waterproofs: ["Waterproof golf clothing", "Rain likely for much of your round"],
  thermals: ["Golf thermals", "A cold round calls for extra layers"],
  winterGloves: ["Winter golf gloves", "Keep your hands warm in cold weather"],
  windGloves: ["Golf gloves", "A firmer grip may help in strong wind"],
  golfBalls: ["Golf balls for windy conditions", "Strong wind may affect your ball flight"],
  trolleyAccessories: ["Trolley accessories", "Frost or strong wind may affect your equipment"],
  caps: ["Golf caps", "Warm, dry conditions call for sun protection"],
  sunscreen: ["Sunscreen", "Warm, dry conditions call for sun protection"],
  summerGloves: ["Summer golf gloves", "A warm, dry round is forecast"],
};

export function matchingCategories({ metrics = {}, surface = "forecast" } = {}) {
  const temperature = metrics.minTemp ?? metrics.avgTemp;
  const rain = metrics.totalPrecipMm;
  const chance = metrics.maxPrecipProb;
  const wind = metrics.effectiveWind ?? metrics.avgWind;
  if (surface === "wind") return Number.isFinite(wind) && wind >= 18
    ? ["windGloves", "golfBalls", "trolleyAccessories"] : [];
  if (surface !== "forecast") return [];
  if (Number.isFinite(temperature) && temperature <= 2) return ["trolleyAccessories", "thermals", "winterGloves"];
  if ((Number.isFinite(rain) && rain >= 1) || (Number.isFinite(chance) && chance >= 50)) return ["waterproofs", "winterGloves"];
  if (Number.isFinite(temperature) && temperature <= 8) return ["thermals", "winterGloves"];
  if (Number.isFinite(temperature) && temperature >= 22 &&
      Number.isFinite(chance) && chance <= 20 && Number.isFinite(rain) && rain < 0.2) return ["caps", "sunscreen", "summerGloves"];
  return [];
}

export function buildAffiliateUrl(template, category) {
  if (typeof template !== "string" || !["utm_source", "utm_medium", "utm_campaign"].every(key => template.includes("{" + key + "}"))) return "";
  const value = template.replaceAll("{utm_source}", "fairwayweather")
    .replaceAll("{utm_medium}", "affiliate").replaceAll("{utm_campaign}", category);
  try { const url = new URL(value); return url.protocol === "https:" ? url.href : ""; }
  catch { return ""; }
}

export function selectSponsoredPlacement({ affiliateCards = false, monetisationHooks = false,
  surface = "forecast", metrics = {}, links = affiliateLinks } = {}) {
  if (!monetisationHooks) return { placement: null, card: null, reason: "hooks_disabled" };
  if (!affiliateCards) return { placement: null, card: null, reason: "affiliate_cards_disabled" };
  if (FORBIDDEN_SURFACES.includes(surface)) return { placement: null, card: null, reason: "forbidden_surface" };
  for (const category of matchingCategories({ metrics, surface })) {
    const retailer = links[category]?.retailer?.trim();
    const href = buildAffiliateUrl(links[category]?.urlTemplate, category);
    if (retailer && href) {
      const [title, reason] = products[category];
      return { placement: ALLOWED_PLACEMENT, card: { category, title, reason, retailer, href }, reason: "selected" };
    }
  }
  return { placement: null, card: null, reason: "no_matching_approved_link" };
}
