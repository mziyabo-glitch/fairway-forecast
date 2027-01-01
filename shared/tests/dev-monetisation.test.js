import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { devFeatures } from "../../dev/js/config/devFeatures.js?v=20270101-affiliate-1";
import { matchingCategories, selectSponsoredPlacement } from "../../dev/js/monetisation/placement.js?v=20270101-affiliate-1";
import { renderSponsoredGolfCard } from "../../dev/js/monetisation/SponsoredGolfCard.js?v=20270101-affiliate-1";
import { readFileSync } from "node:fs";

const template = "https://example.test/track?source={utm_source}&medium={utm_medium}&campaign={utm_campaign}";
const links = Object.fromEntries(["waterproofs","thermals","winterGloves","windGloves","golfBalls",
  "trolleyAccessories","caps","sunscreen","summerGloves"].map(key => [key,{retailer:"Test retailer",urlTemplate:template}]));
const select = (surface, metrics, affiliateCards = true, options = {}) =>
  selectSponsoredPlacement({ monetisationHooks:true, affiliateCards, surface, metrics, links, ...options });

describe("affiliate cards", () => {
  it("renders nothing and reserves no space while the flag is off", () => {
    assert.equal(devFeatures.affiliateCards, false);
    assert.equal(renderSponsoredGolfCard(select("forecast",{maxPrecipProb:90},false)),"");
    assert.equal(renderSponsoredGolfCard(selectSponsoredPlacement({ affiliateCards:true,monetisationHooks:true,metrics:{maxPrecipProb:90} })),"");
  });
  it("matches only relevant conditions beside guidance", () => {
    assert.deepEqual(matchingCategories({metrics:{minTemp:0,maxPrecipProb:80}}).slice(0,2),["trolleyAccessories","thermals"]);
    assert.equal(select("forecast",{maxPrecipProb:70}).card.category,"waterproofs");
    assert.equal(select("forecast",{minTemp:5}).card.category,"thermals");
    assert.equal(select("forecast",{minTemp:25,maxPrecipProb:5,totalPrecipMm:0}).card.category,"caps");
    assert.equal(select("wind",{avgWind:24}).card.category,"windGloves");
    assert.equal(select("wind",{avgWind:8}).card,null);
    assert.equal(select("forecast",{minTemp:16,maxPrecipProb:15,totalPrecipMm:0}).card,null);
    assert.equal(select("above_verdict",{minTemp:0}).card,null);
  });
  it("labels the link, marks it sponsored and applies the configured tracking template", () => {
    const html=renderSponsoredGolfCard(select("forecast",{maxPrecipProb:70}));
    assert.match(html,/Paid link/);
    assert.match(html,/Test retailer/);
    assert.match(html,/Rain likely/);
    assert.match(html,/rel="sponsored nofollow noopener"/);
    assert.match(html,/target="_blank"/);
    assert.match(html,/campaign=waterproofs/);
    assert.match(html,/source=fairwayweather/);
    assert.equal(select("forecast",{maxPrecipProb:70},true,{links:{waterproofs:{retailer:"Retailer",urlTemplate:"https://example.test/"}}}).card,null);
    assert.match(readFileSync("privacy/index.html","utf8"),/commission from qualifying purchases/);
  });
});
