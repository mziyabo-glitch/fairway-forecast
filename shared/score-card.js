/** Branded Playability Score cards drawn with canvas. No libraries. */

export const SCORE_CARD_SIZES = {
  story: { width: 1080, height: 1920, label: "Instagram Story" },
  post: { width: 1080, height: 1080, label: "Post or WhatsApp" },
};

export function wrapText(text, maxWidth, measure) {
  const raw = String(text || "").trim() || "Golf course";
  const words = raw.split(/\s+/);
  const lines = [];
  let line = "";

  const pushLongWord = (word) => {
    let chunk = "";
    for (const ch of word) {
      const next = chunk + ch;
      if (chunk && measure(next) > maxWidth) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk = next;
      }
    }
    return chunk;
  };

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (measure(test) <= maxWidth) {
      line = test;
      continue;
    }
    if (line) lines.push(line);
    line = measure(word) <= maxWidth ? word : pushLongWord(word);
  }
  if (line) lines.push(line);
  return lines;
}

export async function waitForShareFonts() {
  if (typeof document === "undefined" || !document.fonts) return;
  try {
    await document.fonts.ready;
    await Promise.all([
      document.fonts.load("700 64px Inter"),
      document.fonts.load("600 40px Inter"),
      document.fonts.load("500 32px Inter"),
    ]);
  } catch {
    /* system fonts still draw */
  }
}

function fillRoundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  ctx.fill();
}

export function drawScoreCard(canvas, data = {}, sizeKey = "post") {
  const size = SCORE_CARD_SIZES[sizeKey] || SCORE_CARD_SIZES.post;
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  const story = sizeKey === "story";
  const pad = story ? 88 : 72;
  const maxText = size.width - pad * 2;

  ctx.fillStyle = "#F4F7F2";
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.fillStyle = "#175C4D";
  fillRoundRect(ctx, 36, 36, size.width - 72, size.height - 72, 48);

  ctx.fillStyle = "#F7F9F4";
  ctx.font = "700 42px Inter, system-ui, sans-serif";
  ctx.fillText("FairwayWeather", pad, story ? 180 : 150);

  ctx.font = "500 28px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#C5DDD4";
  ctx.fillText("Playability Score", pad, story ? 230 : 196);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 64px Inter, system-ui, sans-serif";
  const nameLines = wrapText(data.courseName, maxText, (value) => ctx.measureText(value).width);
  let y = story ? 360 : 300;
  for (const line of nameLines.slice(0, 4)) {
    ctx.fillText(line, pad, y);
    y += 76;
  }

  ctx.font = "500 34px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#D7EBE3";
  ctx.fillText(data.dateLabel || "", pad, y + 24);
  ctx.fillText(data.teeTime ? `Tee time ${data.teeTime}` : "", pad, y + 74);

  const score = Number.isFinite(data.score) ? String(data.score) : "—";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = story ? "700 220px Inter, system-ui, sans-serif" : "700 180px Inter, system-ui, sans-serif";
  ctx.fillText(score, pad, story ? 1180 : 760);
  ctx.font = "600 40px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#C5DDD4";
  ctx.fillText("/ 100", pad + (story ? 280 : 230), story ? 1180 : 760);

  ctx.fillStyle = "#F7F9F4";
  ctx.font = "600 36px Inter, system-ui, sans-serif";
  const best = data.bestWindow || "Best window unavailable";
  const bestLines = wrapText(best, maxText, (value) => ctx.measureText(value).width);
  let bestY = story ? 1320 : 860;
  for (const line of bestLines.slice(0, 3)) {
    ctx.fillText(line, pad, bestY);
    bestY += 48;
  }

  ctx.font = "500 30px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#C5DDD4";
  ctx.fillText("FairwayWeather.com", pad, size.height - (story ? 140 : 110));
  return canvas;
}

export function canvasToPngFile(canvas, filename) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not create the share image."));
        return;
      }
      resolve(new File([blob], filename, { type: "image/png" }));
    }, "image/png");
  });
}
