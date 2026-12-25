import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { whatsappLink, favouriteNotice, weekSummary } from "../round-brief.js";
import { esc } from "../utils.js";

test("course sitemap matches each course in the UK dataset", () => {
  const dataset = JSON.parse(readFileSync("data/courses/gb.json"));
  const urls = [...readFileSync("sitemap.xml","utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(new Set(urls).size,111);
  const ids = new Set();
  for (const url of urls) {
    const path = new URL(url).pathname;
    const html = readFileSync("." + path + "index.html","utf8");
    if (["/caddie/","/wind/"].includes(path) || path.startsWith("/golf-weather/courses/")) {
      assert.ok(html.includes('rel="canonical" href="'+url+'"'),url);
    }
    if (!path.startsWith("/golf-weather/courses/") || path === "/golf-weather/courses/") continue;
    const id = html.match(/course=gb%3Astatic-(\d+)/)[1];
    ids.add(id);
    const [name,lat,lon] = dataset[id];
    assert.ok(html.includes(esc(name)) && html.includes(`data-lat="${lat}" data-lon="${lon}"`),path);
  }
  assert.equal(ids.size,100);
});

test("share drafts use course-local time and omit stale or missing forecasts", () => {
  const state = {course:{name:"Links & Park",country:"gb",id:"static-14"},verdict:{score:83,label:"Good",metrics:{avgWind:9}},holes:9,selectedTeeTime:Date.UTC(2090,5,1,23)/1000,tzOffset:7200};
  const msg = new URL(whatsappLink(state)).searchParams.get("text");
  assert.match(msg,/Links & Park/);
  assert.match(msg,/2 Jun.*01:00 local · 9 holes/);
  assert.match(msg,/83\/100/);
  assert.match(msg,/course=gb%3Astatic-14/);
  for (const change of [{stale:true},{verdict:null},{selectedTeeTime:1}]) assert.equal(whatsappLink({...state,...change}),"");
});

test("favourite alerts require a comparable day, a complete score and a ten point change", () => {
  const memory = new Map();
  const storage = {getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
  const check = (score,date="2030-08-01")=>favouriteNotice("a",{score,bestTeeTime:"10:00"},date,storage);
  assert.equal(check(89),"");
  assert.equal(check(86),"");
  assert.equal(check(null),"");
  assert.match(check(76),/down 10/);
  assert.match(check(95),/up 19/);
  assert.equal(check(65,"2030-08-02"),"");
  assert.equal(weekSummary([{hasValidTimes:false,dateKey:"d"}],{d:{bestScore:100}}),"");
});
