import { esc, fmtTimeCourse, scoreToVerdict } from "../../../shared/utils.js?v=20270101-search-1";
import { iconMatchingVerdict, renderWeatherGlyph, teeScoreCaption } from "../../../shared/presentation.js?v=20270101-search-1";
import { renderFavouriteStar, wireFavouriteStars } from "../components/FavouriteStar.js?v=20270101-search-1";
import { renderShareButton, wireShareButtons } from "../components/ShareCourseButton.js?v=20270101-search-1";
import { renderPremiumLocks, wirePremiumLocks } from "../components/PremiumLock.js?v=20270101-search-1";
import { renderFirstRunIntro, renderLoadingMark } from "../components/BrandMark.js?v=20270101-search-1";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function renderHowItWorks(state = {}) {
  if (state.hasFavourite) {
    return `
      <section class="fw-how-it-works is-short" aria-label="How it works">
        <p>Pick a course, pick a tee time, get your Playability Score.</p>
      </section>`;
  }
  return `
    <section class="fw-how-it-works" aria-label="How it works">
      <h2 class="fw-section-title">How it works</h2>
      <ol class="fw-how-steps">
        <li><strong>Pick a course</strong><span>Search by name or use Courses near me.</span></li>
        <li><strong>Pick a tee time</strong><span>Choose the day and time you plan to play.</span></li>
        <li><strong>Get your score</strong><span>See the Playability Score for the whole round.</span></li>
      </ol>
      <article class="fw-sample-score" aria-label="Sample score card">
        <p class="fw-sample-kicker">Sample score card</p>
        <p class="fw-sample-course">Sample golf course</p>
        <p class="fw-sample-meta">Saturday · Tee time 09:30</p>
        <p class="fw-sample-scoreline"><strong>82</strong> / 100 · Good</p>
        <p class="fw-sample-best">Best window 09:30 · drier and lighter wind</p>
        <p class="fw-sample-note">This is an example, not a live forecast.</p>
      </article>
    </section>`;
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
          ${renderWeatherGlyph(s.icon || "🌤️", "fw-fav-weather-icon")}
          <strong class="fw-status-text-${esc(s.status?.key || "playable")}">${esc(s.verdict || "PLAYABLE")}</strong>
          ${s.score != null ? `<span class="fw-fav-score">${esc(String(s.score))}</span>` : ""}
        </p>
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
    dateLabel = "",
    verdictReason = "",
  } = state;

  const teeLabel =
    selectedTeeTime && tzOffset != null ? fmtTimeCourse(selectedTeeTime, tzOffset) : null;

  if (!course) {
    return `
      <div class="fw-view fw-view-home fw-home-first-run">
        <section class="fw-first-visit-hero" aria-label="What FairwayWeather does">
          <p class="fw-search-eyebrow">FAIRWAYWEATHER · GOLF WEATHER, SCORED</p>
          <h1 class="fw-first-visit-kicker">Know before you tee.</h1>
          <p class="fw-first-visit-copy">Search your course, pick your tee time, get a clear playability score for your round.</p>
          ${state.coursesHtml || ""}
          <p class="fw-search-trust">Playability Score · Best tee-time window · What to wear</p>
        </section>
        ${renderHowItWorks(state)}
      </div>`;
  }

  const statusKey = verdict?.status?.key || "risky";
  const verdictWord = verdict?.verdict || scoreToVerdict(verdict?.score) || "";
  const homeIcon = iconMatchingVerdict({ weatherIcon, verdict });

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
            : Number.isFinite(verdict?.score)
              ? `
          <div class="fw-home-verdict">
            ${renderWeatherGlyph(homeIcon, "fw-home-weather-icon")}
            <div class="fw-home-verdict-body">
              <p class="fw-home-verdict-word fw-status-text-${statusKey}">${esc(verdictWord)}</p>
              <p class="fw-home-score-line">
                <span class="fw-home-score fw-status-text-${statusKey}">${esc(String(verdict.score))}</span>
                <span class="fw-home-score-denom">/ 100</span>
              </p>
              <p class="fw-home-score-caption">${esc(teeScoreCaption())}</p>
              <p class="fw-home-tee-line">${dateLabel ? `${esc(dateLabel)} · ` : ""}${teeLabel ? `${esc(teeLabel)}` : "—"} · ${holes} holes</p>
              <p class="fw-home-message">${esc(verdictReason || verdict.message)}</p>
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
              ${bestDay.bestWindowLabel || bestDay.bestTeeTime ? ` · ${esc(bestDay.bestWindowLabel || bestDay.bestTeeTime)}` : ""}
              ${bestDay.score != null ? ` · ${esc(String(bestDay.score))}` : ""}
              ${bestDay.verdict ? ` · ${esc(bestDay.verdict)}` : ""}
            </span>
            ${bestDay.bestReason ? `<span class="fw-home-best-reason">${esc(bestDay.bestReason)}</span>` : ""}
            <span class="fw-home-best-cta">Open recommended tee</span>
          </button>
        </section>`
          : ""
      }

      ${
        showFavourites
          ? `<section class="fw-home-favs" aria-label="Favourite courses">
        <h2 class="fw-section-title">Favourite courses</h2>
        ${
          favouriteCards.length
            ? `<ul class="fw-fav-list">${favouriteCards.map(renderFavCard).join("")}</ul>`
            : `<p class="fw-muted">Star a course from search or the forecast to see where you should play.</p>`
        }
      </section>`
          : ""
      }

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
  container?.querySelector("#fwFindCourseCta")?.addEventListener("click", (event) => {
    event.preventDefault();
    container.querySelector("#fwCourseSearch")?.focus();
  });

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
