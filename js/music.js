// Native HTML5 Real-Artist Audio Engine
// Plays official Apple Music / Deezer 30-second previews directly with ZERO YouTube iframe,
// ZERO Error 150/101 embed restrictions, ZERO ads, and ZERO visible player UI.

export class MusicPlayer {
  constructor(onStatusChange = () => {}) {
    this.onStatusChange = onStatusChange;
    this.audioEl = new Audio();
    this.audioEl.loop = true;
    this.audioEl.preload = "auto";
    this.audioEl.volume = 0;

    this.activeKey = null;
    this.activeTrack = null;
    this.unlocked = false;
    this.bgResumeTime = 0;
    this.deezerCache = new Map();
    this.fadeRafId = null;

    this.audioEl.addEventListener("playing", () => {
      this.onStatusChange(true, this.activeTrack);
    });

    this.audioEl.addEventListener("error", () => {
      if (this.activeTrack?.fallbackPreviewUrl && this.audioEl.src !== this.activeTrack.fallbackPreviewUrl) {
        this.playUrl(this.activeTrack.fallbackPreviewUrl, 0, this.activeTrack, 600);
        return;
      }
      this.onStatusChange(false, this.activeTrack, "open-link");
    });
  }

  preload() {
    // Warm up background track preview gently so first tap responds immediately
  }

  unlock() {
    this.unlocked = true;
  }

  fadeTo(target = 0.85, durationMs = 1400) {
    if (this.fadeRafId) {
      cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
    const startVol = Math.max(0, Math.min(1, this.audioEl.volume));
    const endVol = Math.max(0, Math.min(1, target));
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / Math.max(1, durationMs));
      // Smooth ease-out curve for natural musical swell
      const eased = 1 - Math.pow(1 - t, 3);
      this.audioEl.volume = startVol + (endVol - startVol) * eased;
      if (t < 1) {
        this.fadeRafId = requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
      }
    };
    this.fadeRafId = requestAnimationFrame(step);
  }

  playTrack(track, options = {}) {
    if (!track) return;
    const key = track.slug || track.id;
    const fadeInMs = Number.isFinite(options.fadeInMs) ? options.fadeInMs : 550;

    // Remember playback position of Last Christmas so it resumes smoothly on zoom out
    if (this.activeKey === "bg-last-christmas" && !this.audioEl.paused) {
      this.bgResumeTime = this.audioEl.currentTime || 0;
    }

    if (this.activeKey === key && !this.audioEl.paused) {
      this.fadeTo(0.85, fadeInMs);
      return;
    }

    this.activeKey = key;
    this.activeTrack = track;

    if (!this.unlocked) return;

    if (track.previewUrl) {
      const startAt = track.alwaysFromStart
        ? 0
        : key === "bg-last-christmas"
          ? this.bgResumeTime
          : 0;
      this.playUrl(track.previewUrl, startAt, track, fadeInMs);
      return;
    }

    if (track.deezerQuery) {
      this.playViaDeezerJSONP(track, key, fadeInMs);
      return;
    }

    this.audioEl.pause();
    this.onStatusChange(false, track, "open-link");
  }

  playUrl(url, startTime, track, fadeInMs = 550) {
    try {
      this.audioEl.pause();
      if (this.fadeRafId) {
        cancelAnimationFrame(this.fadeRafId);
        this.fadeRafId = null;
      }
      this.audioEl.volume = 0;

      if (this.audioEl.src !== url) {
        this.audioEl.src = url;
        this.audioEl.load();
      }
      if (startTime > 0) {
        const setPos = () => {
          if (this.audioEl.duration && startTime < this.audioEl.duration) {
            this.audioEl.currentTime = startTime;
          }
        };
        if (this.audioEl.readyState >= 1) {
          setPos();
        } else {
          this.audioEl.addEventListener("loadedmetadata", setPos, { once: true });
        }
      } else {
        this.audioEl.currentTime = 0;
      }

      const promise = this.audioEl.play();
      if (promise && typeof promise.then === "function") {
        promise
          .then(() => {
            this.fadeTo(0.85, fadeInMs);
            this.onStatusChange(true, track);
          })
          .catch(() => {
            this.onStatusChange(false, track, "open-link");
          });
      }
    } catch {
      this.onStatusChange(false, track, "open-link");
    }
  }

  playViaDeezerJSONP(track, key, fadeInMs = 550) {
    const cached = this.deezerCache.get(track.deezerQuery);
    if (cached && cached.expires > Date.now()) {
      this.playUrl(cached.url, 0, track, fadeInMs);
      return;
    }

    const cbName = `dzCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement("script");

    const cleanup = () => {
      delete window[cbName];
      script.remove();
    };

    window[cbName] = (res) => {
      cleanup();
      if (this.activeKey !== key) return;
      const items = Array.isArray(res?.data) ? res.data : [];
      const match =
        items.find((d) => (d.title || "").toLowerCase().includes("secret door") && d.preview) ||
        items.find((d) => d.preview);
      if (match?.preview) {
        this.deezerCache.set(track.deezerQuery, {
          url: match.preview,
          expires: Date.now() + 8 * 60 * 1000
        });
        this.playUrl(match.preview, 0, track, fadeInMs);
      } else {
        this.onStatusChange(false, track, "open-link");
      }
    };

    script.onerror = () => {
      cleanup();
      if (this.activeKey === key) {
        this.onStatusChange(false, track, "open-link");
      }
    };

    script.src = `https://api.deezer.com/search?limit=5&output=jsonp&callback=${cbName}&q=${encodeURIComponent(track.deezerQuery)}`;
    document.head.appendChild(script);
  }
}
