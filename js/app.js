import { BACKGROUND_TRACK, MEMBERS } from "./members.js?v=11";
import { renderCharacterSVG } from "./characters.js?v=4";
import { PartyAudio } from "./audio.js?v=4";
import { PartyFXCanvas } from "./particles.js?v=4";
import { MusicPlayer } from "./music.js?v=11";

const VIEW_W = 1440;
const VIEW_H = 820;

// State
let activeMemberId = null;
let isDancing = false;
let midnightCelebrated = false;
let kostLightsBright = true;
let wasDragged = false;
let dragState = null;
let lastFinaleSecond = null;
let previewCountdownTimer = null;

// Elements
const doorIntro = document.getElementById("doorIntro");
const appShell = document.getElementById("appShell");
const stageViewport = document.getElementById("stageViewport");
const scenePanWrap = document.getElementById("scenePanWrap");
const cameraRig = document.getElementById("cameraRig");
const sceneSvg = document.getElementById("sceneSvg");
const skyFlashRect = document.getElementById("skyFlashRect");
const skyFlashStop = document.getElementById("skyFlashStop");
const starsLayer = document.getElementById("starsLayer");
const stringLightsLayer = document.getElementById("stringLightsLayer");
const charactersLayer = document.getElementById("charactersLayer");
const midnightBanner = document.getElementById("midnightBanner");
const fxCanvas = document.getElementById("fxCanvas");

const countdownBanner = document.getElementById("countdownBanner");
const finaleCountdown = document.getElementById("finaleCountdown");
const finaleNumber = document.getElementById("finaleNumber");
const cdKicker = document.getElementById("cdKicker");
const cdDays = document.getElementById("cdDays");
const cdHours = document.getElementById("cdHours");
const cdMinutes = document.getElementById("cdMinutes");
const cdSeconds = document.getElementById("cdSeconds");
const npEq = document.getElementById("npEq");
const npText = document.getElementById("npText");

const identityCard = document.getElementById("identityCard");
const idFaceImg = document.getElementById("idFaceImg");
const idName = document.getElementById("idName");
const idSongLink = document.getElementById("idSongLink");
const idSongLabel = document.getElementById("idSongLabel");

// Audio, Real-Artist Music & FX
const reducedMotionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
const audioFx = new PartyAudio();
const music = new MusicPlayer((playing, track, fallbackMode) => {
  npEq.classList.toggle("is-playing", Boolean(playing));
  if (!track) return;
  if (fallbackMode === "open-link") {
    npText.textContent = `${track.songTitle || track.title} - Open track`;
  } else {
    npText.textContent = `${track.songTitle || track.title} - ${track.songArtist || track.artist}`;
  }
});

const fx = new PartyFXCanvas(fxCanvas, audioFx, {
  reducedMotion: reducedMotionMQ.matches,
  onFlash: (color) => flashSky(color)
});

reducedMotionMQ.addEventListener("change", (e) => {
  fx.setReducedMotion(e.matches);
});

function ensureMusicUnlocked(fadeInMs = 1900) {
  if (music.unlocked) return;
  music.unlock();
  if (activeMemberId === null) {
    playBackgroundMusic(fadeInMs);
  }
}

function playBackgroundMusic(fadeInMs = 950) {
  music.playTrack(BACKGROUND_TRACK, { fadeInMs });
  npText.textContent = `${BACKGROUND_TRACK.title} - ${BACKGROUND_TRACK.artist}`;
  npEq.classList.add("is-playing");
}

function playMemberMusic(member) {
  music.playTrack(member, { fadeInMs: 520 });
  npText.textContent = `${member.songTitle} - ${member.songArtist}`;
}

// Scene Atmosphere
function buildAtmosphere() {
  let starsHtml = "";
  for (let i = 0; i < 86; i++) {
    const x = Math.round(Math.random() * VIEW_W);
    const y = Math.round(Math.random() * 245);
    const r = (0.9 + Math.random() * 1.9).toFixed(1);
    const delay = (Math.random() * 3.5).toFixed(2);
    const color = i % 6 === 0 ? "#ffe8a3" : "#ffffff";
    starsHtml += `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" class="star-dot" style="animation-delay:${delay}s" />`;
  }
  starsLayer.innerHTML = starsHtml;

  const spans = [
    { p0: [56, 290], p1: [420, 356], p2: [686, 298], n: 12 },
    { p0: [686, 298], p1: [870, 364], p2: [1062, 346], n: 8 },
    { p0: [1062, 346], p1: [1250, 388], p2: [1412, 326], n: 8 }
  ];
  const colors = ["#fff3b0", "#ffd166", "#ffb703", "#ffe5ec"];
  let bulbs = "";
  spans.forEach((sp, si) => {
    for (let i = 1; i < sp.n; i++) {
      const t = i / sp.n;
      const omt = 1 - t;
      const bx = omt * omt * sp.p0[0] + 2 * omt * t * sp.p1[0] + t * t * sp.p2[0];
      const by = omt * omt * sp.p0[1] + 2 * omt * t * sp.p1[1] + t * t * sp.p2[1];
      const col = colors[(i + si) % colors.length];
      const delay = ((i * 0.31 + si * 0.4) % 2.4).toFixed(2);
      bulbs += `
        <circle cx="${bx.toFixed(1)}" cy="${(by + 5).toFixed(1)}" r="10" fill="${col}" opacity="0.2" class="fairy-bulb" style="animation-delay:${delay}s" />
        <circle cx="${bx.toFixed(1)}" cy="${(by + 5).toFixed(1)}" r="4" fill="${col}" />
      `;
    }
  });
  stringLightsLayer.insertAdjacentHTML("beforeend", bulbs);
}

function renderCharacters() {
  charactersLayer.innerHTML = MEMBERS.map((m) => renderCharacterSVG(m)).join("");
  charactersLayer.querySelectorAll(".char-node").forEach((node) => {
    const id = Number(node.getAttribute("data-member-id"));
    node.addEventListener("click", (e) => {
      if (wasDragged) {
        e.stopPropagation();
        return;
      }
      e.stopPropagation();
      ensureMusicUnlocked();
      focusMember(id);
    });
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        ensureMusicUnlocked();
        focusMember(id);
      }
    });
  });
}

// Coordinate math matching `preserveAspectRatio="xMidYMid meet"` inside `scenePanWrap`
function svgToWrapNorm(svgX, svgY) {
  const rect = scenePanWrap.getBoundingClientRect();
  const vw = rect.width || window.innerWidth;
  const vh = rect.height || window.innerHeight;
  const meetScale = Math.min(vw / VIEW_W, vh / VIEW_H);
  const offsetX = (vw - VIEW_W * meetScale) / 2;
  const offsetY = (vh - VIEW_H * meetScale) / 2;
  return {
    nx: (svgX * meetScale + offsetX) / vw,
    ny: (svgY * meetScale + offsetY) / vh,
    px: svgX * meetScale + offsetX,
    py: svgY * meetScale + offsetY
  };
}

function syncFXAnchors() {
  fx.setAnchors({
    sparkler: svgToWrapNorm(130, 476),
    bbq: svgToWrapNorm(1074, 646),
    petasan: svgToWrapNorm(298, 690)
  });
}

function centerInitialScroll() {
  const maxScrollX = Math.max(0, stageViewport.scrollWidth - stageViewport.clientWidth);
  const maxScrollY = Math.max(0, stageViewport.scrollHeight - stageViewport.clientHeight);
  stageViewport.scrollLeft = Math.round(maxScrollX * 0.5);
  stageViewport.scrollTop = Math.round(maxScrollY * 0.35);
}

function applyCameraTransform(member) {
  if (!member) {
    cameraRig.style.transform = "translate3d(0px, 0px, 0px) scale(1)";
    return;
  }

  const isPannableMobile = window.innerWidth <= 1180;
  const pt = svgToWrapNorm(member.focusX, member.focusY);

  if (isPannableMobile) {
    // Scroll viewport smoothly to center the tapped friend on the pannable canvas
    const targetLeft = pt.px - stageViewport.clientWidth * 0.5;
    const targetTop = pt.py - stageViewport.clientHeight * 0.44;
    stageViewport.scrollTo({
      left: Math.max(0, targetLeft),
      top: Math.max(0, targetTop),
      behavior: "smooth"
    });
    cameraRig.style.transform = "translate3d(0px, 0px, 0px) scale(1)";
    return;
  }

  const rect = scenePanWrap.getBoundingClientRect();
  const vw = rect.width || window.innerWidth;
  const vh = rect.height || window.innerHeight;
  const zoom = 2.25;
  const cx = vw / 2;
  const cy = vh / 2;
  const tx = member.id <= 5 ? vw * 0.34 : vw * 0.66;
  const ty = vh * 0.52;

  const dx = tx - cx - (pt.px - cx) * zoom;
  const dy = ty - cy - (pt.py - cy) * zoom;
  cameraRig.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px) scale(${zoom})`;
}

// Zoom in / out & automatic real song switching
function focusMember(id) {
  const member = MEMBERS.find((m) => m.id === id);
  if (!member) return;
  activeMemberId = id;

  stageViewport.classList.add("is-zoomed");
  charactersLayer.querySelectorAll(".char-node").forEach((n) => {
    n.classList.toggle("is-focused", Number(n.getAttribute("data-member-id")) === id);
  });

  identityCard.style.setProperty("--card-accent", member.accent);
  idFaceImg.src = member.photo;
  idFaceImg.alt = member.name;
  idName.textContent = member.name;
  idSongLink.href = member.listenUrl || "#";
  idSongLabel.textContent = `${member.songTitle} - ${member.songArtist}`;

  identityCard.hidden = false;
  identityCard.classList.toggle("dock-left", member.id >= 6);
  applyCameraTransform(member);
  playMemberMusic(member);
}

function zoomOut() {
  if (activeMemberId === null) return;
  activeMemberId = null;
  stageViewport.classList.remove("is-zoomed");
  charactersLayer.querySelectorAll(".char-node").forEach((n) => n.classList.remove("is-focused"));
  identityCard.hidden = true;
  applyCameraTransform(null);
  if (music.unlocked) playBackgroundMusic();
}

function stepMember(delta) {
  if (activeMemberId === null) return;
  const idx = MEMBERS.findIndex((m) => m.id === activeMemberId);
  const next = MEMBERS[(idx + delta + MEMBERS.length) % MEMBERS.length];
  focusMember(next.id);
}

// Interactions (item-driven only, zero buttons, zero cheesy text)
function flashSky(color) {
  skyFlashStop.setAttribute("stop-color", color);
  skyFlashRect.setAttribute("opacity", "0.34");
  window.setTimeout(() => {
    skyFlashRect.setAttribute("opacity", "0");
  }, 190);
}

function triggerJumpReaction() {
  charactersLayer.querySelectorAll(".char-node").forEach((n) => {
    n.classList.remove("is-jumping");
    void n.getBoundingClientRect();
    n.classList.add("is-jumping");
    window.setTimeout(() => n.classList.remove("is-jumping"), 1200);
  });
}

function triggerPetasan() {
  const pt = svgToWrapNorm(298, 690);
  fx.triggerPetasan(pt.nx, pt.ny, 7);
  stageViewport.classList.remove("is-shaking");
  void stageViewport.offsetWidth;
  stageViewport.classList.add("is-shaking");
  window.setTimeout(() => stageViewport.classList.remove("is-shaking"), 460);
  triggerJumpReaction();
}

function triggerBBQ() {
  const grill = svgToWrapNorm(1074, 646);
  fx.triggerBBQBurst(grill.nx, grill.ny);
}

function toggleGroupDance() {
  isDancing = !isDancing;
  stageViewport.classList.toggle("is-dancing", isDancing);
  if (!isDancing) fx.spawnConfettiShower(36);
}

function triggerJubelEffect() {
  const p = svgToWrapNorm(420, 320);
  fx.burstSparkles(p.nx, p.ny, "#38a3d1", []);
}

function triggerFlagEffect() {
  const flag = document.getElementById("indoFlag");
  flag.classList.add("is-fast");
  const p = svgToWrapNorm(138, 240);
  fx.burstSparkles(p.nx, p.ny, "#ce1126", []);
  window.setTimeout(() => flag.classList.remove("is-fast"), 2200);
}

function triggerKostLights() {
  kostLightsBright = !kostLightsBright;
  document.querySelectorAll("#kostWindows rect").forEach((r, idx) => {
    const lit = kostLightsBright ? idx % 3 !== 1 : idx % 2 === 0;
    r.setAttribute("fill", lit ? "url(#kostWindowLit)" : "url(#kostWindowNight)");
  });
}

function showFinaleNumber(label, isFinal = false) {
  finaleCountdown.hidden = false;
  finaleNumber.textContent = label;
  finaleNumber.style.animation = "none";
  void finaleNumber.offsetWidth;
  finaleNumber.style.animation = "";
  audioFx.playTick(isFinal);
}

function launchGrandFinale() {
  midnightBanner.classList.add("is-visible");
  triggerJumpReaction();
  fx.spawnConfettiShower(160);

  // Wave 1: wide golden & rose opening salvo
  fx.launchBarrage(10);
  const pt = svgToWrapNorm(298, 690);
  fx.triggerPetasan(pt.nx, pt.ny, 9);

  // Wave 2: heart + willow + ring sky celebration
  window.setTimeout(() => {
    fx.launchFirework(0.18, 0.2, "heart");
    fx.launchFirework(0.5, 0.14, "star");
    fx.launchFirework(0.82, 0.2, "heart");
    fx.launchBarrage(8);
  }, 1500);

  // Wave 3: final shimmering encore
  window.setTimeout(() => {
    fx.launchFirework(0.32, 0.18, "willow");
    fx.launchFirework(0.68, 0.18, "willow");
    fx.launchBarrage(9);
    fx.spawnConfettiShower(120);
  }, 3200);
}

function runThreeTwoOneSequence() {
  if (previewCountdownTimer) return;
  if (activeMemberId !== null) zoomOut();
  ensureMusicUnlocked(900);

  const steps = ["3", "2", "1", "2027"];
  let idx = 0;

  const tick = () => {
    const label = steps[idx];
    const isFinal = idx === steps.length - 1;
    showFinaleNumber(label, isFinal);
    if (isFinal) {
      window.clearInterval(previewCountdownTimer);
      previewCountdownTimer = null;
      launchGrandFinale();
      window.setTimeout(() => {
        finaleCountdown.hidden = true;
      }, 1700);
    }
    idx += 1;
  };

  tick();
  previewCountdownTimer = window.setInterval(tick, 1000);
}

// Real Countdown to January 1, 2027 00:00:00 local time
function updateRealCountdown() {
  const now = new Date();
  const target = new Date(2027, 0, 1, 0, 0, 0);
  const diff = target.getTime() - now.getTime();

  if (diff <= 0) {
    cdKicker.textContent = "HAPPY NEW YEAR 2027";
    cdDays.textContent = "00";
    cdHours.textContent = "00";
    cdMinutes.textContent = "00";
    cdSeconds.textContent = "00";
    if (!midnightCelebrated) {
      midnightCelebrated = true;
      showFinaleNumber("2027", true);
      launchGrandFinale();
      window.setTimeout(() => {
        finaleCountdown.hidden = true;
      }, 1800);
    }
    return;
  }

  const totalSec = Math.ceil(diff / 1000);
  cdKicker.textContent = "NEW YEAR 2027";
  cdDays.textContent = String(Math.floor(totalSec / 86400)).padStart(2, "0");
  cdHours.textContent = String(Math.floor((totalSec % 86400) / 3600)).padStart(2, "0");
  cdMinutes.textContent = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  cdSeconds.textContent = String(totalSec % 60).padStart(2, "0");

  // Automatic 3.. 2.. 1.. countdown right before midnight!
  if (totalSec <= 3 && totalSec >= 1 && lastFinaleSecond !== totalSec) {
    lastFinaleSecond = totalSec;
    if (activeMemberId !== null) zoomOut();
    showFinaleNumber(String(totalSec), false);
  }
}

function setupDragToPan() {
  const startDrag = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    wasDragged = false;
    dragState = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startScrollLeft: stageViewport.scrollLeft,
      startScrollTop: stageViewport.scrollTop,
      moved: false
    };
  };

  const moveDrag = (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    if (!dragState.moved && Math.hypot(dx, dy) > 6) {
      dragState.moved = true;
      wasDragged = true;
      stageViewport.classList.add("is-dragging");
      try {
        stageViewport.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    if (dragState.moved) {
      stageViewport.scrollLeft = dragState.startScrollLeft - dx;
      stageViewport.scrollTop = dragState.startScrollTop - dy;
    }
  };

  const endDrag = (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const didMove = dragState.moved;
    dragState = null;
    stageViewport.classList.remove("is-dragging");
    try {
      stageViewport.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (didMove) {
      window.setTimeout(() => {
        wasDragged = false;
      }, 80);
    }
  };

  stageViewport.addEventListener("pointerdown", startDrag);
  stageViewport.addEventListener("pointermove", moveDrag);
  stageViewport.addEventListener("pointerup", endDrag);
  stageViewport.addEventListener("pointercancel", endDrag);
}

function wireEvents() {
  setupDragToPan();

  // Tapping the countdown banner lets you preview the 3.. 2.. 1.. & grand fireworks finale anytime (no extra button!)
  countdownBanner?.addEventListener("click", (e) => {
    e.stopPropagation();
    runThreeTwoOneSequence();
  });
  countdownBanner?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      runThreeTwoOneSequence();
    }
  });

  scenePanWrap.addEventListener("click", (e) => {
    if (wasDragged) return;
    ensureMusicUnlocked();
    if (e.target.closest(".char-node, .interactive-prop")) return;
    if (activeMemberId !== null) {
      zoomOut();
      return;
    }
    const rect = scenePanWrap.getBoundingClientRect();
    const nx = Math.max(0.06, Math.min(0.94, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.06, Math.min(0.55, (e.clientY - rect.top) / rect.height));
    fx.launchFirework(nx, ny);
  });

  sceneSvg.querySelectorAll(".interactive-prop").forEach((prop) => {
    const action = prop.getAttribute("data-action");
    const run = () => {
      ensureMusicUnlocked();
      if (activeMemberId !== null) zoomOut();
      if (action === "petasan") triggerPetasan();
      if (action === "bbq") triggerBBQ();
      if (action === "dance") toggleGroupDance();
      if (action === "jubel") triggerJubelEffect();
      if (action === "flag") triggerFlagEffect();
      if (action === "kost") triggerKostLights();
    };
    prop.addEventListener("click", (e) => {
      if (wasDragged) {
        e.stopPropagation();
        return;
      }
      e.stopPropagation();
      run();
    });
    prop.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        run();
      }
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") zoomOut();
    else if (e.key === "ArrowLeft" && activeMemberId !== null) stepMember(-1);
    else if (e.key === "ArrowRight" && activeMemberId !== null) stepMember(1);
  });

  window.addEventListener("resize", () => {
    fx.resize();
    syncFXAnchors();
    if (activeMemberId !== null) {
      const m = MEMBERS.find((x) => x.id === activeMemberId);
      if (m) applyCameraTransform(m);
    }
  });
}

function setupDoorIntro() {
  if (!doorIntro) return;
  let opened = false;
  const openDoors = () => {
    if (opened) return;
    opened = true;
    // Opening the doors smoothly fades in Last Christmas - Wham! over 1.9 seconds
    ensureMusicUnlocked(1900);
    doorIntro.classList.add("is-open");
    appShell.classList.remove("is-behind-doors");

    if (!reducedMotionMQ.matches) {
      window.setTimeout(() => {
        fx.launchFirework(0.24, 0.2, "peony");
        window.setTimeout(() => fx.launchFirework(0.76, 0.18, "heart"), 420);
        window.setTimeout(() => fx.launchFirework(0.5, 0.16, "star"), 820);
      }, 360);
    }

    window.setTimeout(() => {
      doorIntro.hidden = true;
    }, 1350);
  };

  doorIntro.addEventListener("click", openDoors);
  doorIntro.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openDoors();
    }
  });
}

function init() {
  buildAtmosphere();
  renderCharacters();
  wireEvents();
  setupDoorIntro();
  fx.start();
  syncFXAnchors();
  centerInitialScroll();
  updateRealCountdown();
  window.setInterval(updateRealCountdown, 1000);
  music.preload();
}

init();
