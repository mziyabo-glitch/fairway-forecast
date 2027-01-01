import {
  renderAppShell,
  wireBottomNav,
  setActiveTab,
  wireSheet,
} from "./components/AppShell.js?v=20270101-affiliate-1";
import { mountCourseHeader } from "./components/CourseHeader.js?v=20270101-affiliate-1";
import { renderPremiumLocks, renderPremiumSheet } from "./components/PremiumLock.js?v=20270101-affiliate-1";
import { renderForecastView, wireForecastView } from "./views/ForecastView.js?v=20270101-affiliate-1";
import {
  renderShotCaddieView,
  renderShotResult,
  wireShotCaddieView,
  formatWindLine,
  formatAimLine,
} from "./views/ShotCaddieView.js?v=20270101-affiliate-1";
import {
  renderWindCaddieView,
  wireWindCaddieView,
  windBriefingFromApp,
} from "./views/WindCaddieView.js?v=20270101-affiliate-1";
import { createShotCompass } from "./shot-compass.js?v=20270101-affiliate-1";
import { updateShotWindDial } from "./shot-wind-dial.js?v=20270101-affiliate-1";
import {
  windArrowRelativeToShot,
  windRelativeToShot,
  wrapBearing,
} from "../../shared/wind-caddie.js?v=20270101-affiliate-1";
import { windOnShotFromRelative } from "../../shared/plays-like.js?v=20270101-affiliate-1";
import { renderHomeView, wireHomeView } from "./views/HomeView.js?v=20270101-affiliate-1";
import { renderCoursesView, wireCoursesView } from "./views/CoursesView.js?v=20270101-affiliate-1";
import { renderRoundsView, wireRoundsView } from "./views/RoundsView.js?v=20270101-affiliate-1";
import { renderAlertsView, wireAlerts } from "./views/AlertsView.js?v=20270101-affiliate-1";
import { renderSocietyView, wireSocietyView } from "./views/SocietyView.js?v=20270101-affiliate-1";
import { renderAccountView, wireAccountView } from "./views/AccountView.js?v=20270101-affiliate-1";
import { renderSettingsView, wireSettingsView } from "./views/SettingsView.js?v=20270101-affiliate-1";
import { tabFromPath, syncHistory, wireHistory } from "./router.js?v=20270101-affiliate-1";
import { featureOn, isAdvancedDev } from "./features/gates.js?v=20270101-affiliate-1";
import { closeSheet, openSheet } from "./components/AppShell.js?v=20270101-affiliate-1";
import { renderMoreMenu } from "./components/MoreMenu.js?v=20270101-affiliate-1";
import { CONTACT_MAILTO, FACEBOOK_URL, INSTAGRAM_URL, YOUTUBE_URL } from "./components/SiteFooter.js?v=20270101-affiliate-1";
import { renderSoftGate, wireSoftGate } from "./components/SoftGate.js?v=20270101-affiliate-1";
import { renderExtendedOutlook } from "./components/ExtendedOutlook.js?v=20270101-affiliate-1";
import { loadRadarFoundation, renderRadarPanel } from "./components/RadarPanel.js?v=20270101-affiliate-1";
import { buildExtendedOutlook } from "./outlook/extendedOutlook.js?v=20270101-affiliate-1";
import { generateSocietySlots } from "./society/societySlots.js?v=20270101-affiliate-1";
import { compareRoundWeather, suppressDuplicateAlerts } from "./alerts/compareRoundWeather.js?v=20270101-affiliate-1";
import { getSeenFingerprints, rememberSeenFingerprint } from "./alerts/alertStore.js?v=20270101-affiliate-1";
import { createNotificationAdapter } from "./alerts/notificationAdapter.js?v=20270101-affiliate-1";
import {
  canAccess,
  FREE_SAVED_ROUND_LIMIT,
  getEntitlementTier,
  setEntitlementTier,
} from "./entitlements/entitlements.js?v=20270101-affiliate-1";
import { devFeatures } from "./config/devFeatures.js?v=20270101-affiliate-1";
import { selectSponsoredPlacement } from "./monetisation/placement.js?v=20270101-affiliate-1";
import { renderAdsenseSlot, renderSponsoredGolfCard, wireSponsoredGolfCards } from "./monetisation/SponsoredGolfCard.js?v=20270101-affiliate-1";
import { DevAnalyticsEvents, trackDevEvent } from "./analytics/analytics.js?v=20270101-affiliate-1";
import { renderEveningPractice } from "./components/EveningPractice.js?v=20270101-affiliate-1";
import { loadDevDaylightSeries } from "./daylight/daylightRequest.js?v=20270101-affiliate-1";
import {
  buildPracticePlan,
  courseTodayKey,
  eveningFocusFrom,
  focusEveningHours,
  normalizePracticeHoles,
} from "./daylight/eveningPractice.js?v=20270101-affiliate-1";
import { golferPreferencesWereSet, loadGolferPreferences, saveGolferPreferences } from "./preferences/golferPreferences.js?v=20270101-affiliate-1";
import {
  anyPlayableScore,
  clothingAdvice,
  iconMatchingVerdict,
  shareCardCopy,
  weatherIconForConditions,
} from "../../shared/presentation.js?v=20270101-affiliate-1";
import { loadDevGroundSignals } from "./ground/groundRequest.js?v=20270101-affiliate-1";
import { buildForecastDimensions } from "./dimensions/forecastDimensions.js?v=20270101-affiliate-1";
import { renderForecastDimensions } from "./components/ForecastDimensions.js?v=20270101-affiliate-1";
import { applyRoundEdit } from "./rounds/editRound.js?v=20270101-affiliate-1";
import { forgetRoundWeather, getRoundWeatherPair, recordRoundWeather } from "./rounds/roundWeatherHistory.js?v=20270101-affiliate-1";
import { CourseService } from "../../shared/course-service.js?v=20270101-affiliate-1";
import {
  PersistenceService,
  createLastKnownForecast,
  favKey,
  normalizeCourse,
  sameRoundPlan,
} from "../../shared/persistence.js?v=20270101-affiliate-1";
import { encodeCourseParam, readCourseParam, shareCourseLink, buildCourseShare } from "../../shared/course-share.js?v=20270101-affiliate-1";
import { showShareCopied } from "./components/ShareCourseButton.js?v=20270101-affiliate-1";
import { canvasToPngFile, drawScoreCard, waitForShareFonts } from "../../shared/score-card.js?v=20270101-affiliate-1";
import { renderShareScoreSheet } from "./components/ShareScoreSheet.js?v=20270101-affiliate-1";
import {
  fetchWeather,
  normalizeWeather,
  getWeatherMeta,
  formatForecastFreshness,
} from "../../shared/weather-service.js?v=20270101-affiliate-1";
import {
  getAvailableDates,
  getValidTeeTimesForDate,
  getRoundDurationHours,
  computeGolfVerdict,
  calculateDayScore,
  analyzeRainDuringRound,
  getImpactCards,
  findBetterTeeTime,
  findNearestValidTime,
  getDefaultTeeTime,
  todayTeeNote,
  getBestDayThisWeek,
  getWindowData,
  summarizeCoursePlayability,
  isMaterialTeeShift,
} from "../../shared/forecast-engine.js?v=20270101-affiliate-1";
import { weatherIdToIcon, scoreToVerdict, fmtTimeCourse } from "../../shared/utils.js?v=20270101-affiliate-1";
import { formatRadiusLabel } from "../../shared/geo.js?v=20270101-affiliate-1";
import { track, AnalyticsEvents } from "../../shared/analytics.js?v=20270101-affiliate-1";
import { noteShotCaddieOpened, trackShotCaddieEvent, ShotCaddieEvents } from "../../shared/shot-caddie-analytics.js?v=20270101-affiliate-1";
import { shotConditionsFromForecast, recommendShot, activeShotHour } from "../../shared/shot-recommendation.js?v=20270101-affiliate-1";
import {
  loadShotClubs,
  saveShotClubs,
  setShotClubCarry,
  setShotClubUnits,
  loadShotSetup,
  saveShotSetup,
} from "../../shared/shot-clubs.js?v=20270101-affiliate-1";

const APP = window.APP_CONFIG || {};
const FAV_FETCH_LIMIT = 5;

function defaultDateKey() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function courseElevationM(course) {
  if (course?.elevation == null || course.elevation === "") return null;
  const n = Number(course.elevation);
  return Number.isFinite(n) ? n : null;
}

function firstWetHour(analysis) {
  const wet = (analysis?.hours || []).find((hour) => hour.rainfallMm >= 0.2 || hour.probability >= 50);
  return wet?.dt ?? null;
}

export class FairwayApp {
  constructor() {
    this.apiBase = APP.WORKER_BASE_URL || "";
    this.units = APP.DEFAULT_UNITS || "metric";
    this.activeTab = tabFromPath();
    this.persistence = new PersistenceService();
    this.courseService = new CourseService({
      datasetBasePath: APP.DATASET_BASE_PATH || "/data/courses",
      defaultCountry: APP.DEFAULT_COUNTRY || "gb",
      persistence: this.persistence,
    });

    this.selectedCourse = null;
    this.sharedCourseParam = "";
    this.sharedCourseMissing = false;
    this.norm = null;
    this.weatherMeta = null;
    this.weatherLoading = false;
    this.weatherRequestId = 0;
    this.error = null;

    this.holes = this.persistence.getHolesPreference();
    this.selectedDateKey = null;
    this.selectedTeeTime = null;
    this.preferBestTee = false;
    this.dayScores = {};

    this.searchQuery = "";
    this.searchResults = [];
    this.searchLoading = false;
    this.searchError = null;
    this.searchRequestId = 0;
    this.usStates = [];

    this.nearbyResults = [];
    this.nearbyLoading = false;
    this.nearbyError = null;

    this.favouriteSummaries = new Map();
    this.favouriteLoading = false;
    this.roundSummaries = new Map();
    this.roundLoading = false;
    this.hourlyExpanded = false;
    this.roundJustSaved = false;
    this.openedRoundId = null;
    this.pendingRoundTee = null;
    this.teeAdjusted = null;
    this.homeViewed = false;
    this.shotTarget = "";
    this.shotPanel = /(?:^|\/)wind\/?$/i.test(location.pathname || "") ? "wind" : "hub";
    this.shotBag = null;
    this.shotSetup = null;
    this.shotVisitOpen = false;
    this.shotDistanceTracked = "";
    this.shotRecSig = "";
    this.shotCompass = null;
    this.shotCompassStatus = "";
    this.shotCompassStarted = false;
    this.shotWindManual = false;
    this.shotGpsRequested = false;
    this.editingRoundId = null;
    this.roundLimitNote = "";
    this.roundAlerts = [];
    this.alertsLocked = false;
    this.outlookTracked = false;
    this.radarTracked = false;
    this.sponsorTracked = false;
    this.practiceHoles = 9;
    this.daylightSeries = [];
    this.eveningTracked = false;
    this.groundSignals = null;
    this.societyForm = {
      courseId: "",
      date: defaultDateKey(),
      firstTee: "08:00",
      interval: 10,
      groups: 8,
      players: 4,
    };
    this.societyResult = null;
    this.societyError = null;
    this.societyLoading = false;
    this.notifications = createNotificationAdapter({ mode: "in_app_only" });
  }

  async init() {
    const root = document.getElementById("app");
    if (!root) return;

    try {
      this.sharedCourseParam = readCourseParam(location.search);
    } catch {
      this.sharedCourseParam = "";
    }

    const restorePath = sessionStorage.getItem("fwDevRestorePath");
    if (restorePath) {
      sessionStorage.removeItem("fwDevRestorePath");
      try {
        const tab = tabFromPath(restorePath);
        history.replaceState({ tab }, "", restorePath);
        this.activeTab = tab;
      } catch {
        /* ignore invalid restore paths */
      }
    }

    this.registerPwa();

    if (!document.getElementById("fwMain")) {
      root.innerHTML = renderAppShell(this.activeTab);
    }
    if (!document.getElementById("fwSheet") || !document.getElementById("fwSheetBackdrop")) {
      root.insertAdjacentHTML(
        "beforeend",
        `<div id="fwSheetBackdrop" class="fw-sheet-backdrop" hidden></div>
        <div id="fwSheet" class="fw-sheet" role="dialog" aria-modal="true" aria-labelledby="fwSheetTitle" hidden>
          <div class="fw-sheet-handle" aria-hidden="true"></div>
          <div class="fw-sheet-header">
            <h2 id="fwSheetTitle" class="fw-sheet-title"></h2>
            <button type="button" id="fwSheetClose" class="fw-sheet-close" aria-label="Close dialog">×</button>
          </div>
          <div id="fwSheetBody" class="fw-sheet-body"></div>
        </div>`
      );
    }
    const bootCourseName = document.documentElement.getAttribute("data-boot-course-name");
    const bootCourseEl = document.getElementById("fwBootCourseName");
    if (bootCourseName && bootCourseEl) bootCourseEl.textContent = bootCourseName;
    wireSheet();
    document.getElementById("fwMoreBtn")?.addEventListener("click", () => this.openMore());
    wireBottomNav((tab) => this.navigate(tab));
    wireHistory((tab) => this.navigate(tab, { history: false }));

    try {
      await this.courseService.loadCatalog();
      this.usStates = await this.courseService.loadUsStates();
      await this.courseService.refreshDataset();
    } catch (err) {
      console.warn("[Fairway Rebuild] Init warning:", err);
    }

    if (this.sharedCourseParam) {
      try {
        const shared = await this.courseService.openSharedCourse(this.sharedCourseParam);
        if (shared?.id) {
          await this.selectCourse(shared, { source: "share" });
        } else {
          this.sharedCourseMissing = true;
        }
      } catch (err) {
        console.warn("[Fairway Rebuild] Shared course warning:", err);
        this.sharedCourseMissing = true;
      }
    }

    if (!this.selectedCourse && !this.sharedCourseMissing) {
      const lastCourse = this.persistence.getLastCourse();
      if (lastCourse && (lastCourse.id || lastCourse.lat != null)) {
        this.selectedCourse = this.withDataset(lastCourse);
        const pref = this.persistence.getTeeTimePreference();
        if (pref.dateKey) this.selectedDateKey = pref.dateKey;
        await this.loadWeather({ silent: false });
      }
    }

    if (this.sharedCourseMissing) {
      this.selectedCourse = null;
      this.activeTab = "home";
      syncHistory("home", { replace: true, course: this.sharedCourseParam });
    }

    if (this.activeTab === "forecast" && !this.selectedCourse) {
      this.activeTab = "home";
    }
    if (this.activeTab === "caddie" && /(?:^|\/)wind\/?$/i.test(location.pathname || "")) {
      this.shotPanel = "wind";
    }

    const earlySearch = document.getElementById("fwCourseSearch")?.value?.trim();
    if (earlySearch) {
      this.searchQuery = earlySearch;
      this.searchResults = this.courseService.search(earlySearch);
    }

    this.render();
    document.documentElement.removeAttribute("data-home-boot");
    this.maybeTrackHome();
    this.loadFavouriteSummaries();
    if (this.activeTab === "rounds") this.loadRoundSummaries();
    if (this.activeTab === "forecast") track(AnalyticsEvents.FORECAST_VIEWED);
    if (this.activeTab === "caddie") this.markShotCaddieVisit();
  }

  registerPwa() {
    if (!("serviceWorker" in navigator)) return;
    const onDev = /\/dev(?:\/|$)/i.test(location.pathname || "");
    if (!onDev) {
      const hadController = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          Promise.all(
            registrations
              .filter((registration) => new URL(registration.scope).pathname === "/")
              .map((registration) => registration.unregister())
          )
        )
        .then(() => {
          if (!hadController) return;
          const key = "fw-production-worker-retired";
          if (sessionStorage.getItem(key) === "1") return;
          sessionStorage.setItem(key, "1");
          location.reload();
        })
        .catch(() => {
          /* best-effort cleanup of the retired production worker */
        });
      return;
    }

    navigator.serviceWorker
      .register("/dev/sw.js", { scope: "/dev/", updateViaCache: "none" })
      .then((registration) => registration.update())
      .catch(() => {
        /* optional */
      });
  }

  navigate(tab, { history = true } = {}) {
    if (tab === "forecast" && !this.selectedCourse) {
      tab = "home";
    }
    if (tab !== "caddie") {
      this.shotVisitOpen = false;
      this.stopShotCompass();
      this.shotCompassStarted = false;
    }
    this.activeTab = tab;
    if (tab === "caddie") this.shotPanel = "hub";
    if (history) {
      const course = tab === "forecast" ? this.shareParam() : this.sharedCourseMissing ? this.sharedCourseParam : "";
      syncHistory(tab, { course: course || undefined });
    }
    setActiveTab(this.activeTab);
    this.roundJustSaved = false;
    this.render();
    window.scrollTo(0, 0);
    document.getElementById("fwMain")?.scrollTo?.(0, 0);
    document.getElementById("fwMain")?.focus({ preventScroll: true });
    if (tab === "home") this.maybeTrackHome();
    if (tab === "forecast") track(AnalyticsEvents.FORECAST_VIEWED);
    if (tab === "home") this.loadFavouriteSummaries();
    if (tab === "rounds") this.loadRoundSummaries();
    if (isAdvancedDev() && tab === "alerts") trackDevEvent(DevAnalyticsEvents.ALERT_VIEWED);
    if (isAdvancedDev() && tab === "settings") trackDevEvent(DevAnalyticsEvents.SETTINGS_VIEWED);
    if (isAdvancedDev() && tab === "account") trackDevEvent(DevAnalyticsEvents.ACCOUNT_VIEWED);
    if (tab === "caddie") this.markShotCaddieVisit();
  }

  maybeTrackHome() {
    if (this.activeTab !== "home") return;
    if (this.homeViewed) return;
    this.homeViewed = true;
    track(AnalyticsEvents.HOME_VIEWED, { hasCourse: Boolean(this.selectedCourse) });
  }

  resolveCourse(courseId) {
    if (!courseId) return null;
    const pools = [
      this.searchResults,
      this.nearbyResults,
      this.persistence.getFavourites(),
      this.persistence.getRecentCourses(),
      this.selectedCourse ? [this.selectedCourse] : [],
      this.persistence.getSavedRounds().map((r) => r.course),
    ];
    for (const list of pools) {
      const found = (list || []).find((c) => c && (c.id === courseId || favKey(c) === `id:${courseId}`));
      if (found) return found;
    }
    return null;
  }

  withDataset(course) {
    if (!course) return course;
    const fromCourse = String(course.datasetCountry || course.country || "").toLowerCase();
    const country = /^[a-z]{2}$/.test(fromCourse)
      ? fromCourse
      : String(this.courseService.getCountry() || "").toLowerCase();
    let state = String(course.datasetState || "");
    if (!state && country === "us" && this.courseService.getCountry() === "us") {
      state = this.courseService.getState();
    }
    return normalizeCourse({ ...course, datasetCountry: country, datasetState: state });
  }

  shareParam(course = this.selectedCourse) {
    if (!course?.id) return "";
    return encodeCourseParam({
      id: course.id,
      country: course.datasetCountry || course.country,
      state: course.datasetState || "",
    });
  }

  sharePayload() {
    const course = this.selectedCourse;
    if (!course?.id) return null;
    return buildCourseShare({
      id: course.id,
      name: course.name,
      country: course.datasetCountry || course.country,
      state: course.datasetState || "",
    });
  }

  shareCardData() {
    const forecast = this.getForecastState();
    const day = forecast.dayScores?.[this.selectedDateKey] || {};
    return shareCardCopy({
      courseName: this.selectedCourse?.name || "Golf course",
      dateKey: this.selectedDateKey,
      dateLabel: forecast.days?.find((item) => item.dateKey === this.selectedDateKey)?.dateLabel,
      teeTime: this.selectedTeeTime ? fmtTimeCourse(this.selectedTeeTime, forecast.tzOffset) : "",
      score: forecast.verdict?.score,
      verdict: forecast.verdict?.verdict || forecast.verdict?.label,
      reason: forecast.verdict?.message || day.bestReason || "",
      bestWindow: day.bestWindowLabel || day.bestTeeTime || "",
      bestScore: day.bestScore ?? day.score,
    });
  }

  canShareCardFiles() {
    try {
      if (typeof navigator === "undefined" || typeof navigator.share !== "function" || typeof navigator.canShare !== "function") {
        return false;
      }
      const file = new File(["x"], "fairwayweather-score.png", { type: "image/png" });
      const payload = this.sharePayload();
      return Boolean(
        navigator.canShare({ files: [file], title: payload?.title, text: payload?.text, url: payload?.url }) ||
          navigator.canShare({ files: [file] })
      );
    } catch {
      return false;
    }
  }

  shareDataForFile(file) {
    const payload = this.sharePayload();
    if (!file || !payload) return null;
    const full = { files: [file], title: payload.title, text: payload.text, url: payload.url };
    try {
      if (navigator.canShare?.(full)) return full;
      if (navigator.canShare?.({ files: [file] })) return { files: [file] };
    } catch {
      return null;
    }
    return null;
  }

  async renderSharePreview(sizeKey = "post", canvas = document.getElementById("fwShareCanvas")) {
    if (!canvas) return null;
    await waitForShareFonts();
    drawScoreCard(canvas, this.shareCardData(), sizeKey);
    return canvas;
  }

  async onShareCourse() {
    const course = this.selectedCourse;
    if (!course?.id) return;
    this.shareOpenId = (this.shareOpenId || 0) + 1;
    const openId = this.shareOpenId;
    const canShareFiles = this.canShareCardFiles();
    openSheet("Share score", renderShareScoreSheet({ courseName: course.name, canShareFiles }), document.querySelector("[data-action='share-course']"));
    let sizeKey = "post";
    let shareFile = null;
    let prepareSeq = 0;
    let prepareQueue = Promise.resolve();
    const nativeBtn = document.getElementById("fwShareNative");
    const downloadBtn = document.getElementById("fwShareDownload");
    const status = document.getElementById("fwShareStatus");
    if (nativeBtn) nativeBtn.disabled = true;
    if (downloadBtn) downloadBtn.disabled = true;

    const prepare = () => {
      const seq = ++prepareSeq;
      const requestedSize = sizeKey;
      shareFile = null;
      if (nativeBtn) nativeBtn.disabled = true;
      if (downloadBtn) downloadBtn.disabled = true;
      prepareQueue = prepareQueue.catch(() => {}).then(async () => {
        if (openId !== this.shareOpenId || seq !== prepareSeq) return null;
        const canvas = document.createElement("canvas");
        await this.renderSharePreview(requestedSize, canvas);
        if (openId !== this.shareOpenId || seq !== prepareSeq) return null;
        const preview = document.getElementById("fwShareCanvas");
        if (preview) {
          preview.width = canvas.width;
          preview.height = canvas.height;
          preview.getContext("2d")?.drawImage(canvas, 0, 0);
        }
        const file = await canvasToPngFile(canvas, `fairwayweather-${requestedSize}.png`);
        if (openId !== this.shareOpenId || seq !== prepareSeq) return null;
        shareFile = file;
        if (nativeBtn) nativeBtn.disabled = false;
        if (downloadBtn) downloadBtn.disabled = false;
        return file;
      });
      return prepareQueue;
    };

    document.querySelectorAll("[data-share-size]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (openId !== this.shareOpenId) return;
        sizeKey = btn.getAttribute("data-share-size") === "story" ? "story" : "post";
        document.querySelectorAll("[data-share-size]").forEach((other) => {
          other.classList.toggle("is-selected", other === btn);
          other.classList.toggle("fw-btn-secondary", other === btn);
          other.classList.toggle("fw-btn-ghost", other !== btn);
        });
        await prepare();
      });
    });

    downloadBtn?.addEventListener("click", async () => {
      if (openId !== this.shareOpenId) return;
      const file = shareFile || (await prepareQueue);
      if (!file) {
        if (status) status.textContent = "Could not create the image.";
        return;
      }
      const href = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = href;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(href), 1500);
      if (status) status.textContent = "Image downloaded.";
    });

    document.getElementById("fwShareCopy")?.addEventListener("click", async () => {
      if (openId !== this.shareOpenId) return;
      const result = await shareCourseLink(
        {
          id: course.id,
          name: course.name,
          country: course.datasetCountry || course.country,
          state: course.datasetState || "",
        },
        { share: null }
      );
      if (status) status.textContent = result.method === "copy" ? "Link copied." : "Could not copy the link.";
      if (result.method === "copy") showShareCopied(document);
    });

    nativeBtn?.addEventListener("click", () => {
      if (openId !== this.shareOpenId) return;
      const data = this.shareDataForFile(shareFile);
      if (!data) {
        if (status) status.textContent = "Sharing is unavailable. Download the image or copy the link.";
        return;
      }
      navigator.share(data).then(
        () => {
          if (status) status.textContent = "Shared.";
        },
        (err) => {
          if (err?.name === "AbortError") return;
          if (status) status.textContent = "Sharing is unavailable. Download the image or copy the link.";
        }
      );
    });

    await prepare();
  }

  async selectCourse(courseOrId, { source = "search" } = {}) {
    const resolved =
      typeof courseOrId === "object" && courseOrId ? courseOrId : this.resolveCourse(courseOrId);
    if (!resolved) return;
    const course = this.withDataset(resolved);

    this.clearRoundWeather();
    this.sharedCourseMissing = false;
    this.selectedCourse = course;
    this.selectedTeeTime = null;
    this.selectedDateKey = null;
    this.preferBestTee = true;
    this.persistence.saveLastCourse(course);
    this.daylightSeries = [];
    this.eveningTracked = false;
    this.groundSignals = null;
    this.error = null;
    this.openedRoundId = null;
    this.pendingRoundTee = null;
    this.teeAdjusted = null;
    this.roundJustSaved = false;
    track(AnalyticsEvents.COURSE_SELECTED, { source, name: course.name });
    this.navigate("forecast");
    await this.loadWeather();
  }

  toggleFavourite(courseOrId) {
    const course =
      typeof courseOrId === "object" && courseOrId ? courseOrId : this.resolveCourse(courseOrId);
    if (!course) return;
    const nowFav = this.persistence.toggleFavourite(course);
    track(nowFav ? AnalyticsEvents.COURSE_FAVOURITED : AnalyticsEvents.COURSE_UNFAVOURITED, {
      name: course.name,
    });
    this.render();
    if (nowFav) this.loadFavouriteSummaries();
  }

  clearRoundWeather() {
    this.weatherRequestId++;
    this.norm = null;
    this.weatherMeta = null;
    this.dayScores = {};
    this.daylightSeries = [];
    this.groundSignals = null;
    this.error = null;
    this.weatherLoading = true;
  }

  async loadWeather({ silent = false } = {}) {
    if (!this.selectedCourse) return;

    const course = this.selectedCourse;
    this.clearRoundWeather();
    const requestId = this.weatherRequestId;
    if (!silent) this.error = null;
    this.render();

    try {
      const raw = await fetchWeather(
        this.apiBase,
        course.lat,
        course.lon,
        this.units
      );
      if (requestId !== this.weatherRequestId) return;
      this.weatherMeta = getWeatherMeta(raw);
      this.norm = normalizeWeather(raw);
      this.initForecastState();
      if (isAdvancedDev() && featureOn("eveningPractice")) {
        await this.ensureDaylight(requestId);
      }
      if (requestId !== this.weatherRequestId) return;
      if (isAdvancedDev() && featureOn("groundConditionRisk")) {
        await this.ensureGround(requestId);
      } else {
        this.groundSignals = null;
      }
      if (requestId !== this.weatherRequestId) return;
      if (this.openedRoundId) {
        const forecast = this.getForecastState();
        this.persistence.updateRoundForecast(
          this.openedRoundId,
          createLastKnownForecast(forecast.verdict, this.weatherMeta?.fetchedAt)
        );
      }
    } catch (err) {
      if (requestId !== this.weatherRequestId) return;
      this.error = err.message || "Could not load weather forecast.";
      this.norm = null;
      this.weatherMeta = null;
      this.groundSignals = null;
    } finally {
      if (requestId === this.weatherRequestId) {
        this.weatherLoading = false;
        this.render();
        if (typeof lucide !== "undefined") lucide.createIcons();
      }
    }
  }

  initForecastState() {
    const windowHours = getRoundDurationHours(this.holes);
    const dates = getAvailableDates(this.norm, windowHours);
    const pref = this.persistence.getTeeTimePreference();
    const tzOffset = this.norm?.timezoneOffset || 0;
    const restoringRound = Boolean(this.openedRoundId && this.pendingRoundTee);

    let dateInfo = dates.find((d) => d.dateKey === this.selectedDateKey);
    if (!restoringRound) {
      dateInfo =
        dates.find((d) => d.dateKey === this.selectedDateKey && d.hasValidTimes) ||
        dates.find((d) => d.dateKey === pref.dateKey && d.hasValidTimes) ||
        dates.find((d) => d.hasValidTimes) ||
        dates[0];
    }

    if (dateInfo) {
      this.selectedDateKey = dateInfo.dateKey;
      const teeTimes = getValidTeeTimesForDate(dateInfo.date, this.norm, windowHours);
      const requested = this.preferBestTee
        ? this.pendingRoundTee || null
        : this.pendingRoundTee || this.selectedTeeTime || pref.teeTime;
      this.preferBestTee = false;
      const exact = requested && teeTimes.some((t) => t.value === requested);
      const dayBest = calculateDayScore(
        this.norm,
        dateInfo.date,
        this.units,
        windowHours,
        this.courseService.getCountry()
      );

      if (exact) {
        this.selectedTeeTime = requested;
        if (restoringRound) this.teeAdjusted = null;
      } else if (teeTimes.length) {
        const nearest = !requested
          ? dayBest.bestTeeTimeUnix || getDefaultTeeTime(dateInfo.date, this.norm, windowHours)
          : findNearestValidTime(teeTimes, requested, tzOffset);
        this.selectedTeeTime = nearest;
        if (restoringRound) {
          const material = isMaterialTeeShift(requested, nearest, tzOffset);
          this.teeAdjusted = {
            requested,
            actual: nearest,
            material,
            sameDay: true,
          };
        }
      } else {
        this.selectedTeeTime = getDefaultTeeTime(dateInfo.date, this.norm, windowHours);
        if (restoringRound) {
          this.teeAdjusted = { requested, actual: this.selectedTeeTime, material: true, sameDay: true };
        }
      }
    }

    this.pendingRoundTee = null;
    this.recalculateDayScores();
  }

  recalculateDayScores() {
    const windowHours = getRoundDurationHours(this.holes);
    const dates = this.norm ? getAvailableDates(this.norm, windowHours) : [];
    this.dayScores = {};
    for (const d of dates) {
      this.dayScores[d.dateKey] = calculateDayScore(
        this.norm,
        d.date,
        this.units,
        windowHours,
        this.courseService.getCountry()
      );
    }
  }

  getSelectedDate() {
    const windowHours = getRoundDurationHours(this.holes);
    const dates = getAvailableDates(this.norm, windowHours);
    return dates.find((d) => d.dateKey === this.selectedDateKey)?.date ?? null;
  }

  getForecastState() {
    const windowHours = getRoundDurationHours(this.holes);
    const dates = this.norm ? getAvailableDates(this.norm, windowHours) : [];
    const selectedDate = this.getSelectedDate();
    const tzOffset = this.norm?.timezoneOffset || 0;
    const teeTimes = selectedDate
      ? getValidTeeTimesForDate(selectedDate, this.norm, windowHours)
      : [];

    if (selectedDate && this.selectedTeeTime) {
      const valid = teeTimes.some((t) => t.value === this.selectedTeeTime);
      if (!valid) {
        this.selectedTeeTime = findNearestValidTime(teeTimes, this.selectedTeeTime, tzOffset);
      }
    }

    let verdict = null;
    let rainAnalysis = null;
    let impactCards = null;
    let betterTee = null;

    if (this.norm && this.selectedTeeTime) {
      const hourly = this.norm.hourly || [];
      const windowData = getWindowData(hourly, this.selectedTeeTime, windowHours);

      verdict = computeGolfVerdict(
        windowData,
        hourly,
        this.selectedTeeTime,
        windowHours,
        this.units,
        this.courseService.getCountry(),
        tzOffset
      );

      if (verdict.label === "No Data") verdict = null;

      rainAnalysis = analyzeRainDuringRound(hourly, this.selectedTeeTime, windowHours, tzOffset);
      impactCards = verdict ? getImpactCards(verdict, this.units) : null;

      if (selectedDate && verdict) {
        betterTee = findBetterTeeTime(
          this.norm,
          selectedDate,
          this.selectedTeeTime,
          windowHours,
          this.units,
          this.courseService.getCountry()
        );
      }
    }

    return {
      weatherLoading: this.weatherLoading,
      error: this.error,
      noCourse: !this.selectedCourse,
      days: dates,
      selectedDateKey: this.selectedDateKey,
      dayScores: this.dayScores,
      verdict,
      scoreResult: verdict
        ? { score: verdict.score, factors: verdict.factors, status: verdict.status }
        : null,
      decision: verdict
        ? {
            label: verdict.label,
            message: verdict.message,
            metrics: verdict.metrics,
            reasons: verdict.reasons,
          }
        : null,
      teeTimes,
      selectedTeeTime: this.selectedTeeTime,
      holes: this.holes,
      windowHours,
      tzOffset,
      rainAnalysis,
      impactCards,
      betterTee,
      course: this.selectedCourse,
      bestDay: getBestDayThisWeek(this.dayScores, dates),
      hourly: this.norm?.hourly || [],
      units: this.units,
      freshness: formatForecastFreshness(this.weatherMeta),
      hourlyExpanded: this.hourlyExpanded,
      roundSaved: this.roundJustSaved,
      teeAdjusted: this.teeAdjusted,
      todayNote: todayTeeNote(dates, this.selectedDateKey),
      isFavourite: this.persistence.isFavourite(this.selectedCourse),
      weatherIcon: iconMatchingVerdict({
        weatherIcon: weatherIconForConditions({
          weatherId:
            this.norm?.hourly?.find((h) => h.dt >= (this.selectedTeeTime || 0))?.weather?.[0]?.id ??
            this.norm?.current?.weather?.[0]?.id,
          unixSec: this.selectedTeeTime,
          tzOffset,
          sunrise: this.norm?.sunrise,
          sunset: this.norm?.sunset,
        }),
        verdict,
      }),
      sunrise: this.norm?.sunrise ?? null,
      sunset: this.norm?.sunset ?? null,
    };
  }

  getHomeState() {
    const forecast = this.getForecastState();
    const favs = this.persistence.getFavourites().slice(0, FAV_FETCH_LIMIT);
    const favouriteCards = favs.map((course) => ({
      course,
      summary: this.favouriteSummaries.get(favKey(course)) || null,
      loading: this.favouriteLoading && !this.favouriteSummaries.has(favKey(course)),
    }));

    const currentId = this.norm?.current?.weather?.[0]?.id;
    return {
      course: this.selectedCourse,
      weatherLoading: this.weatherLoading,
      error: this.error,
      // Use the same completed forecast snapshot shown by the Forecast tab.
      verdict: !this.weatherLoading && Number.isFinite(forecast.verdict?.score) ? forecast.verdict : null,
      selectedTeeTime: forecast.selectedTeeTime,
      tzOffset: forecast.tzOffset,
      bestDay: forecast.bestDay,
      holes: this.holes,
      isFavourite: this.persistence.isFavourite(this.selectedCourse),
      favouriteCards,
      freshness: forecast.freshness,
      weatherIcon: forecast.weatherIcon,
      dateLabel: forecast.days?.find((item) => item.dateKey === this.selectedDateKey)?.dateLabel || "",
      verdictReason: forecast.verdict?.message || "",
      distanceUnits: this.distanceUnits(),
      showFavourites: featureOn("favouriteCourses"),
      hasFavourite: this.persistence.getFavourites().length > 0,
    };
  }

  distanceUnits() {
    const country = this.courseService.getCountry();
    if (this.units === "imperial" || country === "us") return "imperial";
    return "metric";
  }

  async loadFavouriteSummaries() {
    if (isAdvancedDev() && !featureOn("favouriteCourses")) return;
    const favs = this.persistence.getFavourites().slice(0, FAV_FETCH_LIMIT);
    if (!favs.length) return;
    this.favouriteLoading = true;
    const tasks = favs.map(async (course) => {
      const key = favKey(course);
      // fetchWeather shares in-flight requests and expires cached data after three minutes.
      if (!Number.isFinite(course.lat) || !Number.isFinite(course.lon)) return;
      try {
        const raw = await fetchWeather(this.apiBase, course.lat, course.lon, this.units);
        const norm = normalizeWeather(raw);
        const summary = summarizeCoursePlayability(norm, this.units, course.datasetCountry || course.country || this.courseService.getCountry());
        if (summary && !getWeatherMeta(raw).stale) this.favouriteSummaries.set(key, summary);
        else this.favouriteSummaries.delete(key);
      } catch {
        this.favouriteSummaries.delete(key);
      }
    });
    await Promise.all(tasks);
    this.favouriteLoading = false;
    if (this.activeTab === "home") this.render();
  }

  async loadRoundSummaries() {
    if (isAdvancedDev() && !featureOn("savedRounds")) return;
    const upcoming = this.persistence.getUpcomingRounds().slice(0, FAV_FETCH_LIMIT);
    if (!upcoming.length) return;
    this.roundLoading = true;
    const tasks = upcoming.map(async (round) => {
      const cached = this.roundSummaries.get(round.id);
      if (Number.isFinite(this.roundSummaries.get(round.id)?.score) &&
          Date.now() - cached.checkedAt < 180000) return;
      const course = round.course;
      if (!Number.isFinite(course?.lat) || !Number.isFinite(course?.lon)) return;
      try {
        const raw = await fetchWeather(this.apiBase, course.lat, course.lon, this.units);
        const norm = normalizeWeather(raw);
        if (round.timezoneOffset == null && Number.isFinite(norm.timezoneOffset)) {
          this.persistence.updateRound(round.id, { timezoneOffset: norm.timezoneOffset });
        }
        const windowHours = getRoundDurationHours(round.holes === 9 ? 9 : 18);
        const hourly = norm.hourly || [];
        const windowData = getWindowData(hourly, round.teeTime, windowHours);
        const verdict = computeGolfVerdict(
          windowData,
          hourly,
          round.teeTime,
          windowHours,
          this.units,
          course.country || this.courseService.getCountry(),
          norm.timezoneOffset || 0
        );
        const rainAnalysis = analyzeRainDuringRound(
          hourly,
          round.teeTime,
          windowHours,
          norm.timezoneOffset || 0
        );
        this.roundSummaries.set(round.id, {
          score: Number.isFinite(verdict?.score) ? verdict.score : null,
          verdict: Number.isFinite(verdict?.score) ? (verdict.verdict || scoreToVerdict(verdict.score)) : null,
          message: verdict?.message || "",
          freshness: formatForecastFreshness(getWeatherMeta(raw)),
          rainProbability: verdict?.metrics?.maxPrecipProb ?? null,
          metrics: verdict?.metrics || {},
          rainStartUnix: firstWetHour(rainAnalysis),
          checkedAt: getWeatherMeta(raw)?.fetchedAt || Date.now(),
        });
      } catch {
        /* keep lastKnownForecast metadata on the card */
      }
    });
    await Promise.all(tasks);
    this.roundLoading = false;
    this.rememberRoundWeather();
    this.syncRoundAlerts();
    if (this.activeTab === "rounds" || this.activeTab === "alerts") this.render();
  }

  async onSearch(query) {
    const requestId = ++this.searchRequestId;
    const restoreFocus = document.activeElement?.id === "fwCourseSearch";
    this.searchQuery = query;
    this.searchError = null;
    track(AnalyticsEvents.COURSE_SEARCH, { qLen: query.trim().length });

    try {
      if (!this.courseService.currentDocs.length) {
        this.searchLoading = true;
        this.render();
        await this.courseService.refreshDataset();
      }
      if (requestId !== this.searchRequestId) return;
      this.searchResults = query.trim() ? this.courseService.search(query) : [];
    } catch {
      if (requestId !== this.searchRequestId) return;
      this.searchError = "Could not search courses.";
      this.searchResults = [];
    } finally {
      if (requestId !== this.searchRequestId) return;
      this.searchLoading = false;
      this.render();
      if (restoreFocus) {
        requestAnimationFrame(() => {
          const input = document.getElementById("fwCourseSearch");
          if (!input || this.searchQuery !== query) return;
          input.focus({ preventScroll: true });
          input.setSelectionRange?.(input.value.length, input.value.length);
        });
      }
      if (typeof lucide !== "undefined") lucide.createIcons();
    }
  }

  async onCountryChange(code) {
    this.courseService.setCountry(code);
    try {
      await this.courseService.refreshDataset();
      if (code === "us") this.usStates = await this.courseService.loadUsStates();
    } catch {
      this.searchError = "Could not load courses for this region.";
    }
    this.searchResults = this.searchQuery ? this.courseService.search(this.searchQuery) : [];
    this.render();
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  async onStateChange(state) {
    this.courseService.setState(state);
    try {
      await this.courseService.refreshDataset();
    } catch {
      this.searchError = "Could not load courses for this state.";
    }
    this.searchResults = this.searchQuery ? this.courseService.search(this.searchQuery) : [];
    this.render();
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  async findNearbyCourses() {
    if (isAdvancedDev() && !featureOn("nearbyCourses")) return;
    if (!navigator.geolocation) {
      this.nearbyError = "Location is unavailable on this device. Search by name instead.";
      this.navigate("courses");
      return;
    }

    this.nearbyLoading = true;
    this.nearbyError = null;
    this.nearbyResults = [];
    this.navigate("courses");

    const position = await new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ ok: true, pos }),
        (err) => resolve({ ok: false, err }),
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 60_000 }
      );
    });

    this.nearbyLoading = false;

    if (!position.ok) {
      const code = position.err?.code;
      if (code === 1) this.nearbyError = "Location permission denied. You can still search by name.";
      else if (code === 3) this.nearbyError = "Location request timed out. Try again or search by name.";
      else this.nearbyError = "Location is unavailable. Try again or search by name.";
      this.render();
      return;
    }

    const { latitude, longitude } = position.pos.coords;
    try {
      if (!this.courseService.currentDocs?.length) {
        await this.courseService.refreshDataset();
      }
      this.nearbyResults = this.courseService.findNearby(latitude, longitude, 40, 12);
      if (!this.nearbyResults.length) {
        this.nearbyError = `No courses found within ${formatRadiusLabel(40, this.distanceUnits())}. Try searching by name.`;
      }
      track(AnalyticsEvents.NEARBY_COURSES_USED, { count: this.nearbyResults.length });
    } catch {
      this.nearbyError = "Could not look up nearby courses.";
    }
    this.render();
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  onDaySelect(dateKey) {
    this.roundJustSaved = false;
    this.selectedDateKey = dateKey;
    const windowHours = getRoundDurationHours(this.holes);
    const dates = getAvailableDates(this.norm, windowHours);
    const info = dates.find((d) => d.dateKey === dateKey);
    if (info?.date) {
      const tzOffset = this.norm?.timezoneOffset || 0;
      const teeTimes = getValidTeeTimesForDate(info.date, this.norm, windowHours);
      const dayBest = calculateDayScore(
        this.norm,
        info.date,
        this.units,
        windowHours,
        this.courseService.getCountry()
      );
      this.selectedTeeTime =
        dayBest.bestTeeTimeUnix ||
        findNearestValidTime(teeTimes, this.selectedTeeTime, tzOffset) ||
        getDefaultTeeTime(info.date, this.norm, windowHours);
      this.persistence.saveTeeTimePreference(this.selectedTeeTime, dateKey);
    }
    track(AnalyticsEvents.FORECAST_DAY_CHANGED);
    this.render();
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  onTeeTimeChange(teeTime) {
    this.selectedTeeTime = teeTime;
    this.roundJustSaved = false;
    this.teeAdjusted = null;
    this.persistence.saveTeeTimePreference(teeTime, this.selectedDateKey);
    track(AnalyticsEvents.TEE_TIME_CHANGED);
    this.render();
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  onHolesChange(holes) {
    const prevDateKey = this.selectedDateKey;
    const prevTeeTime = this.selectedTeeTime;
    this.roundJustSaved = false;
    this.holes = holes;
    this.persistence.saveHolesPreference(holes);
    track(AnalyticsEvents.HOLES_CHANGED, { holes });

    if (!this.norm) {
      this.render();
      return;
    }

    const windowHours = getRoundDurationHours(this.holes);
    const dates = getAvailableDates(this.norm, windowHours);
    const tzOffset = this.norm?.timezoneOffset || 0;

    let dateInfo = dates.find((d) => d.dateKey === prevDateKey && d.hasValidTimes);
    if (!dateInfo) dateInfo = dates.find((d) => d.hasValidTimes) || dates[0];

    if (dateInfo) {
      this.selectedDateKey = dateInfo.dateKey;
      const teeTimes = getValidTeeTimesForDate(dateInfo.date, this.norm, windowHours);
      const stillValid = prevTeeTime && teeTimes.some((t) => t.value === prevTeeTime);
      this.selectedTeeTime = stillValid
        ? prevTeeTime
        : findNearestValidTime(teeTimes, prevTeeTime, tzOffset) ||
          getDefaultTeeTime(dateInfo.date, this.norm, windowHours);
      this.persistence.saveTeeTimePreference(this.selectedTeeTime, this.selectedDateKey);
    }

    this.recalculateDayScores();
    this.render();
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  onUseBetterTee(teeTime) {
    track(AnalyticsEvents.BETTER_TEE_TIME_USED);
    this.onTeeTimeChange(teeTime);
    document.getElementById("fwHeroMount")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  saveAlertInterest() {
    try {
      const payload = {
        courseId: this.selectedCourse?.id || "",
        courseName: this.selectedCourse?.name || "",
        dateKey: this.selectedDateKey || "",
        teeTime: this.selectedTeeTime || null,
        notedAt: Date.now(),
      };
      localStorage.setItem("fw_alert_interest_v1", JSON.stringify(payload));
      const status = document.getElementById("fwAlertInterestStatus");
      if (status) status.textContent = "Interest noted on this device. No email was collected, and no alert will be sent yet.";
    } catch {
      const status = document.getElementById("fwAlertInterestStatus");
      if (status) status.textContent = "Could not save that note on this device.";
    }
  }

  saveCurrentRound() {
    if (isAdvancedDev() && !featureOn("savedRounds")) return;
    if (!this.selectedCourse || !this.selectedTeeTime) return;
    const forecast = this.getForecastState();
    if (isAdvancedDev() && !canAccess("unlimitedSavedRounds", getEntitlementTier())) {
      const planned = {
        course: this.selectedCourse,
        date: this.selectedDateKey,
        teeTime: this.selectedTeeTime,
      };
      const updating = this.persistence.getRounds().some((round) => sameRoundPlan(round, planned));
      if (!updating && this.persistence.getRounds().length >= FREE_SAVED_ROUND_LIMIT) {
        this.roundLimitNote = `Free preview keeps ${FREE_SAVED_ROUND_LIMIT} saved rounds. Delete one, or switch to Premium preview in Account.`;
        this.render();
        return;
      }
    }
    this.roundLimitNote = "";
    const snapshot = this.snapshotFromForecast(forecast);
    const record = this.persistence.saveRound({
      course: this.selectedCourse,
      date: this.selectedDateKey,
      teeTime: this.selectedTeeTime,
      holes: this.holes,
      timezoneOffset: this.norm?.timezoneOffset,
      timeZone: this.daylightSeries.find(day => day.date === this.selectedDateKey)?.timezone,
      lastKnownForecast: createLastKnownForecast(forecast.verdict, this.weatherMeta?.fetchedAt),
    });
    if (record?.id && isAdvancedDev()) recordRoundWeather(record.id, snapshot, { seedOriginal: snapshot });
    this.openedRoundId = record?.id || this.openedRoundId;
    this.roundJustSaved = true;
    this.roundSummaries.delete(this.openedRoundId);
    track(AnalyticsEvents.ROUND_SAVED);
    this.render();
  }

  openBestWeek() {
    const best = this.getForecastState().bestDay;
    if (best?.dateKey) {
      this.selectedDateKey = best.dateKey;
      if (best.bestTeeTimeUnix) this.selectedTeeTime = best.bestTeeTimeUnix;
      this.persistence.saveTeeTimePreference(this.selectedTeeTime, best.dateKey);
    }
    this.navigate("forecast");
  }

  async openRound(id) {
    const round = this.persistence.getRound(id);
    if (!round?.course) return;
    this.clearRoundWeather();
    this.selectedCourse = normalizeCourse(round.course);
    this.holes = round.holes === 9 ? 9 : 18;
    this.selectedDateKey = round.date;
    this.selectedTeeTime = round.teeTime;
    this.pendingRoundTee = round.teeTime;
    this.teeAdjusted = null;
    this.openedRoundId = round.id;
    this.persistence.saveLastCourse(round.course);
    this.persistence.saveHolesPreference(this.holes);
    this.persistence.saveTeeTimePreference(round.teeTime, round.date);
    track(AnalyticsEvents.ROUND_OPENED);
    this.navigate("forecast");
    await this.loadWeather();
  }

  deleteRound(id) {
    this.persistence.deleteRound(id);
    if (isAdvancedDev()) forgetRoundWeather(id);
    if (this.editingRoundId === id) this.editingRoundId = null;
    track(AnalyticsEvents.ROUND_DELETED);
    this.syncRoundAlerts();
    this.render();
  }

  async playAgain(id) {
    const round = this.persistence.getRound(id);
    if (!round?.course) return;
    this.clearRoundWeather();
    this.selectedCourse = normalizeCourse(round.course);
    this.holes = round.holes === 9 ? 9 : 18;
    this.selectedDateKey = null;
    this.selectedTeeTime = null;
    this.openedRoundId = null;
    this.persistence.saveLastCourse(round.course);
    this.navigate("forecast");
    await this.loadWeather();
  }

  openPremium(id) {
    openSheet("Fairway Premium", renderPremiumSheet(id));
  }

  favouriteIdSet() {
    return new Set(this.persistence.getFavourites().map((c) => c.id).filter(Boolean));
  }

  coursesViewProps() {
    return {
      countries: this.courseService.getCountries(),
      country: this.courseService.getCountry(),
      state: this.courseService.getState(),
      usStates: this.usStates,
      query: this.searchQuery,
      results: this.searchResults,
      loading: this.searchLoading,
      error: this.searchError,
      recentCourses: this.persistence.getRecentCourses(),
      favouriteCourses: this.persistence.getFavourites(),
      favouriteIds: this.favouriteIdSet(),
      nearby: this.nearbyResults,
      nearbyLoading: this.nearbyLoading,
      nearbyError: this.nearbyError,
      distanceUnits: this.distanceUnits(),
      showFavourites: featureOn("favouriteCourses"),
      showRecents: true,
      showNearby: featureOn("nearbyCourses"),
      unresolvedShare: this.sharedCourseMissing,
    };
  }

  wireCourses(container) {
    wireCoursesView(container, {
      onSearch: (q) => this.onSearch(q),
      onCountryChange: (c) => this.onCountryChange(c),
      onStateChange: (s) => this.onStateChange(s),
      onSelect: (id) =>
        this.selectCourse(id, {
          source: this.nearbyResults.some((c) => c.id === id) ? "nearby" : "search",
        }),
      onNearby: () => this.findNearbyCourses(),
      onToggleFavourite: (id) => this.toggleFavourite(id),
    });
  }

  snapshotFromForecast(forecast) {
    const verdict = forecast?.verdict;
    return {
      score: verdict?.score ?? null,
      rainProbability: verdict?.metrics?.maxPrecipProb ?? null,
      rainMm: verdict?.metrics?.totalPrecipMm ?? null,
      wind: verdict?.metrics?.avgWind ?? null,
      gust: verdict?.metrics?.maxGust ?? null,
      tempC: verdict?.metrics?.avgTemp ?? null,
      rainStartUnix: firstWetHour(forecast?.rainAnalysis),
      checkedAt: this.weatherMeta?.fetchedAt || Date.now(),
    };
  }

  rememberRoundWeather() {
    if (!isAdvancedDev() || !featureOn("savedRounds")) return;
    for (const round of this.persistence.getUpcomingRounds()) {
      const summary = this.roundSummaries.get(round.id);
      if (!summary) continue;
      recordRoundWeather(
        round.id,
        {
          score: summary.score,
          rainProbability: summary.rainProbability,
          rainMm: summary.metrics?.totalPrecipMm ?? null,
          wind: summary.metrics?.avgWind ?? null,
          gust: summary.metrics?.maxGust ?? null,
          tempC: summary.metrics?.avgTemp ?? null,
          rainStartUnix: summary.rainStartUnix ?? null,
          checkedAt: summary.checkedAt || Date.now(),
        },
        { seedOriginal: round.lastKnownForecast }
      );
    }
  }

  syncRoundAlerts() {
    if (!isAdvancedDev() || !featureOn("weatherAlerts")) {
      this.roundAlerts = [];
      this.alertsLocked = false;
      return;
    }
    if (!canAccess("weatherAlerts", getEntitlementTier())) {
      this.roundAlerts = [];
      this.alertsLocked = true;
      return;
    }
    this.alertsLocked = false;
    const alerts = [];
    for (const round of this.persistence.getUpcomingRounds()) {
      const pair = getRoundWeatherPair(round.id);
      if (!pair?.original || !pair?.latest) continue;
      const betterTee = this.openedRoundId === round.id ? this.getForecastState().betterTee : null;
      alerts.push(...compareRoundWeather(pair.original, pair.latest, { roundId: round.id, betterTee }));
    }
    this.roundAlerts = suppressDuplicateAlerts(alerts, getSeenFingerprints());
  }

  dismissAlert(fingerprint) {
    rememberSeenFingerprint(fingerprint);
    this.syncRoundAlerts();
    trackDevEvent(DevAnalyticsEvents.ALERT_DISMISSED);
    this.render();
  }

  historyByRound() {
    const map = {};
    if (!isAdvancedDev() || !featureOn("savedRounds")) return map;
    for (const round of this.persistence.getRounds()) {
      const pair = getRoundWeatherPair(round.id);
      if (pair) map[round.id] = pair;
    }
    return map;
  }

  async ensureGround(requestId = this.weatherRequestId) {
    if (!isAdvancedDev() || !featureOn("groundConditionRisk") || !this.norm || !this.selectedCourse) {
      this.groundSignals = null;
      return;
    }
    try {
      const signals = await loadDevGroundSignals(this.norm, {
        lat: this.selectedCourse.lat,
        lon: this.selectedCourse.lon,
        units: this.units,
        allowFetch: true,
      });
      if (requestId === this.weatherRequestId) this.groundSignals = signals;
    } catch {
      if (requestId === this.weatherRequestId) this.groundSignals = { pastRain: null, freezing: null, drying: null, source: "unavailable" };
    }
  }

  practicePreferenceInputs() {
    if (!isAdvancedDev() || !featureOn("golferPreferences")) return {};
    try {
      const prefs = loadGolferPreferences();
      return {
        paceMins: prefs.paceMins,
        daylightSafetyMarginMins: prefs.daylightSafetyMarginMins,
      };
    } catch {
      return {};
    }
  }

  async ensureDaylight(requestId = this.weatherRequestId) {
    if (
      !isAdvancedDev() ||
      !featureOn("eveningPractice") ||
      !canAccess("eveningPractice", getEntitlementTier()) ||
      !this.norm ||
      !this.selectedCourse
    ) {
      this.daylightSeries = [];
      return;
    }
    const series = await loadDevDaylightSeries(this.norm, {
      lat: this.selectedCourse.lat,
      lon: this.selectedCourse.lon,
    });
    if (requestId === this.weatherRequestId) this.daylightSeries = series;
  }

  eveningPracticeHtml() {
    if (!isAdvancedDev() || !featureOn("eveningPractice") || !this.norm) return "";
    const tzOffset = this.norm.timezoneOffset || 0;
    const series = this.daylightSeries || [];
    const daylight = series.find((day) => day.date === this.selectedDateKey) || null;
    if (!daylight) return renderEveningPractice({ unavailable: true });

    const now = Math.floor(Date.now() / 1000);
    const plan = buildPracticePlan({
      holes: this.practiceHoles,
      daylight,
      upcoming: series,
      hourly: this.norm.hourly || [],
      now,
      units: this.units,
      countryCode: this.courseService.getCountry(),
      tzOffset,
      ...this.practicePreferenceInputs(),
    });
    const dateIsToday = courseTodayKey(now, daylight.timezone, tzOffset) === daylight.date;
    const from = eveningFocusFrom({
      now,
      teeTimeUnix: this.selectedTeeTime,
      lastPlayableLight: daylight.lastPlayableLight,
      sunrise: daylight.sunrise,
      dateIsToday,
      tzOffset,
      date: daylight.date,
      timezone: daylight.timezone,
    });
    const hours = focusEveningHours(this.norm.hourly || [], from, daylight.lastPlayableLight);
    if (!this.eveningTracked) {
      this.eveningTracked = true;
      trackDevEvent(DevAnalyticsEvents.EVENING_PRACTICE_VIEWED, {
        holes: plan.holes,
        daylightStatus: plan.daylightStatus,
      });
    }
    return renderEveningPractice({
      daylight,
      plan,
      hours,
      tzOffset,
      units: this.units,
    });
  }

  onPracticeHoles(holes) {
    const next = normalizePracticeHoles(holes);
    if (next === this.practiceHoles) return;
    this.practiceHoles = next;
    trackDevEvent(DevAnalyticsEvents.PRACTICE_HOLES_SELECTED, { holes: next });
    this.render();
  }

  dimensionsFor(state) {
    const empty = { html: "", scoreCaption: "", safetyActive: false };
    if (!isAdvancedDev() || !state?.verdict) return empty;
    try {
      const flags = {
        golferPreferences: featureOn("golferPreferences"),
        forecastConfidence: featureOn("forecastConfidence"),
        groundConditionRisk: featureOn("groundConditionRisk"),
        safetyOverrides: featureOn("safetyOverrides"),
        courseStatus: featureOn("courseStatus"),
      };
      if (!Object.values(flags).some(Boolean)) return empty;

      let preferences = null;
      if (flags.golferPreferences) {
        try {
          preferences = loadGolferPreferences();
        } catch {
          preferences = null;
        }
      }
      const preferencesSet = flags.golferPreferences ? golferPreferencesWereSet() : false;

      let originalSnapshot = null;
      let latestSnapshot = null;
      if (flags.forecastConfidence && this.openedRoundId) {
        const pair = getRoundWeatherPair(this.openedRoundId);
        const sameCheck =
          pair?.original &&
          pair?.latest &&
          pair.original.checkedAt != null &&
          pair.original.checkedAt === pair.latest.checkedAt;
        if (pair?.original && pair?.latest && !sameCheck) {
          originalSnapshot = pair.original;
          latestSnapshot = pair.latest;
        }
      }

      const model = buildForecastDimensions({
        flags,
        verdict: state.verdict,
        preferences,
        preferencesSet,
        nowUnix: Math.floor(Date.now() / 1000),
        teeTimeUnix: state.selectedTeeTime,
        windowHours: state.windowHours,
        hourly: state.hourly,
        units: state.units,
        originalSnapshot,
        latestSnapshot,
        groundSignals: flags.groundConditionRisk ? this.groundSignals : null,
        course: state.course,
        nowMs: Date.now(),
      });
      return {
        html: model.hasPanel ? renderForecastDimensions(model) : "",
        scoreCaption: model.scoreCaption,
        safetyActive: model.safetyActive,
      };
    } catch {
      return empty;
    }
  }

  forecastExtras(state = {}) {
    const empty = {
      extendedOutlookHtml: "",
      radarHtml: "",
      sponsoredHtml: "",
      eveningHtml: "",
      premiumHtml: "",
    };
    if (!isAdvancedDev()) return { ...empty, premiumHtml: renderPremiumLocks() };
    if (!this.norm) return empty;
    const tier = getEntitlementTier();
    let extendedOutlookHtml = "";
    let radarHtml = "";
    let sponsoredHtml = "";
    let eveningHtml = "";
    const premiumHtml = canAccess("radar", tier) ? "" : renderPremiumLocks();

    if (featureOn("eveningPractice")) {
      eveningHtml = canAccess("eveningPractice", tier)
        ? this.eveningPracticeHtml()
        : renderSoftGate({
            title: "Practice window",
            body: "Find the best remaining window from 12:00 for 3, 6 or 9 holes and make sure it finishes before last light.",
          });
    }

    if (featureOn("extendedOutlook")) {
      if (canAccess("extendedOutlook", tier)) {
        const outlook = buildExtendedOutlook(this.norm, {
          units: this.units,
          countryCode: this.courseService.getCountry(),
          windowHours: getRoundDurationHours(this.holes),
        });
        extendedOutlookHtml = renderExtendedOutlook(outlook);
        if (!this.outlookTracked) {
          this.outlookTracked = true;
          trackDevEvent(DevAnalyticsEvents.OUTLOOK_VIEWED, { days: outlook.days?.length || 0 });
        }
      } else {
        extendedOutlookHtml = renderSoftGate({
          title: "Extended outlook",
          body: "Later days appear below the five-day strip. A score is shown only when there is enough forecast data.",
        });
      }
    }

    if (featureOn("radarFoundation")) {
      if (canAccess("radar", tier)) {
        radarHtml = renderRadarPanel();
        if (!this.radarTracked) {
          this.radarTracked = true;
          trackDevEvent(DevAnalyticsEvents.RADAR_PANEL_VIEWED);
        }
      } else {
        radarHtml = renderSoftGate({
          title: "Rain radar",
          body: "Radar is not live on FairwayWeather. Use the Met Office rainfall radar for the latest map.",
        });
      }
    }

    if (featureOn("monetisationHooks")) {
      const selection = selectSponsoredPlacement({
        affiliateCards: devFeatures.affiliateCards,
        adsenseSlot: devFeatures.adsenseSlot,
        monetisationHooks: true,
        surface: "forecast",
        metrics: state.weatherLoading ? {} : state.verdict?.metrics,
      });
      sponsoredHtml = `${renderSponsoredGolfCard(selection)}${renderAdsenseSlot({ enabled: devFeatures.adsenseSlot })}`;
      if (!this.sponsorTracked) {
        this.sponsorTracked = true;
        trackDevEvent(DevAnalyticsEvents.SPONSORED_PLACEMENT_EVALUATED, {
          placement: selection.placement || "none",
        });
      }
    }

    return { extendedOutlookHtml, radarHtml, sponsoredHtml, eveningHtml, premiumHtml };
  }

  openMore() {
    openSheet("More", renderMoreMenu(this.moreItems()), document.getElementById("fwMoreBtn"));
    document.querySelectorAll("[data-more-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeSheet();
        const target = btn.getAttribute("data-more-tab");
        this.navigate(target === "wind" ? "caddie" : target);
      });
    });
    document.querySelectorAll(".fw-more-item[href]").forEach((link) => {
      link.addEventListener("click", () => closeSheet());
    });
  }

  moreItems() {
    const items = [];
    items.push({ id: "caddie", label: "Caddies", hint: "Shot Caddie and Wind Caddie" });
    items.push({ id: "courses", label: "Favourites", hint: "Starred courses on this device" });

    items.push({
      id: "settings",
      label: "Settings",
      hint: featureOn("golferPreferences") ? "Preferences, disclosure, and offline" : "Disclosure and offline",
    });
    items.push({
      href: INSTAGRAM_URL,
      label: "Follow @fairwayweather.golf on Instagram",
      hint: "Opens Instagram in a new tab",
      external: true,
      rel: "noopener",
    });
    items.push({
      href: YOUTUBE_URL,
      label: "Follow @FairwayWeatherGolf on YouTube",
      hint: "Opens YouTube in a new tab",
      external: true,
      rel: "noopener",
    });
    items.push({
      href: FACEBOOK_URL,
      label: "Facebook",
      hint: "Opens Facebook in a new tab",
      external: true,
      rel: "noopener",
    });
    items.push({
      href: CONTACT_MAILTO,
      label: "Contact us",
      hint: "Email hello@fairwayweather.com",
    });
    items.push({
      href: "/about/",
      label: "About / How it works",
      hint: "Playability Score, data sources, and who runs the site",
    });
    items.push({
      href: "/privacy/",
      label: "Privacy",
      hint: "Device storage, location, and weather services",
    });
    items.push({
      href: "/terms/",
      label: "Terms",
      hint: "How to use FairwayWeather",
    });
    return items;
  }

  societyCourses() {
    const map = new Map();
    const add = (course) => {
      if (!course) return;
      const key = course.id || favKey(course);
      if (key) map.set(key, course);
    };
    add(this.selectedCourse);
    this.persistence.getFavourites().forEach(add);
    this.persistence.getRecentCourses().forEach(add);
    return [...map.values()];
  }

  async scoreSociety(form) {
    if (!isAdvancedDev() || !featureOn("societyWeather")) return;
    this.societyForm = { ...this.societyForm, ...form };
    if (!canAccess("society", getEntitlementTier())) {
      this.render();
      return;
    }
    const course =
      this.societyCourses().find((item) => (item.id || favKey(item)) === form.courseId) ||
      this.resolveCourse(form.courseId);
    if (!course) {
      this.societyError = "Choose a course you have opened or saved.";
      this.societyResult = null;
      this.render();
      return;
    }

    if (!Number.isFinite(Number(course.lat)) || !Number.isFinite(Number(course.lon))) {
      this.societyError = "This course has no location, so it can't be scored.";
      this.societyResult = null;
      this.render();
      return;
    }

    this.societyLoading = true;
    this.societyError = null;
    this.render();
    try {
      let norm = this.norm;
      const sameCourse = this.selectedCourse && favKey(this.selectedCourse) === favKey(course);
      if (!norm || !sameCourse) {
        const raw = await fetchWeather(this.apiBase, course.lat, course.lon, this.units);
        norm = normalizeWeather(raw);
      }
      this.societyResult = generateSocietySlots({
        norm,
        dateKey: form.date,
        firstTee: form.firstTee,
        intervalMinutes: form.interval,
        groups: form.groups,
        playersPerGroup: form.players,
        windowHours: getRoundDurationHours(18),
        units: this.units,
        countryCode: course.country || this.courseService.getCountry(),
      });
      if (this.societyResult?.error) this.societyError = this.societyResult.error;
      trackDevEvent(DevAnalyticsEvents.SOCIETY_SCORED, { groups: Number(form.groups) || 0 });
    } catch (err) {
      this.societyError = err.message || "Could not score these tee times.";
      this.societyResult = null;
    } finally {
      this.societyLoading = false;
      this.render();
    }
  }

  saveRoundEdit(id, patch) {
    const round = this.persistence.getRound(id);
    if (!round) return;
    const next = applyRoundEdit(round, patch);
    this.persistence.updateRound(id, next);
    this.editingRoundId = null;
    this.roundSummaries.delete(id);
    trackDevEvent(DevAnalyticsEvents.ROUND_EDITED);
    this.render();
    this.loadRoundSummaries();
  }

  setTier(tier) {
    setEntitlementTier(tier);
    this.syncRoundAlerts();
    trackDevEvent(DevAnalyticsEvents.ENTITLEMENT_CHANGED, { tier });
    if (this.norm && featureOn("eveningPractice")) {
      this.ensureDaylight().finally(() => this.render());
      return;
    }
    this.render();
  }

  offlineNote() {
    if (!featureOn("pwaReadiness")) return "";
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return `<p class="fw-offline-note" role="status">You're offline. Saved courses and rounds on this device are still available. Live weather is not stored.</p>`;
      }
    } catch {
      /* ignore */
    }
    return "";
  }

  alertsLockedHtml() {
    if (!this.alertsLocked) return "";
    return renderSoftGate({
      title: "Weather alerts",
      body: "Alerts compare a saved round with the latest check. Premium preview includes them. Delivery stays in the app.",
    });
  }

  shotAnalytics() {
    return { also: (event, props) => trackDevEvent(event, props) };
  }

  markShotCaddieVisit() {
    if (this.shotVisitOpen) return;
    this.shotVisitOpen = true;
    noteShotCaddieOpened(this.shotAnalytics());
  }

  ensureShotBag() {
    if (!this.shotBag) this.shotBag = loadShotClubs();
    if (!this.shotSetup) this.shotSetup = loadShotSetup();
    return this.shotBag;
  }

  ensureShotCompass() {
    if (this.shotCompass) return this.shotCompass;
    this.shotCompass = createShotCompass({
      onHeading: (bearing) => this.onShotCompassHeading(bearing),
      onStatus: (text) => {
        this.shotCompassStatus = text;
        this.updateShotCompassDom();
      },
    });
    return this.shotCompass;
  }

  stopShotCompass() {
    this.shotCompass?.stop();
  }

  shotConditionsOnly() {
    let rainAnalysis = null;
    if (this.norm && this.selectedTeeTime) {
      const windowHours = getRoundDurationHours(this.holes);
      rainAnalysis = analyzeRainDuringRound(
        this.norm.hourly || [],
        this.selectedTeeTime,
        windowHours,
        this.norm.timezoneOffset || 0
      );
    }
    const preview = shotConditionsFromForecast({
      loaded: Boolean(this.norm),
      units: this.units,
      teeTimeUnix: this.selectedTeeTime,
      hourly: this.norm?.hourly || [],
      current: this.norm?.current || null,
      rainAnalysis,
      tzOffset: this.norm?.timezoneOffset || 0,
    });
    const hourUnix = activeShotHour(this.shotSetup, {
      teeTimeUnix: this.selectedTeeTime,
      dateKey: this.selectedDateKey,
      hours: preview.hours,
    });
    if (!hourUnix) return preview;
    return shotConditionsFromForecast({
      loaded: Boolean(this.norm),
      units: this.units,
      teeTimeUnix: this.selectedTeeTime,
      hourUnix,
      hourly: this.norm?.hourly || [],
      current: this.norm?.current || null,
      rainAnalysis,
      tzOffset: this.norm?.timezoneOffset || 0,
    });
  }

  buildShotCompassState(conditions) {
    const state = this.shotCompass?.getState() || {};
    let shotBearing = state.shotBearing ?? null;
    if (shotBearing == null && typeof location !== "undefined") {
      const test = Number(new URLSearchParams(location.search).get("shotHeading"));
      if (Number.isFinite(test)) shotBearing = Math.round(wrapBearing(test));
    }
    let relative = null;
    let relativeArrow = null;
    let relativeLabel = null;
    if (conditions.windKnown && Number.isFinite(conditions.windDeg) && shotBearing != null && state.locked) {
      relative = windRelativeToShot({
        windFrom: conditions.windDeg,
        shotBearing,
        speedMph: conditions.windMph,
      });
      relativeArrow = windArrowRelativeToShot(conditions.windDeg, shotBearing);
      relativeLabel = relative?.label || null;
    }
    const listening = Boolean(state.listening);
    return {
      available: typeof window !== "undefined" && "DeviceOrientationEvent" in window,
      listening,
      heading: state.heading ?? null,
      locked: Boolean(state.locked),
      shotBearing,
      relativeArrow,
      relativeLabel,
      compassActive: Boolean(state.locked) && shotBearing != null && conditions.windKnown,
      manualWind: this.shotWindManual,
      status: this.shotCompassStatus,
      headMph: relative && !this.shotWindManual ? relative.headMph : null,
      crossMph: relative && !this.shotWindManual ? relative.crossFromRightMph : null,
    };
  }

  applyCompassWindSegment(conditions, shotBearing) {
    if (!conditions.windKnown || !Number.isFinite(conditions.windDeg) || shotBearing == null) return;
    const relative = windRelativeToShot({
      windFrom: conditions.windDeg,
      shotBearing,
      speedMph: conditions.windMph,
    });
    const segment = windOnShotFromRelative(relative);
    if (!segment) return;
    this.ensureShotBag();
    if (this.shotSetup.windOnShot === segment) return;
    this.shotSetup = { ...this.shotSetup, windOnShot: segment };
    saveShotSetup(this.shotSetup);
    this.shotRecSig = "";
  }

  onShotCompassHeading() {
    if (this.activeTab !== "caddie") return;
    const conditions = this.shotConditionsOnly();
    const shotBearing = this.shotCompass?.shotBearing();
    if (!this.shotWindManual && shotBearing != null) {
      this.applyCompassWindSegment(conditions, shotBearing);
    }
    this.updateShotCompassDom();
  }

  updateShotCompassDom() {
    if (this.activeTab !== "caddie" || (this.shotPanel || "shot") !== "shot") return;
    const conditions = this.shotConditionsOnly();
    const compass = this.buildShotCompassState(conditions);
    const bag = this.ensureShotBag();
    const units = bag.units === "m" ? "m" : "yd";
    const windOnShot = this.shotSetup.windOnShot;

    const line = document.getElementById("fwShotWindLine");
    if (line) line.textContent = formatWindLine(conditions, { ...compass, windOnShot });

    const status = document.getElementById("fwShotCompassStatus");
    if (status) status.textContent = compass.status || "";

    document.querySelectorAll("[data-shot-wind]").forEach((btn) => {
      const value = btn.getAttribute("data-shot-wind");
      const active = value === windOnShot;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const aimEl = document.getElementById("fwShotAimLine");
    if (aimEl) aimEl.textContent = formatAimLine(compass);

    const pointBtn = document.getElementById("fwShotPointAtTarget");
    if (pointBtn) {
      pointBtn.textContent = compass.locked ? "Re-aim" : "Point at target";
      pointBtn.setAttribute("aria-pressed", compass.locked ? "true" : "false");
    }

    updateShotWindDial(document.getElementById("fwShotWindDial"), {
      windKnown: conditions.windKnown,
      windDeg: conditions.windDeg,
      shotBearing: compass.shotBearing,
      available: compass.available,
    });

    const rec = recommendShot({
      target: this.shotTarget || "",
      units,
      windOnShot,
      windMph: conditions.windKnown ? conditions.windMph : null,
      rain: conditions.rainKey,
      tempC: conditions.tempC,
      elevationM: courseElevationM(this.selectedCourse),
      clubs: bag.clubs,
      headMph: compass.headMph,
      crossMph: compass.crossMph,
    });
    const slot = document.getElementById("fwShotResult");
    if (slot) slot.innerHTML = renderShotResult(rec, units);
    this.maybeTrackShotRecommendation(rec);
  }

  async onShotPointAtTarget() {
    this.ensureShotCompass();
    const wasLocked = this.shotCompass.getState().locked;
    const result = await this.shotCompass.pointAtTarget();
    if (result === "unlocked") {
      this.shotWindManual = false;
    } else if (result === "locked") {
      this.shotWindManual = false;
      const conditions = this.shotConditionsOnly();
      this.applyCompassWindSegment(conditions, this.shotCompass.shotBearing());
    } else if (!wasLocked && result === "no_heading") {
      this.updateShotCompassDom();
      return;
    }
    this.render();
  }

  maybeShotCompassListen() {
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return;
    if (typeof DeviceOrientationEvent.requestPermission === "function") return;
    this.ensureShotCompass();
    if (this.shotCompass.getState().listening) return;
    void this.shotCompass.start().then((ok) => {
      if (!ok || this.activeTab !== "caddie") return;
      const conditions = this.shotConditionsOnly();
      const bearing = this.shotCompass.shotBearing();
      if (bearing != null && !this.shotWindManual && !this.shotCompass.getState().locked) {
        this.applyCompassWindSegment(conditions, bearing);
      }
      this.updateShotCompassDom();
    });
  }

  maybeShotGeolocation() {
    if (this.shotGpsRequested || typeof navigator === "undefined" || !navigator.geolocation) return;
    this.shotGpsRequested = true;
    navigator.geolocation.getCurrentPosition(
      () => {},
      () => {},
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  getShotState() {
    const bag = this.ensureShotBag();
    const conditions = this.shotConditionsOnly();
    return {
      panel: this.shotPanel || "shot",
      hasWeather: Boolean(this.norm),
      loading: Boolean(this.weatherLoading && !this.norm),
      conditions,
      target: this.shotTarget || "",
      units: bag.units === "m" ? "m" : "yd",
      windOnShot: this.shotSetup.windOnShot,
      ground: this.shotSetup.ground,
      clubs: bag.clubs,
      compass: this.buildShotCompassState(conditions),
      elevationM: courseElevationM(this.selectedCourse),
      hourUnix: conditions.hourUnix,
    };
  }

  shotRecommendation() {
    const state = this.getShotState();
    return recommendShot({
      target: state.target,
      units: state.units,
      windOnShot: state.windOnShot,
      windMph: state.conditions.windKnown ? state.conditions.windMph : null,
      rain: state.conditions.rainKey,
      tempC: state.conditions.tempC,
      elevationM: state.elevationM,
      clubs: state.clubs,
      headMph: state.compass?.headMph,
      crossMph: state.compass?.crossMph,
    });
  }

  maybeTrackShotRecommendation(rec) {
    if (!rec || rec.state !== "ready") return;
    const sig = [rec.playsLikeYards, rec.club?.id, rec.clubSteps, this.shotSetup?.windOnShot, rec.rainYards, rec.tempYards].join("|");
    if (sig === this.shotRecSig) return;
    this.shotRecSig = sig;
    trackShotCaddieEvent(ShotCaddieEvents.RECOMMENDATION_GENERATED, { club: rec.club?.name }, this.shotAnalytics());
  }

  onShotDistance(value) {
    this.shotTarget = String(value ?? "");
    const rec = this.shotRecommendation();
    const slot = document.getElementById("fwShotResult");
    if (slot) slot.innerHTML = renderShotResult(rec, this.ensureShotBag().units === "m" ? "m" : "yd");
    const yards = Number(this.shotTarget);
    if (this.shotTarget !== "" && Number.isFinite(yards) && yards >= 1 && this.shotTarget !== this.shotDistanceTracked) {
      this.shotDistanceTracked = this.shotTarget;
      trackShotCaddieEvent(ShotCaddieEvents.DISTANCE_ENTERED, {}, this.shotAnalytics());
    }
    this.maybeTrackShotRecommendation(rec);
  }

  onShotUnits(units) {
    const bag = this.ensureShotBag();
    this.shotBag = setShotClubUnits(bag, units);
    saveShotClubs(this.shotBag);
    this.shotRecSig = "";
    this.render();
  }

  onShotWind(wind) {
    this.ensureShotBag();
    this.shotWindManual = true;
    this.shotSetup = { ...this.shotSetup, windOnShot: wind };
    saveShotSetup(this.shotSetup);
    this.render();
  }

  onShotGround(ground) {
    this.ensureShotBag();
    this.shotSetup = { ...this.shotSetup, ground };
    saveShotSetup(this.shotSetup);
    this.render();
  }

  onShotHour(hourUnix) {
    this.ensureShotBag();
    this.shotSetup = {
      ...this.shotSetup,
      hourUnix: Number.isFinite(hourUnix) ? hourUnix : null,
      hourTeeTime: Number.isFinite(hourUnix) ? this.selectedTeeTime : null,
      hourDateKey: Number.isFinite(hourUnix) ? this.selectedDateKey : null,
    };
    saveShotSetup(this.shotSetup);
    this.shotRecSig = "";
    this.render();
  }

  getWindCaddieState() {
    const bag = this.ensureShotBag();
    const day = this.dayScores?.[this.selectedDateKey] || {};
    const briefing = this.norm
      ? windBriefingFromApp({
          hourly: this.norm.hourly || [],
          current: this.norm.current || null,
          teeTimeUnix: this.selectedTeeTime,
          windowHours: 5,
          units: this.units,
          tzOffset: this.norm.timezoneOffset || 0,
          bestTeeUnix: day.bestTeeTimeUnix || null,
          bestWindowLabel: day.bestWindowLabel || day.bestTeeTime || "",
          clubs: bag.clubs,
          elevationM: courseElevationM(this.selectedCourse),
        })
      : null;
    return {
      hasWeather: Boolean(this.norm),
      loading: Boolean(this.weatherLoading && !this.norm),
      briefing,
      units: bag.units === "m" ? "m" : "yd",
    };
  }

  onShotClubCarry(id, value) {
    const bag = this.ensureShotBag();
    const next = setShotClubCarry(bag, id, value);
    if (!next) return;
    this.shotBag = next;
    saveShotClubs(this.shotBag);
    this.shotRecSig = "";
  }

  render() {
    mountCourseHeader(document.getElementById("fwCourseHeaderMount"), this.selectedCourse, {
      onChange: () => this.navigate("courses"),
      isFavourite: this.persistence.isFavourite(this.selectedCourse),
      onToggleFavourite: (course) => this.toggleFavourite(course),
      onShare: () => this.onShareCourse(),
      showFavourite: featureOn("favouriteCourses"),
      showMore: true,
      onMore: () => this.openMore(),
    });

    const main = document.getElementById("fwMain");
    if (!main) return;

    if (this.activeTab === "home") {
      const coursesHtml = this.selectedCourse ? "" : renderCoursesView(this.coursesViewProps());
      main.innerHTML = renderHomeView({ ...this.getHomeState(), coursesHtml });
      wireHomeView(main, {
        onNavigate: (tab) => this.navigate(tab),
        onSelectCourse: (id) => this.selectCourse(id, { source: "home" }),
        onGoForecast: () => this.navigate("forecast"),
        onOpenBestWeek: () => this.openBestWeek(),
        onNearby: () => this.findNearbyCourses(),
        onToggleFavourite: (id) => this.toggleFavourite(id),
        onShare: () => this.onShareCourse(),
        onPremium: (id) => this.openPremium(id),
      });
      if (!this.selectedCourse) this.wireCourses(main);
    } else if (this.activeTab === "courses") {
      main.innerHTML = renderCoursesView(this.coursesViewProps());
      this.wireCourses(main);
    } else if (this.activeTab === "forecast") {
      const state = this.getForecastState();
      const extras = this.forecastExtras(state);
      const dimensions = this.dimensionsFor(state);
      state.dimensionsHtml = state.weatherLoading && !state.verdict ? "" : dimensions.html;
      state.scoreCaption = dimensions.scoreCaption;
      state.safetyActive = dimensions.safetyActive;
      state.showSaveRound = featureOn("savedRounds");
      state.roundLimitNote = this.roundLimitNote;
      state.extendedOutlookHtml = extras.extendedOutlookHtml;
      state.radarHtml = extras.radarHtml;
      state.sponsoredHtml = extras.sponsoredHtml;
      state.eveningHtml = state.weatherLoading && !state.verdict ? "" : extras.eveningHtml;
      state.premiumHtml = extras.premiumHtml;
      const day = state.dayScores?.[state.selectedDateKey] || {};
      const selectedBest = day.bestScore ?? day.score;
      state.anyPlayable = anyPlayableScore([selectedBest]);
      state.clothing = state.verdict ? clothingAdvice({ metrics: state.verdict.metrics, message: state.verdict.message }) : [];
      state.bestTeeUnix = day.bestTeeTimeUnix || null;
      state.showJumpBest = Boolean(state.bestTeeUnix && state.selectedTeeTime && state.bestTeeUnix !== state.selectedTeeTime);
      state.nextGoodDay = (state.days || []).find((item) => {
        if (item.dateKey === state.selectedDateKey) return false;
        const score = state.dayScores?.[item.dateKey]?.bestScore;
        return Number.isFinite(score) && score >= 65 && score > (state.verdict?.score ?? 0);
      }) || null;
      main.innerHTML = renderForecastView(state);
      wireSponsoredGolfCards(main);
      wireForecastView(main, {
        onNavigate: (tab) => this.navigate(tab),
        onRetry: () => this.loadWeather(),
        onDaySelect: (key) => this.onDaySelect(key),
        onTeeTimeChange: (t) => this.onTeeTimeChange(t),
        onHolesChange: (h) => this.onHolesChange(h),
        onPracticeHoles: (h) => this.onPracticeHoles(h),
        onUseBetterTee: (t) => this.onUseBetterTee(t),
        onSaveRound: () => this.saveCurrentRound(),
        onJumpBest: () => {
          if (state.bestTeeUnix) this.onUseBetterTee(state.bestTeeUnix);
        },
        onShareScore: () => this.onShareCourse(),
        onAlertInterestOpen: () => {},
        onSaveAlertInterest: () => this.saveAlertInterest(),
        onToggleFavourite: () => this.toggleFavourite(this.selectedCourse),
        onWhyScore: () => track(AnalyticsEvents.WHY_SCORE_OPENED),
        onHourlyExpand: () => {
          this.hourlyExpanded = true;
          track(AnalyticsEvents.HOURLY_EXPANDED);
        },
        onPremium: (id) => this.openPremium(id),
        onPlanShot: () => this.navigate("caddie"),
        getScore: () => state.verdict?.score,
        getFactors: () => state.verdict?.factors,
        getDecision: () => state.decision,
        getVerdict: () => state.verdict,
        getBetterTee: () => state.betterTee,
      });
      wireSoftGate(main, () => this.navigate("account"));
    } else if (this.activeTab === "rounds") {
      const savedOn = featureOn("savedRounds");
      main.innerHTML = renderRoundsView({
        upcoming: savedOn ? this.persistence.getUpcomingRounds() : [],
        past: savedOn ? this.persistence.getPastRounds() : [],
        summaries: this.roundSummaries,
        loading: this.roundLoading,
        units: this.units,
        alerts: this.roundAlerts,
        alertHtml: this.alertsLockedHtml(),
        historyByRound: this.historyByRound(),
        editingId: this.editingRoundId,
        showExtended: isAdvancedDev() && savedOn,
        disabled: isAdvancedDev() && !savedOn,
      });
      wireRoundsView(main, {
        onOpen: (id) => this.openRound(id),
        onDelete: (id) => this.deleteRound(id),
        onPlayAgain: (id) => this.playAgain(id),
        onEdit: (id) => {
          this.editingRoundId = id;
          this.render();
        },
        onCancelEdit: () => {
          this.editingRoundId = null;
          this.render();
        },
        onSaveEdit: (id, patch) => this.saveRoundEdit(id, patch),
        onDismissAlert: (fingerprint) => this.dismissAlert(fingerprint),
      });
      wireSoftGate(main, () => this.navigate("account"));
    } else if (this.activeTab === "caddie") {
      if ((this.shotPanel || "hub") === "hub") {
        main.innerHTML = `
          <div class="fw-view fw-view-caddies">
            <h1 class="fw-page-title">Caddies</h1>
            <p class="fw-planning-intro">Two jobs. Pick the one you need.</p>
            <button type="button" class="fw-caddie-card fw-caddie-card--shot" id="fwOpenShotCaddie">
              <span class="fw-caddie-icon fw-caddie-icon--shot" aria-hidden="true"></span>
              <strong>Shot Caddie</strong>
              <span>What to hit for this shot</span>
            </button>
            <button type="button" class="fw-caddie-card fw-caddie-card--wind" id="fwOpenWindCaddie">
              <span class="fw-caddie-icon fw-caddie-icon--wind" aria-hidden="true"></span>
              <strong>Wind Caddie</strong>
              <span>How the wind plays your round</span>
            </button>
          </div>`;
        main.querySelector("#fwOpenShotCaddie")?.addEventListener("click", () => {
          this.shotPanel = "shot";
          this.render();
        });
        main.querySelector("#fwOpenWindCaddie")?.addEventListener("click", () => {
          this.shotPanel = "wind";
          this.render();
        });
      } else if (this.shotPanel === "wind") {
        const windState = this.getWindCaddieState();
        const maxWind = Math.max(...(windState.briefing?.hours || []).map(hour => hour.windMph ?? 0), 0);
        windState.sponsoredHtml = renderSponsoredGolfCard(selectSponsoredPlacement({
          affiliateCards: devFeatures.affiliateCards,
          monetisationHooks: featureOn("monetisationHooks"),
          surface: "wind",
          metrics: { avgWind: maxWind },
        }));
        main.innerHTML = renderWindCaddieView(windState);
        wireSponsoredGolfCards(main);
        wireWindCaddieView(main, {
          onForecast: () => this.navigate(this.selectedCourse ? "forecast" : "courses"),
          onBack: () => {
            this.shotPanel = "hub";
            this.render();
          },
          onPlanShot: () => {
            this.shotPanel = "shot";
            this.render();
          },
        });
      } else {
      const shotState = this.getShotState();
      main.innerHTML = renderShotCaddieView(shotState);
      wireShotCaddieView(main, {
        onForecast: () => this.navigate(this.selectedCourse ? "forecast" : "courses"),
        onBack: () => {
          this.shotPanel = this.shotPanel === "clubs" ? "shot" : "hub";
          this.render();
        },
        onClubs: () => {
          this.shotPanel = "clubs";
          this.render();
        },
        onDistance: (value) => this.onShotDistance(value),
        onUnits: (units) => this.onShotUnits(units),
        onWind: (wind) => this.onShotWind(wind),
        onHour: (hour) => this.onShotHour(hour),
        onClubCarry: (id, value) => this.onShotClubCarry(id, value),
        onPointAtTarget: () => void this.onShotPointAtTarget(),
        onWindCaddie: () => {
          this.shotPanel = "wind";
          this.render();
        },
      });
      if (shotState.panel === "shot" && shotState.hasWeather) {
        this.ensureShotCompass();
        this.maybeShotGeolocation();
        const testHeading = new URLSearchParams(location.search).get("shotHeading");
        if (testHeading != null && Number.isFinite(Number(testHeading))) {
          this.shotCompass.setHeadingForTest(Number(testHeading));
          if (!this.shotWindManual) {
            this.applyCompassWindSegment(this.shotConditionsOnly(), this.shotCompass.shotBearing());
          }
        }
        this.updateShotCompassDom();
        this.maybeTrackShotRecommendation(this.shotRecommendation());
      }
      }
    } else if (this.activeTab === "alerts") {
      main.innerHTML = renderAlertsView({
        alerts: this.roundAlerts,
        lockedHtml: !featureOn("weatherAlerts")
          ? `<p class="fw-muted">Weather alerts are turned off in this preview.</p>`
          : this.alertsLockedHtml(),
      });
      wireAlerts(main, { onDismiss: (fingerprint) => this.dismissAlert(fingerprint) });
      wireSoftGate(main, () => this.navigate("account"));
    } else if (this.activeTab === "society") {
      const locked =
        featureOn("societyWeather") && !canAccess("society", getEntitlementTier())
          ? renderSoftGate({
              title: "Society weather",
              body: "Score a run of tee times on Premium preview. The page stays on this device.",
            })
          : "";
      const off = !featureOn("societyWeather");
      main.innerHTML = off
        ? `<div class="fw-view"><h1 class="fw-page-title">Society</h1><p class="fw-muted">Society weather is currently unavailable.</p></div>`
        : renderSocietyView({
            courses: this.societyCourses(),
            form: { ...this.societyForm, courseId: this.societyForm.courseId || this.selectedCourse?.id || "" },
            result: this.societyResult,
            error: this.societyError,
            loading: this.societyLoading,
            lockedHtml: locked,
          });
      wireSocietyView(main, { onScore: (form) => this.scoreSociety(form) });
      wireSoftGate(main, () => this.navigate("account"));
    } else if (this.activeTab === "account") {
      main.innerHTML = featureOn("premiumShell")
        ? renderAccountView({ tier: getEntitlementTier() })
        : `<div class="fw-view"><h1 class="fw-page-title">Account</h1><p class="fw-muted">Account preview is turned off.</p></div>`;
      wireAccountView(main, { onTier: (tier) => this.setTier(tier) });
    } else if (this.activeTab === "settings") {
      const showPreferences = featureOn("golferPreferences");
      let preferences = null;
      if (showPreferences) {
        try {
          preferences = loadGolferPreferences();
        } catch {
          preferences = null;
        }
      }
      main.innerHTML = renderSettingsView({
        notificationMode: this.notifications.mode,
        showPreferences,
        preferences,
      });
      wireSettingsView(main, {
        onPreferencesChange: (prefs) => {
          try {
            return saveGolferPreferences(prefs);
          } catch {
            return false;
          }
        },
      });
    }

    const note = this.offlineNote();
    if (note) main.insertAdjacentHTML("afterbegin", note);
    setActiveTab(this.activeTab);

    if (typeof lucide !== "undefined") lucide.createIcons();
  }
}

function paintLucideIcons() {
  if (typeof lucide !== "undefined") lucide.createIcons();
}

if (typeof document !== "undefined" && typeof document.querySelector === "function") {
  const lucideScript = document.querySelector('script[src*="lucide"]');
  if (lucideScript) lucideScript.addEventListener("load", paintLucideIcons);
}

document.addEventListener("DOMContentLoaded", () => {
  const app = new FairwayApp();
  app.init();
});
