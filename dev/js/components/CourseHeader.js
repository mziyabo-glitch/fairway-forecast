import { esc } from "../../../shared/utils.js?v=20261231-cache-fix-1";
import { renderFavouriteStar, wireFavouriteStars } from "./FavouriteStar.js?v=20261231-cache-fix-1";
import { renderShellMark, renderWordmark } from "./BrandMark.js?v=20261231-cache-fix-1";
import { renderShareButton, wireShareButtons } from "./ShareCourseButton.js?v=20261231-cache-fix-1";

export function renderCourseHeader(course, { onChange, isFavourite = false, showMore = false, showFavourite = true } = {}) {
  const location = course
    ? course.location ||
      [course.city, course.state, course.country].filter(Boolean).join(", ") ||
      "Location unavailable"
    : "";

  return `
    <div class="fw-course-header ${course ? "fw-course-header--has-course" : "fw-course-header--brand"}">
      <div class="fw-course-header-identity">
        ${renderShellMark(32)}
        <div class="fw-course-header-text">
          <p class="fw-shell-wordmark">${renderWordmark()}</p>
          ${
            course
              ? `<h1 class="fw-course-name" title="${esc(course.name)}">${esc(course.name)}</h1>
                 <p class="fw-course-location">${esc(location)}</p>`
              : ""
          }
        </div>
      </div>
      ${
        course || showMore
          ? `<div class="fw-course-header-actions">
        ${course && showFavourite ? renderFavouriteStar(isFavourite, { courseId: course.id }) : ""}
        ${course ? renderShareButton(course) : ""}
        ${
          course && onChange
            ? `<button type="button" class="fw-btn-text fw-header-icon-btn fw-change-course-btn" id="fwChangeCourse" aria-label="Change course">
                <i data-lucide="map-pin" aria-hidden="true"></i>
                <span class="fw-header-action-label">Change course</span>
              </button>`
            : ""
        }
        ${showMore ? `<button type="button" class="fw-btn-text fw-more-btn fw-header-icon-btn" id="fwMoreBtn" aria-haspopup="dialog" aria-label="More">
                <i data-lucide="ellipsis" aria-hidden="true"></i>
                <span class="fw-header-action-label">More</span>
              </button>` : ""}
      </div>`
          : ""
      }
    </div>`;
}

export function mountCourseHeader(container, course, handlers = {}) {
  if (!container) return;
  container.innerHTML = renderCourseHeader(course, handlers);
  document.getElementById("fwChangeCourse")?.addEventListener("click", () => {
    handlers.onChange?.();
  });
  wireFavouriteStars(container, () => handlers.onToggleFavourite?.(course));
  wireShareButtons(container, () => handlers.onShare?.());
  document.getElementById("fwMoreBtn")?.addEventListener("click", () => handlers.onMore?.());
}
