/**
 * ============================================================
 *  AUDIO ENGINE — Subtle SFX & 3-Track Vinyl Music Player
 * ============================================================
 *  Uses synthesized Web Audio API sounds so every interaction
 *  feels alive right away, with zero required external files.
 *
 *  Soundtrack (autoplays with gesture fallback, zero overlapping tracks):
 *    - opening:     "There She Goes" — The La's
 *    - celebration: "Friday I'm in Love" — The Cure
 *    - final:       "Here, There and Everywhere" — The Beatles
 */

window.BirthdayAudio = (function () {
  const MUTE_KEY = "chapter20_muted";
  let audioCtx = null;
  let muted = localStorage.getItem(MUTE_KEY) === "true";

  // Single HTMLAudioElement guarantees no overlapping tracks ever
  let musicEl = null;
  let musicPlaying = false;
  let musicVolume = 0.45;
  let currentTrackKey = "opening";
  let musicStatus = "paused"; // "paused" | "playing" | "fading" | "missing" | "blocked"
  let userPaused = false;
  let fadeTimer = null;
  let unlockAttached = false;
  let musicListeners = [];

  function getTrack(key) {
    const st = window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.assets.soundtrack;
    if (!st) {
      return {
        id: "opening",
        src: "assets/there-she-goes.mp3",
        title: "There She Goes",
        artist: "The La's",
        label: "Opening & Gallery",
        chapters: [0, 1, 2],
      };
    }
    return st[key] || st.opening;
  }

  function getTrackKeyForChapter(chapterIndex) {
    const st = window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.assets.soundtrack;
    if (!st) return "opening";
    for (const key of Object.keys(st)) {
      if (Array.isArray(st[key].chapters) && st[key].chapters.includes(chapterIndex)) {
        return key;
      }
    }
    return "opening";
  }

  function ensureContext() {
    if (muted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, duration, options = {}) {
    const ctx = ensureContext();
    if (!ctx) return;
    const {
      type = "sine",
      gain = 0.08,
      delay = 0,
      slideTo = null,
      attack = 0.01,
    } = options;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + attack);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, gain = 0.05, filterFreq = 1400, delay = 0) {
    const ctx = ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.1, now);

    const vol = ctx.createGain();
    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.03);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(vol);
    vol.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  const synthEffects = {
    click() {
      tone(580, 0.075, { type: "triangle", gain: 0.055, slideTo: 740 });
    },
    envelope() {
      noiseBurst(0.22, 0.045, 1800, 0);
      tone(523.25, 0.2, { type: "sine", gain: 0.05, delay: 0.12 });
      tone(659.25, 0.24, { type: "sine", gain: 0.05, delay: 0.22 });
      tone(783.99, 0.34, { type: "sine", gain: 0.055, delay: 0.32 });
    },
    lightCandle() {
      noiseBurst(0.14, 0.04, 2400, 0);
      tone(880, 0.14, { type: "sine", gain: 0.035, delay: 0.02, slideTo: 1240 });
    },
    blowCandle() {
      noiseBurst(0.55, 0.08, 700, 0);
      tone(392, 0.25, { type: "sine", gain: 0.03, delay: 0.18, slideTo: 280 });
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, 0.45, { type: "sine", gain: 0.045, delay: 0.35 + i * 0.08 });
      });
    },
    flip() {
      noiseBurst(0.09, 0.035, 2200, 0);
      tone(420, 0.09, { type: "triangle", gain: 0.04, slideTo: 620 });
    },
    match() {
      tone(659.25, 0.16, { type: "triangle", gain: 0.055, delay: 0 });
      tone(987.77, 0.28, { type: "sine", gain: 0.055, delay: 0.09 });
    },
    catch() {
      tone(660, 0.1, { type: "sine", gain: 0.045, slideTo: 990 });
    },
    catchGold() {
      tone(880, 0.12, { type: "triangle", gain: 0.055, delay: 0 });
      tone(1318.5, 0.2, { type: "sine", gain: 0.055, delay: 0.07 });
    },
    gachaShake() {
      for (let i = 0; i < 6; i++) {
        tone(170 + (i % 2) * 55, 0.07, {
          type: "square",
          gain: 0.024,
          delay: i * 0.095,
          slideTo: 120,
        });
        noiseBurst(0.05, 0.03, 950, i * 0.095);
      }
    },
    gachaDrop() {
      tone(340, 0.12, { type: "triangle", gain: 0.06, slideTo: 150 });
      tone(220, 0.1, { type: "triangle", gain: 0.045, delay: 0.15, slideTo: 190 });
    },
    gachaReveal(rarity = "COMMON") {
      if (rarity === "EPIC") {
        [493.88, 659.25, 783.99, 987.77, 1318.5].forEach((f, i) => {
          tone(f, 0.48, { type: "triangle", gain: 0.058, delay: i * 0.085 });
          tone(f * 2, 0.3, { type: "sine", gain: 0.018, delay: i * 0.085 + 0.02 });
        });
      } else if (rarity === "RARE") {
        [523.25, 659.25, 783.99].forEach((f, i) => {
          tone(f, 0.34, { type: "sine", gain: 0.055, delay: i * 0.09 });
        });
      } else {
        tone(523.25, 0.22, { type: "sine", gain: 0.05 });
        tone(659.25, 0.28, { type: "sine", gain: 0.05, delay: 0.1 });
      }
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        tone(f, 0.36, { type: "triangle", gain: 0.055, delay: i * 0.11 });
      });
    },
    sparkle() {
      tone(1046.5, 0.14, { type: "sine", gain: 0.032 });
      tone(1567.98, 0.22, { type: "sine", gain: 0.028, delay: 0.06 });
    },
    softError() {
      tone(240, 0.14, { type: "triangle", gain: 0.04, slideTo: 185 });
    },
  };

  function play(name, arg) {
    if (muted) return;
    if (synthEffects[name]) synthEffects[name](arg);
  }

  function ensureMusicEl() {
    if (musicEl) return musicEl;
    musicEl = new Audio();
    musicEl.loop = true;
    musicEl.preload = "none";
    musicEl.volume = musicVolume;
    musicEl.muted = muted;
    musicEl.src = getTrack(currentTrackKey).src;

    musicEl.addEventListener("play", () => {
      musicPlaying = true;
      musicStatus = "playing";
      notifyMusic();
    });
    musicEl.addEventListener("pause", () => {
      if (musicStatus !== "fading") {
        musicPlaying = false;
        if (musicStatus !== "missing") musicStatus = "paused";
        notifyMusic();
      }
    });
    musicEl.addEventListener("error", () => {
      musicPlaying = false;
      musicStatus = "missing";
      notifyMusic();
    });
    return musicEl;
  }

  function clearFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function fadeOutCurrent(durationMs = 600, onDone) {
    clearFade();
    if (!musicEl || !musicPlaying) {
      if (musicEl) {
        musicEl.pause();
        musicEl.volume = musicVolume;
      }
      musicPlaying = false;
      if (musicStatus !== "missing") musicStatus = "paused";
      if (typeof onDone === "function") onDone();
      return;
    }

    musicStatus = "fading";
    const startVol = musicEl.volume;
    const steps = 16;
    const stepMs = Math.max(20, Math.floor(durationMs / steps));
    let current = 0;

    fadeTimer = setInterval(() => {
      current++;
      const ratio = Math.max(0, 1 - current / steps);
      if (musicEl) musicEl.volume = startVol * ratio;
      if (current >= steps) {
        clearFade();
        if (musicEl) {
          musicEl.pause();
          musicEl.currentTime = 0;
          musicEl.volume = musicVolume;
        }
        musicPlaying = false;
        musicStatus = "paused";
        notifyMusic();
        if (typeof onDone === "function") onDone();
      }
    }, stepMs);
  }

  function fadeInVolume(targetVol, durationMs = 550) {
    clearFade();
    if (!musicEl) return;
    musicEl.volume = 0.01;
    const steps = 14;
    const stepMs = Math.max(20, Math.floor(durationMs / steps));
    let current = 0;
    fadeTimer = setInterval(() => {
      current++;
      const ratio = Math.min(1, current / steps);
      if (musicEl) musicEl.volume = targetVol * ratio;
      if (current >= steps) {
        clearFade();
      }
    }, stepMs);
  }

  function notifyMusic() {
    const track = getTrack(currentTrackKey);
    const state = {
      trackKey: currentTrackKey,
      track,
      playing: musicPlaying,
      muted,
      volume: musicVolume,
      status: musicStatus,
    };
    musicListeners.forEach((fn) => fn(state));
  }

  function attachFirstGestureUnlock() {
    if (unlockAttached) return;
    unlockAttached = true;
    const events = ["pointerdown", "touchstart", "keydown"];
    const unlock = (e) => {
      events.forEach((ev) => document.removeEventListener(ev, unlock, true));
      unlockAttached = false;
      // Don't override if user explicitly clicked mute or pause
      if (muted || userPaused || musicPlaying) return;
      if (e.target && e.target.closest && (e.target.closest("#mute-btn") || e.target.closest("#vinyl-toggle") || e.target.closest("#vinyl-play-text"))) {
        return;
      }
      playCurrent();
    };
    events.forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  }

  /**
   * Switch active track cleanly: fades out any playing song first,
   * then optionally autoplays the new track (unless user paused/muted).
   */
  function selectTrack(trackKey, { fadeMs = 620, autoplay = false, onSuccess, onMissing } = {}) {
    if (!trackKey) return;
    if (trackKey === currentTrackKey) {
      if (autoplay && !userPaused && !muted && !musicPlaying) {
        playCurrent(onSuccess, onMissing);
      } else {
        notifyMusic();
      }
      return;
    }

    const applyNewTrack = () => {
      currentTrackKey = trackKey;
      const el = ensureMusicEl();
      el.pause();
      el.src = getTrack(trackKey).src;
      el.currentTime = 0;
      el.volume = musicVolume;
      musicPlaying = false;
      musicStatus = "paused";
      notifyMusic();
      if (autoplay && !userPaused && !muted) {
        playCurrent(onSuccess, onMissing);
      }
    };

    if (musicPlaying) {
      fadeOutCurrent(fadeMs, applyNewTrack);
    } else {
      applyNewTrack();
    }
  }

  function selectTrackForChapter(chapterIndex, opts = {}) {
    const key = getTrackKeyForChapter(chapterIndex);
    selectTrack(key, { autoplay: !userPaused && !muted, ...opts });
  }

  function attemptAutoplay() {
    if (muted || userPaused) return;
    playCurrent(null, (track, errName) => {
      if (errName === "NotAllowedError") {
        attachFirstGestureUnlock();
      }
    });
  }

  function playCurrent(onSuccess, onMissing) {
    const el = ensureMusicEl();
    clearFade();
    const track = getTrack(currentTrackKey);
    const desiredPath = track.src;

    if (!el.getAttribute("src") || !el.src.endsWith(desiredPath)) {
      el.src = desiredPath;
    }
    el.muted = muted;
    musicStatus = "paused";

    el.play()
      .then(() => {
        musicPlaying = true;
        musicStatus = "playing";
        fadeInVolume(musicVolume, 520);
        notifyMusic();
        if (typeof onSuccess === "function") onSuccess(track);
      })
      .catch((err) => {
        const errName = err && err.name ? err.name : "";
        musicPlaying = false;
        if (errName === "NotAllowedError") {
          musicStatus = "blocked";
          attachFirstGestureUnlock();
        } else {
          musicStatus = "missing";
        }
        notifyMusic();
        if (typeof onMissing === "function") onMissing(track, errName);
      });
  }

  function pauseMusic(withFade = true, fromUser = false) {
    if (fromUser) userPaused = true;
    if (!musicPlaying) return;
    if (withFade) {
      fadeOutCurrent(420);
    } else {
      clearFade();
      if (musicEl) musicEl.pause();
      musicPlaying = false;
      musicStatus = "paused";
      notifyMusic();
    }
  }

  function toggleMusic(onMissing, onPlaySuccess) {
    if (musicPlaying) {
      pauseMusic(true, true);
      return;
    }
    userPaused = false;
    playCurrent(onPlaySuccess, onMissing);
  }

  function setMuted(val) {
    muted = Boolean(val);
    localStorage.setItem(MUTE_KEY, String(muted));
    if (musicEl) musicEl.muted = muted;
    notifyMusic();
    return muted;
  }

  function toggleMute() {
    const next = setMuted(!muted);
    if (!next) play("click");
    return next;
  }

  function setMusicVolume(v) {
    musicVolume = Math.max(0, Math.min(1, Number(v)));
    if (musicEl && musicStatus !== "fading") {
      musicEl.volume = musicVolume;
    }
    notifyMusic();
  }

  function onMusicState(fn) {
    musicListeners.push(fn);
    // Immediately emit initial state
    const track = getTrack(currentTrackKey);
    fn({
      trackKey: currentTrackKey,
      track,
      playing: musicPlaying,
      muted,
      volume: musicVolume,
      status: musicStatus,
    });
  }

  return {
    play,
    isMuted: () => muted,
    setMuted,
    toggleMute,
    getTrackKey: () => currentTrackKey,
    getCurrentTrack: () => getTrack(currentTrackKey),
    selectTrack,
    selectTrackForChapter,
    playCurrent,
    attemptAutoplay,
    pauseMusic,
    toggleMusic,
    setMusicVolume,
    onMusicState,
  };
})();
