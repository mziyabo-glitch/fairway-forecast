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

export function scoreCardLayout(sizeKey = "post", nameLineCount = 1) {
  const story = sizeKey === "story";
  const lines = Math.max(1, Math.min(4, nameLineCount));
  const nameStart = story ? 340 : 240;
  const nameStep = story ? 68 : 52;
  const nameEnd = nameStart + lines * nameStep;
  const textBottom = nameEnd + 200;
  const scoreSize = story ? 200 : 150;
  const scoreY = Math.max(story ? 1220 : 780, textBottom + scoreSize + 20);
  const footerY = (story ? 1920 : 1080) - (story ? 140 : 110);
  const bestY = Math.min(Math.max(story ? 1360 : 880, scoreY + 70), footerY - 56);
  return { nameStart, nameStep, textBottom, scoreSize, scoreY, bestY, footerY };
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
  const nameLines = wrapText(data.courseName, maxText, (value) => ctx.measureText(value).width).slice(0, 4);
  const layout = scoreCardLayout(sizeKey, nameLines.length);
  let y = layout.nameStart;
  for (const line of nameLines) {
    ctx.fillText(line, pad, y);
    y += layout.nameStep;
  }

  ctx.font = "500 34px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#D7EBE3";
  ctx.fillText(data.dateLabel || "", pad, y + 24);
  ctx.fillText(data.timeNote || (data.teeTime ? `Tee time ${data.teeTime} · course local time` : ""), pad, y + 70);
  if (data.verdict) {
    ctx.font = "700 36px Inter, system-ui, sans-serif";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(String(data.verdict), pad, y + 116);
  }
  if (data.reason) {
    ctx.font = "500 28px Inter, system-ui, sans-serif";
    ctx.fillStyle = "#D7EBE3";
    const reasonLines = wrapText(data.reason, maxText, (value) => ctx.measureText(value).width).slice(0, 2);
    reasonLines.forEach((line, index) => ctx.fillText(line, pad, y + 156 + index * 34));
  }

  const score = Number.isFinite(data.score) ? String(data.score) : "—";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 ${layout.scoreSize}px Inter, system-ui, sans-serif`;
  ctx.fillText(score, pad, layout.scoreY);
  const scoreWidth = ctx.measureText(score).width;
  ctx.font = "600 40px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#C5DDD4";
  ctx.fillText("/ 100", pad + scoreWidth + 18, layout.scoreY);
  ctx.font = "500 28px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#C5DDD4";
  ctx.fillText(data.scoreCaption || "Your tee time", pad, layout.scoreY + 42);

  ctx.fillStyle = "#F7F9F4";
  ctx.font = "600 36px Inter, system-ui, sans-serif";
  const best = data.bestWindow || "Best window unavailable";
  const bestLines = wrapText(best, maxText, (value) => ctx.measureText(value).width);
  let bestY = layout.bestY;
  const maxBestLines = Math.max(1, Math.floor((layout.footerY - 40 - layout.bestY) / 48) + 1);
  for (const line of bestLines.slice(0, Math.min(3, maxBestLines))) {
    ctx.fillText(line, pad, bestY);
    bestY += 48;
  }

  ctx.font = "500 30px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#C5DDD4";
  ctx.fillText("FairwayWeather.com", pad, layout.footerY);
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
