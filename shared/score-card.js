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
      document.fonts.load("700 64px Fraunces"),
      document.fonts.load("700 150px Fraunces"),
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

const NAME_ASCENT = 52;
const NAME_DESCENT = 16;
const SUBTITLE_DESCENT = 8;
const SCORE_ASCENT_RATIO = 0.76;
const CAPTION_OFFSET = 42;
const CAPTION_DESCENT = 4;
const BEST_ASCENT = 30;
const BEST_DESCENT = 4;
const FOOTER_ASCENT = 24;
const FOOTER_DESCENT = 8;
const GAP = 16;

export function scoreCardHeader(sizeKey = "post") {
  const story = sizeKey === "story";
  return {
    brandY: story ? 180 : 150,
    subtitleY: story ? 230 : 196,
    nameSize: 64,
  };
}

export function scoreCardLayout(sizeKey = "post", nameLineCount = 1) {
  const story = sizeKey === "story";
  const lines = Math.max(1, Math.min(4, nameLineCount));
  const header = scoreCardHeader(sizeKey);
  const nameStart = Math.max(
    story ? 340 : 276,
    header.subtitleY + SUBTITLE_DESCENT + GAP + NAME_ASCENT
  );
  const nameStep = NAME_ASCENT + NAME_DESCENT + 4;
  const nameEnd = nameStart + lines * nameStep;
  const dateOffset = story ? 24 : 20;
  const timeOffset = story ? 70 : 58;
  const verdictOffset = story ? 116 : 98;
  const reasonOffset = story ? 156 : 132;
  const reasonStep = story ? 34 : 32;
  const textBottom = nameEnd + reasonOffset + reasonStep + 8;
  const scoreSize = story ? 200 : 150;
  const scoreAscent = Math.ceil(scoreSize * SCORE_ASCENT_RATIO);
  const scoreY = Math.max(story ? 1220 : 780, textBottom + GAP + scoreAscent);
  const captionBottom = scoreY + CAPTION_OFFSET + CAPTION_DESCENT;
  const preferredFooterY = (story ? 1920 : 1080) - (story ? 140 : 110);
  const bestY = Math.max(story ? 1360 : 880, captionBottom + GAP + BEST_ASCENT);
  const footerY = Math.max(preferredFooterY, bestY + BEST_DESCENT + GAP + FOOTER_ASCENT);
  const cardBottom = (story ? 1920 : 1080) - 36;
  return {
    nameStart,
    nameStep,
    nameEnd,
    dateOffset,
    timeOffset,
    verdictOffset,
    reasonOffset,
    reasonStep,
    textBottom,
    scoreSize,
    scoreAscent,
    scoreY,
    bestY,
    footerY,
    cardBottom,
    footerDescent: FOOTER_DESCENT,
  };
}

export function drawScoreCard(canvas, data = {}, sizeKey = "post") {
  const size = SCORE_CARD_SIZES[sizeKey] || SCORE_CARD_SIZES.post;
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  const story = sizeKey === "story";
  const pad = story ? 88 : 72;
  const maxText = size.width - pad * 2;

  ctx.fillStyle = "#0B2E24";
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.strokeStyle = "#C6A15B";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pad, story ? 248 : 214);
  ctx.lineTo(size.width - pad, story ? 248 : 214);
  ctx.stroke();

  const header = scoreCardHeader(sizeKey);
  ctx.fillStyle = "#F4EFE6";
  ctx.font = "700 42px Fraunces, Georgia, serif";
  ctx.fillText("FairwayWeather", pad, header.brandY);

  ctx.font = "500 28px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#D9CBB0";
  ctx.fillText("Playability Score", pad, header.subtitleY);

  ctx.fillStyle = "#F4EFE6";
  ctx.font = "700 64px Fraunces, Georgia, serif";
  const nameLines = wrapText(data.courseName, maxText, (value) => ctx.measureText(value).width).slice(0, 4);
  const layout = scoreCardLayout(sizeKey, nameLines.length);
  let y = layout.nameStart;
  for (const line of nameLines) {
    ctx.fillText(line, pad, y);
    y += layout.nameStep;
  }

  ctx.font = "500 34px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#D9CBB0";
  ctx.fillText(data.dateLabel || "", pad, y + layout.dateOffset);
  ctx.fillText(data.timeNote || (data.teeTime ? `Tee time ${data.teeTime} · course local time` : ""), pad, y + layout.timeOffset);
  if (data.verdict) {
    ctx.font = "700 36px Fraunces, Georgia, serif";
    ctx.fillStyle = "#F4EFE6";
    ctx.fillText(String(data.verdict), pad, y + layout.verdictOffset);
  }
  if (data.reason) {
    ctx.font = "500 28px Inter, system-ui, sans-serif";
    ctx.fillStyle = "#D9CBB0";
    const reasonLines = wrapText(data.reason, maxText, (value) => ctx.measureText(value).width).slice(0, 2);
    reasonLines.forEach((line, index) => ctx.fillText(line, pad, y + layout.reasonOffset + index * layout.reasonStep));
  }

  const score = Number.isFinite(data.score) ? String(data.score) : "—";
  ctx.font = `700 ${layout.scoreSize}px Fraunces, Georgia, serif`;
  const scoreWidth = ctx.measureText(score).width;
  ctx.beginPath();
  ctx.arc(pad + scoreWidth / 2, layout.scoreY - layout.scoreAscent / 2, Math.max(scoreWidth, layout.scoreAscent) * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = "#C6A15B";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#F4EFE6";
  ctx.fillText(score, pad, layout.scoreY);
  ctx.font = "600 40px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#D9CBB0";
  ctx.fillText("/ 100", pad + scoreWidth + 18, layout.scoreY);
  ctx.font = "500 28px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#D9CBB0";
  ctx.fillText(data.scoreCaption || "Your tee time", pad, layout.scoreY + 42);

  ctx.fillStyle = "#F4EFE6";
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
  ctx.fillStyle = "#D9CBB0";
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
