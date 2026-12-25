// Run from the project root after updating the UK dataset.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { esc } from "../shared/utils.js";

const origin = "https://www.fairwayweather.com";
const json = path => JSON.parse(readFileSync(path, "utf8"));
const dataset = json("data/courses/gb.json");
const courses = json("scripts/featured-courses.json").map(([name, lat, lon]) => {
  const id = dataset.findIndex(row => row[0] === name && row[1] === lat && row[2] === lon);
  if (id < 0) throw Error("Check course coordinates for " + name);
  const town = dataset[id][3];
  const label = name === "Old Course" ? name + " at " + town : name;
  const slug = label.toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  return { id, label, lat, lon, town, path: "/golf-weather/courses/" + slug + "/" };
});
if (new Set(courses.map(c => c.path)).size !== courses.length) throw Error("Duplicate course slug");
const directory = "/golf-weather/courses/";
const links = rows => rows.map(c => `<a href="${c.path}">${esc(c.label)}</a>`).join("\n");
const distance = (a,b) => (a.lat-b.lat)**2 + ((a.lon-b.lon)*Math.cos(a.lat*Math.PI/180))**2;
function page(path, title, description, body) {
  const url = origin + path;
  const html = `<!doctype html>
<html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | FairwayWeather</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${origin}/icons/icon-512.png">
<link rel="stylesheet" href="/course-pages.css">
<script defer src="/traffic.js"></script>
</head><body><main>
<nav><a href="/">FairwayWeather</a> / <a href="/golf-weather/uk/">UK golf weather</a></nav>
${body}
<footer><a href="${directory}">All featured courses</a> · <a href="/caddie/">Shot Caddie</a> · <a href="/wind/">Wind calculator</a>
<p>Course data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a></p></footer>
</main></body></html>\n`;
  mkdirSync("." + path, { recursive: true });
  writeFileSync("." + path + "index.html", html);
}
page(directory, "UK golf course weather forecasts", "Find your golf course to compare tee times, rain and wind for your round.",
  `<h1>UK golf course weather</h1><p>Compare forecast conditions over a full round at ${courses.length} featured courses. <a href="/courses/">Search all courses</a></p><section>${links(courses)}</section>`);
for (const c of courses) {
  const nearby = courses.filter(x => x !== c).sort((a,b) => distance(c,a)-distance(c,b)).slice(0,3);
  page(c.path, c.label + " golf weather", `Check ${c.label} for rain, wind and temperature. Compare upcoming four-hour tee windows and plan a nine or eighteen-hole round.`,
    `<h1>${esc(c.label)}</h1>
<p>Golf weather · ${c.town && !c.label.includes(c.town) ? esc(c.town)+" · " : ""}<a href="https://www.openstreetmap.org/?mlat=${c.lat}&amp;mlon=${c.lon}#map=15/${c.lat}/${c.lon}">View course on map</a></p>
<a class="action" href="/forecast/?course=gb%3Astatic-${c.id}">Choose your tee time →</a>
<h2>Coming up this week</h2>
<p>Highest scoring four-hour windows in course time. Check availability and course closures with the club.</p>
<div id="outlook" role="status" data-lat="${c.lat}" data-lon="${c.lon}">Open the tee planner above for your forecast.</div>
<h2>Other courses in the area</h2><section>${links(nearby)}</section>
<script src="/playability.js"></script><script src="/dev/config.js"></script><script type="module" src="/course-outlook.js"></script>`);
}
const paths = ["/","/golf-weather/","/golf-weather/uk/",...["england","scotland","wales","northern-ireland"].map(s=>"/golf-weather/uk/"+s+"/"),"/privacy/","/caddie/","/wind/",directory,...courses.map(c=>c.path)];
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path=>`  <url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>
`);
