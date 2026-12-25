import { weekSummary } from "../../../shared/round-brief.js";
import { esc, fmtTimeCourse, scoreToVerdict } from "../../../shared/utils.js";
import { renderFavouriteStar, wireFavouriteStars } from "../components/FavouriteStar.js";
import { renderShareButton, wireShareButtons } from "../components/ShareCourseButton.js";
import { renderPremiumLocks, wirePremiumLocks } from "../components/PremiumLock.js?v=20261005-owner-google";
import { renderFirstRunIntro, renderLoadingMark } from "../components/BrandMark.js";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function renderFavCard(card) {
  const course = card.course;
  const s = card.summary;
  if (!s) {
    return `
      <li>
        <button type="button" class="fw-fav-card" data-course-id="${esc(course.id)}">
          <div class="fw-fav-card-top">
            <strong>${esc(course.name)}</strong>
            ${renderFavouriteStar(true, { courseId: course.id, compact: true })}
          </div>
          <span class="fw-muted">${card.loading ? "Loading weather…" : "Weather unavailable"}</span>
        </button>
      </li>`;
  }

  return `
    <li>
      <button type="button" class="fw-fav-card fw-status-border-${esc(s.status?.key || "playable")}" data-course-id="${esc(course.id)}">
        <div class="fw-fav-card-top">
          <strong>${esc(course.name)}</strong>
          ${renderFavouriteStar(true, { courseId: course.id, compact: true })}
        </div>
        <p class="fw-fav-card-line">
          <span aria-hidden="true">${esc(s.icon || "🌤️")}</span>
          <strong class="fw-status-text-${esc(s.status?.key || "playable")}">${esc(s.verdict || "PLAYABLE")}</strong>
          ${s.score != null ? `<span class="fw-fav-score">${esc(String(s.score))}</span>` : ""}
        </p>
        ${s.notice ? `<p role="status"><strong>${esc(s.notice)}</strong></p>` : ""}
        <p class="fw-fav-card-meta">
          ${s.hint ? `${esc(s.hint)}` : "Check the forecast for this course."}
          ${s.bestTeeTime ? ` · Best tee ${esc(s.bestTeeTime)}` : ""}
        </p>
      </button>
    </li>`;
}

export function renderHomeView(state = {}) {
  const {
    course,
    weatherLoading,
    error,
    verdict,
    selectedTeeTime,
    tzOffset = 0,
    bestDay,
    favouriteCards = [],
    holes = 18,
    isFavourite = false,
    freshness = null,
    weatherIcon = "🌤️",
    showFavourites = true,
  } = state;

  const teeLabel =
    selectedTeeTime && tzOffset != null ? fmtTimeCourse(selectedTeeTime, tzOffset) : null;

  if (!course) {
    return `
      <div class="fw-view fw-view-home fw-home-first-run">
        ${renderFirstRunIntro()}
        ${state.coursesHtml || ""}
        <nav class="fw-region-filters" aria-label="Golf guides"><p><a href="/golf-weather/courses/">UK course forecasts</a> · <a href="/caddie/">Shot Caddie</a> · <a href="/wind/">Wind calculator</a></p></nav>
      </div>`;
  }

  const statusKey = verdict?.status?.key || "risky";
  const verdictWord = verdict?.verdict || scoreToVerdict(verdict?.score) || "";

  return `
    <div class="fw-view fw-view-home">
      <div class="fw-home-greeting">
        <h1 class="fw-home-title">${esc(greeting())}</h1>
      </div>

      <section class="fw-home-primary" aria-label="Your course">
        <div class="fw-home-course-head">
          <div>
            <strong class="fw-home-course-name">${esc(course.name)}</strong>
          </div>
          <div class="fw-home-course-actions">
            ${renderFavouriteStar(isFavourite, { courseId: course.id })}
            ${renderShareButton(course)}
          </div>
        </div>
        ${freshness ? `<p class="fw-freshness">${esc(freshness)}</p>` : ""}
        ${
          weatherLoading
            ? `<div class="fw-home-verdict fw-home-verdict--skeleton">${renderLoadingMark(28)}<div class="fw-skeleton fw-skeleton-line"></div></div>`
            : verdict
              ? `
          <div class="fw-home-verdict">
            <span class="fw-home-emoji" aria-hidden="true">${weatherIcon}</span>
            <div class="fw-home-verdict-body">
              <p class="fw-home-verdict-word fw-status-text-${statusKey}">${esc(verdictWord)}</p>
              <p class="fw-home-score-line">
                <span class="fw-home-score fw-status-text-${statusKey}">${esc(String(verdict.score))}</span>
                <span class="fw-home-score-denom">/ 100</span>
              </p>
              <p class="fw-home-tee-line">${teeLabel ? `${esc(teeLabel)}` : "—"} · ${holes} holes</p>
              <p class="fw-home-message">${esc(verdict.message)}</p>
            </div>
          </div>`
              : `<p class="fw-muted" role="status">${error ? "Forecast unavailable. Open the forecast to try again." : "No round verdict available. Choose a date and tee time in Forecast."}</p>`
        }
        <button type="button" class="fw-btn fw-btn-primary fw-home-cta" data-action="forecast">View forecast</button>
        <button type="button" class="fw-btn fw-btn-ghost" data-action="change-course">Change course</button>
      </section>

      ${
        bestDay
          ? `
        <section class="fw-home-best-week" aria-label="Best golf this week">
          <h2 class="fw-section-title">Best golf this week</h2>
          <button type="button" class="fw-home-best-card" data-action="best-week">
            <span class="fw-home-best-line">
              ${esc(bestDay.dayLabel || "This week")}
              ${bestDay.bestTeeTime ? ` · ${esc(bestDay.bestTeeTime)}` : ""}
              ${bestDay.score != null ? ` · ${esc(String(bestDay.score))}` : ""}
              ${bestDay.verdict ? ` · ${esc(bestDay.verdict)}` : ""}
            </span>
            <span class="fw-home-best-cta">Open recommended tee</span>
          </button>
          ${weekSummary(state.days, state.dayScores)}
        </section>`
          : ""
      }

      ${
        showFavourites
          ? `<section class="fw-home-favs" aria-label="Favourite courses">
        <h2 class="fw-section-title">Favourite courses</h2>
        ${favouriteCards.length ? `<p class="fw-muted">When you open Home, we flag changes of 10 points or more in the best 18-hole score for the same day.</p>` : ""}
        ${
          favouriteCards.length
            ? `<ul class="fw-fav-list">${favouriteCards.map(renderFavCard).join("")}</ul>`
            : `<p class="fw-muted">Star a course from search or the forecast to see where you should play.</p>`
        }
      </section>`
          : ""
      }

      <nav class="fw-region-filters" aria-label="Golf guides"><p><a href="/golf-weather/courses/">UK course forecasts</a> · <a href="/caddie/">Shot Caddie</a> · <a href="/wind/">Wind calculator</a></p></nav>
      ${renderPremiumLocks()}
    </div>`;
}

export function wireHomeView(container, handlers) {
  container?.querySelectorAll("[data-goto]").forEach((el) => {
    el.addEventListener("click", () => handlers.onNavigate?.(el.getAttribute("data-goto")));
  });

  container?.querySelector("[data-action='forecast']")?.addEventListener("click", () => {
    handlers.onGoForecast?.();
  });
  container?.querySelector("[data-action='change-course']")?.addEventListener("click", () => handlers.onNavigate?.("courses"));

  container?.querySelector("[data-action='nearby']")?.addEventListener("click", () => {
    handlers.onNearby?.();
  });

  container?.querySelector("[data-action='best-week']")?.addEventListener("click", () => {
    handlers.onOpenBestWeek?.();
  });

  container?.querySelectorAll("[data-course-id]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (e.target.closest("[data-fav-toggle]")) return;
      handlers.onSelectCourse?.(btn.getAttribute("data-course-id"));
    });
  });

  wireFavouriteStars(container, (id) => handlers.onToggleFavourite?.(id));
  wireShareButtons(container, () => handlers.onShare?.());
  wirePremiumLocks(container, (id) => handlers.onPremium?.(id));
}
