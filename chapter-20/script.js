/**
 * ============================================================
 *  A LITTLE WORLD MADE FOR YOU: CHAPTER 20 — MAIN CONTROLLER
 * ============================================================
 *  Handles chapter navigation, envelope & typewriter letter,
 *  scrapbook gallery & lightbox, 20-candle birthday cake +
 *  optional microphone blow detection, final letter, audio HUD,
 *  confetti, particles, and easter eggs.
 */

(function () {
  const cfg = window.BIRTHDAY_CONFIG;
  const audio = window.BirthdayAudio;

  const CHAPTER_PROGRESS_KEY = "chapter20_chapter_progress";
  const CHAPTER_UNLOCK_LABELS = {
    1: "The Letter",
    2: "The Little Gallery",
    3: "Birthday Cake",
    4: "Game 1: Sudoku",
    5: "Game 2: Photo Puzzle",
    6: "Birthday Gacha",
    7: "Final Letter",
  };

  let chapterProgress = loadChapterProgress();
  let currentChapter = 0;
  const visitedChapters = new Set([0]);
  let transitionLock = false;

  function loadChapterProgress() {
    const defaults = {
      maxUnlocked: 0,
      completed: {
        opening: false,
        letter: false,
        gallery: false,
        cake: false,
        sudoku: false,
        puzzle: false,
        gacha: false,
      },
    };
    try {
      const raw = localStorage.getItem(CHAPTER_PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          defaults.maxUnlocked = Math.max(0, Math.min(7, Number(parsed.maxUnlocked) || 0));
          if (parsed.completed && typeof parsed.completed === "object") {
            Object.keys(defaults.completed).forEach((k) => {
              const v = parsed.completed[k];
              if (k === "sudoku" && (v === "skipped" || v === "completed")) {
                defaults.completed[k] = v;
              } else {
                defaults.completed[k] = Boolean(v);
              }
            });
          }
        }
      }
    } catch (_) {}
    return defaults;
  }

  function saveChapterProgress() {
    try {
      localStorage.setItem(CHAPTER_PROGRESS_KEY, JSON.stringify(chapterProgress));
    } catch (_) {}
  }

  function isSudokuSkippedState() {
    const games = window.BirthdayGames;
    return Boolean(
      chapterProgress.completed.sudoku === "skipped" ||
        (games && typeof games.isSudokuSkipped === "function" && games.isSudokuSkipped())
    );
  }

  function isSudokuPassed() {
    const games = window.BirthdayGames;
    const cSud = chapterProgress.completed.sudoku;
    const chapOk = cSud === true || cSud === "completed" || cSud === "skipped";
    const gamesOk = Boolean(
      games &&
        (games.isSudokuDone() ||
          (typeof games.isSudokuSkipped === "function" && games.isSudokuSkipped()))
    );
    return chapOk || gamesOk;
  }

  function isPhotoPuzzleDone() {
    const games = window.BirthdayGames;
    let flagCompleted = false;
    try {
      flagCompleted = localStorage.getItem("photoPuzzleCompleted") === "true";
    } catch (_) {}
    const chapOk = Boolean(chapterProgress.completed.puzzle);
    const gamesOk = Boolean(
      games &&
        (games.isPuzzleDone() ||
          (typeof games.isPhotoPuzzleCompleted === "function" &&
            games.isPhotoPuzzleCompleted()))
    );
    return flagCompleted || chapOk || gamesOk;
  }

  function isGachaDone() {
    const gacha = window.BirthdayGacha;
    let flagCompleted = false;
    try {
      flagCompleted = localStorage.getItem("gachaCompleted") === "true";
    } catch (_) {}
    const chapOk = Boolean(chapterProgress.completed.gacha);
    const gachaOk = Boolean(
      gacha &&
        ((typeof gacha.isGachaCompleted === "function" && gacha.isGachaCompleted()) ||
          (typeof gacha.hasCollectedAny === "function" && gacha.hasCollectedAny()))
    );
    return flagCompleted || chapOk || gachaOk;
  }

  function syncLegacyProgress() {
    const games = window.BirthdayGames;
    let changed = false;

    if (games) {
      if (isSudokuPassed()) {
        const desired = isSudokuSkippedState() ? "skipped" : "completed";
        if (chapterProgress.completed.sudoku !== true && chapterProgress.completed.sudoku !== desired) {
          chapterProgress.completed.sudoku = desired;
          changed = true;
        } else if (chapterProgress.completed.sudoku === true && desired === "skipped") {
          chapterProgress.completed.sudoku = "skipped";
          changed = true;
        }
        if (chapterProgress.completed.cake && chapterProgress.maxUnlocked < 5) {
          chapterProgress.maxUnlocked = 5;
          changed = true;
        }
      }
      if (isPhotoPuzzleDone()) {
        if (!chapterProgress.completed.puzzle) {
          chapterProgress.completed.puzzle = true;
          changed = true;
        }
        if (isSudokuPassed() && chapterProgress.maxUnlocked < 6) {
          chapterProgress.maxUnlocked = 6;
          changed = true;
        }
      }
    }
    if (isGachaDone()) {
      if (!chapterProgress.completed.gacha) {
        chapterProgress.completed.gacha = true;
        changed = true;
      }
      if (isSudokuPassed() && isPhotoPuzzleDone() && chapterProgress.maxUnlocked < 7) {
        chapterProgress.maxUnlocked = 7;
        changed = true;
      }
    }
    if (changed) saveChapterProgress();
  }

  function isChapterUnlocked(index) {
    if (index === 0) return true;
    if (index < 0 || index > 7) return false;

    // Extra strict prerequisite guards so nothing can ever bypass requirements
    // Note: Sudoku accepts BOTH completed AND skipped statuses;
    //       Photo Puzzle uses unified isPhotoPuzzleDone();
    //       Final Letter uses unified isGachaDone()!
    const c = chapterProgress.completed;
    const sudOk = isSudokuPassed();
    const puzOk = isPhotoPuzzleDone();
    const gacOk = isGachaDone();

    if (index === 6 && sudOk && puzOk) return true;
    if (index === 7 && sudOk && puzOk && gacOk) return true;
    if (index > chapterProgress.maxUnlocked) return false;
    if (index >= 1 && !c.opening) return false;
    if (index >= 2 && !c.letter) return false;
    if (index >= 3 && !c.gallery) return false;
    if (index >= 4 && !c.cake) return false;
    if (index >= 5 && !sudOk) return false;
    if (index >= 6 && !(sudOk && puzOk)) return false;
    if (index >= 7 && !gacOk) return false;
    return true;
  }

  function animateNavUnlock(chapterIndex) {
    const dot = document.querySelector(`#chapter-nav .chapter-dot[data-chapter="${chapterIndex}"]`);
    if (!dot) return;
    dot.classList.remove("just-unlocked");
    void dot.offsetWidth; // restart keyframe animation cleanly
    dot.classList.add("just-unlocked");
    setTimeout(() => dot.classList.remove("just-unlocked"), 1100);
  }

  function unlockChapter(index, { notify = true } = {}) {
    if (index <= 0 || index > 7) return;
    const wasUnlocked = index <= chapterProgress.maxUnlocked;
    if (index > chapterProgress.maxUnlocked) {
      chapterProgress.maxUnlocked = index;
    }
    saveChapterProgress();
    updateProgressionUI();
    updateChapterNav();

    if (!wasUnlocked && notify) {
      animateNavUnlock(index);
      audio.play("sparkle");
      showToast(`A new chapter has been unlocked! ♡ (${CHAPTER_UNLOCK_LABELS[index] || ""})`, 3200);
    }
  }

  function getLockedReason(index) {
    if (index === 1) return "Press 'OPEN YOUR LETTER' on the Opening screen first! ♡";
    if (index === 2) return "Open the envelope & finish reading the letter to unlock the Gallery! ♡";
    if (index === 3) return "Click 'NEXT CHAPTER →' in the Gallery to unlock the Birthday Cake! ♡";
    if (index === 4) return "Light and blow out all 20 birthday candles to unlock Sudoku! ♡";
    if (index === 5) return "Complete or skip Game 1 (Sudoku) to unlock the Photo Puzzle! ♡";
    if (index === 6) return "Assemble all 9 Photo Puzzle pieces to unlock the Gacha Machine! ♡";
    if (index === 7) return "Spin the Gacha Machine & collect a reward to unlock the Final Letter! ♡";
    return "Complete the previous chapter first! ♡";
  }

  /* ----------------------------------------------------------
   * Helpers
   * ---------------------------------------------------------- */
  function fillTokens(str) {
    return String(str || "")
      .replaceAll("{NAME}", cfg.herName)
      .replaceAll("{DATE}", cfg.birthdayDate)
      .replaceAll("{PLACE}", cfg.birthplace || "");
  }

  let toastTimer = null;
  function showToast(msg, duration = 3000) {
    const toast = document.getElementById("easter-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), duration);
  }

  function buildExtensionCandidates(srcPath) {
    const clean = String(srcPath || "").trim();
    if (!clean) return [];
    const match = clean.match(/^(.*)\.(jpg|jpeg|png|webp|jfif)$/i);
    if (!match) return [clean];
    const base = match[1];
    const origExt = "." + match[2].toLowerCase();
    const order = [origExt, ".jpeg", ".jpg", ".png", ".webp", ".jfif"];
    return [...new Set(order.map((ext) => base + ext))];
  }

  function applyImageFallback(imgEl, filenameLabel, icon = "📷") {
    if (!imgEl) return;
    const candidates = buildExtensionCandidates(filenameLabel);
    let idx = 0;

    const showPlaceholder = () => {
      const parent = imgEl.parentElement;
      if (!parent) return;
      parent.innerHTML = `
        <div class="photo-placeholder">
          <span class="photo-placeholder-icon">${icon}</span>
          <span class="photo-placeholder-label">Your photo here</span>
          <span class="photo-placeholder-file">${filenameLabel}</span>
        </div>
      `;
    };

    const onErr = () => {
      idx++;
      if (idx < candidates.length) {
        imgEl.src = candidates[idx];
      } else {
        imgEl.removeEventListener("error", onErr);
        showPlaceholder();
      }
    };

    imgEl.addEventListener("error", onErr);
    imgEl.addEventListener(
      "load",
      () => {
        imgEl.removeEventListener("error", onErr);
      },
      { once: true }
    );
    // Attach listeners first, then assign primary src so no error event is missed
    imgEl.src = candidates[0] || filenameLabel;
  }

  /* ----------------------------------------------------------
   * Global Confetti & Glowing Star Particle Engine
   * ---------------------------------------------------------- */
  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas.getContext("2d");
  let confettiPieces = [];
  let confettiRaf = null;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeConfetti);
  resizeConfetti();

  window.launchConfetti = function (count = 80, goldMode = false) {
    const palette = goldMode
      ? ["#E2C275", "#FFF4C8", "#B8D8EA", "#FFFFFF", "#D4AF5A", "#A6CCE2"]
      : ["#B8D8EA", "#D7EAF5", "#A6CCE2", "#789BB5", "#FFF9EF", "#E2C275", "#FFFFFF"];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI - Math.PI / 2;
      const speed = 5 + Math.random() * 10;
      confettiPieces.push({
        x: confettiCanvas.width * (0.2 + Math.random() * 0.6),
        y: confettiCanvas.height * 0.35 + (Math.random() - 0.5) * 60,
        vx: Math.sin(angle) * speed * (Math.random() < 0.5 ? -1 : 1) + (Math.random() - 0.5) * 4,
        vy: -Math.random() * 9 - 3,
        size: 5 + Math.random() * 7,
        color: palette[Math.floor(Math.random() * palette.length)],
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 12,
        shape: Math.random() < 0.25 ? "star" : Math.random() < 0.5 ? "circle" : "rect",
        life: 1,
      });
    }

    if (!confettiRaf) {
      confettiRaf = requestAnimationFrame(tickConfetti);
    }
  };

  function tickConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.24;
      p.vx *= 0.992;
      p.rot += p.vrot;
      p.life -= 0.008;

      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rot * Math.PI) / 180);
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.fillStyle = p.color;

      if (p.shape === "circle") {
        confettiCtx.beginPath();
        confettiCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        confettiCtx.fill();
      } else if (p.shape === "star") {
        confettiCtx.font = `${Math.round(p.size * 2)}px sans-serif`;
        confettiCtx.textAlign = "center";
        confettiCtx.textBaseline = "middle";
        confettiCtx.fillText("✦", 0, 0);
      } else {
        confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      }
      confettiCtx.restore();

      return p.life > 0 && p.y < confettiCanvas.height + 30;
    });

    if (confettiPieces.length > 0) {
      confettiRaf = requestAnimationFrame(tickConfetti);
    } else {
      confettiRaf = null;
    }
  }

  /* ----------------------------------------------------------
   * Ambient Floating Stars / Hearts (Clickable Compliments!)
   * ---------------------------------------------------------- */
  function initAmbientParticles() {
    const container = document.getElementById("ambient-particles");
    if (!container) return;
    const glyphs = ["✦", "✧", "♡", "⋆", "˚"];
    const compliments = cfg.easterEggs.compliments;

    for (let i = 0; i < 16; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "floating-particle";
      btn.textContent = glyphs[i % glyphs.length];
      btn.style.left = `${4 + Math.random() * 92}%`;
      btn.style.top = `${10 + Math.random() * 82}%`;
      btn.style.fontSize = `${13 + Math.random() * 11}px`;
      btn.style.setProperty("--dur", `${5.5 + Math.random() * 5}s`);
      btn.style.setProperty("--delay", `${-Math.random() * 6}s`);
      btn.setAttribute("aria-label", "Floating sparkle");

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        audio.play("sparkle");
        const msg = compliments[Math.floor(Math.random() * compliments.length)];
        showToast(`✦ ${msg}`);
        btn.classList.add("popped");
        setTimeout(() => {
          btn.classList.remove("popped");
          btn.style.left = `${4 + Math.random() * 92}%`;
          btn.style.top = `${10 + Math.random() * 82}%`;
        }, 700);
      });
      container.appendChild(btn);
    }
  }

  /* ----------------------------------------------------------
   * Desktop Sparkle Cursor Trail (Lightweight & Throttled)
   * ---------------------------------------------------------- */
  function initCursorSparkles() {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const container = document.getElementById("cursor-sparkles");
    let last = 0;
    document.addEventListener("mousemove", (e) => {
      const now = performance.now();
      if (now - last < 95) return;
      last = now;

      const s = document.createElement("span");
      s.className = "cursor-sparkle";
      s.textContent = Math.random() < 0.5 ? "✦" : "✧";
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      container.appendChild(s);
      setTimeout(() => s.remove(), 750);
    });
  }

  /* ----------------------------------------------------------
   * Populate Config Copy & Smart Image Fallbacks
   * ---------------------------------------------------------- */
  function bindConfigContent() {
    document.title = cfg.siteTitle;

    // Opening
    document.getElementById("opening-eyebrow").textContent = cfg.opening.eyebrow;
    document.getElementById("opening-badge").textContent =
      cfg.opening.badge || `${cfg.birthdayDate.toUpperCase()} • ${cfg.birthplace.toUpperCase()}`;
    document.getElementById("opening-photo-caption").textContent = cfg.opening.photoCaption;
    document.getElementById("opening-headline").textContent = cfg.opening.headline;
    document.getElementById("opening-subtitle").textContent = cfg.opening.subtitle;
    document.getElementById("opening-btn-text").textContent = cfg.opening.buttonText;

    const openImg = document.getElementById("opening-portrait-img");
    applyImageFallback(openImg, cfg.assets.openingPortrait, "♡");

    // Chapter One
    document.getElementById("env-stamp-num").textContent = cfg.letter.envelopeStamp;
    document.getElementById("env-stamp-sub").textContent =
      cfg.letter.envelopeStampSub || "29 DEC • JKT";
    document.getElementById("env-to-prefix").textContent = cfg.letter.envelopeToPrefix;
    document.getElementById("env-name-display").textContent = cfg.herName;
    document.getElementById("reveal-title").textContent = fillTokens(cfg.letter.revealTitle);
    document.getElementById("reveal-greeting").textContent = fillTokens(cfg.letter.revealGreeting);
    document.getElementById("enter-world-btn").textContent = cfg.letter.nextButtonText;

    const bdayImg = document.getElementById("birthday-portrait-img");
    applyImageFallback(bdayImg, cfg.assets.birthdayPortrait, "✦");

    // Chapter Three
    document.getElementById("cake-title").textContent = cfg.cake.title;
    document.getElementById("cake-subtitle").textContent = cfg.cake.subtitle;
    document.getElementById("wish-message-title").textContent = cfg.cake.wishMessageTitle;
    document.getElementById("wish-message-body").textContent = cfg.cake.wishMessageBody;
    document.getElementById("cake-mic-note").textContent = cfg.cake.micExplanation;

    // Chapter Six (Final)
    document.getElementById("final-eyebrow").textContent = cfg.final.eyebrow;
    document.getElementById("final-chapter-title").textContent = cfg.final.chapterTitle;
    document.getElementById("final-subtitle").textContent = cfg.final.subtitle;
    document.getElementById("final-signoff").textContent = fillTokens(cfg.final.signOff);
    document.getElementById("final-footer-note").textContent = cfg.final.footerNote;
    document.getElementById("restart-btn").textContent = cfg.final.restartText;

    const finalImg = document.getElementById("final-portrait-img");
    applyImageFallback(finalImg, cfg.assets.finalPortrait, "♡");

    const finalBody = document.getElementById("final-letter-body");
    finalBody.innerHTML = "";
    cfg.final.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.className = "final-para";
      p.textContent = fillTokens(text);
      finalBody.appendChild(p);
    });

    // Vinyl Player Label
    const initialTrack = audio.getCurrentTrack();
    document.getElementById("vinyl-title").textContent = initialTrack.title;
    document.getElementById("vinyl-artist").textContent = initialTrack.artist;
  }

  /* ----------------------------------------------------------
   * Chapter Navigation & Storybook Transitions
   * ---------------------------------------------------------- */
  function updateProgressionUI() {
    syncLegacyProgress();
    const games = window.BirthdayGames;
    const sudDone = isSudokuPassed();
    const sudSkipped = isSudokuSkippedState();
    const puzDone = isPhotoPuzzleDone();
    const allDone = sudDone && puzDone;
    const cakeDone = Boolean(chapterProgress.completed.cake);
    const gachaDone = isGachaDone();
    const letterDone = Boolean(chapterProgress.completed.letter);

    // Chapter 1: Letter continuation button only enabled once letter is fully revealed
    const enterWorldBtn = document.getElementById("enter-world-btn");
    if (enterWorldBtn) {
      enterWorldBtn.disabled = !letterDone;
      enterWorldBtn.classList.toggle("cta-glow", letterDone);
    }

    // Chapter 3: Birthday Cake -> Sudoku (locked until all 20 candles blown out)
    const cakeNextBtn = document.getElementById("cake-next-btn");
    const cakeLockHint = document.getElementById("cake-lock-hint");
    if (cakeNextBtn && cakeLockHint) {
      cakeNextBtn.classList.toggle("hidden", !cakeDone);
      cakeNextBtn.disabled = !cakeDone;
      cakeLockHint.classList.toggle("hidden", cakeDone);
    }

    // Chapter 6: Gacha -> Final Letter (locked until reward revealed & collected)
    const gachaNextBtn = document.getElementById("gacha-next-btn");
    const gachaNextHint = document.getElementById("gacha-next-lock-hint");
    if (gachaNextBtn && gachaNextHint) {
      gachaNextBtn.classList.toggle("hidden", !gachaDone);
      gachaNextBtn.disabled = !gachaDone;
      gachaNextHint.classList.toggle("hidden", gachaDone);
    }

    // Chapter 4 header SKIP SUDOKU button (always visible until cleared/skipped)
    const headerSkipBtn = document.getElementById("header-skip-sudoku-btn");
    if (headerSkipBtn) {
      headerSkipBtn.classList.toggle("hidden", sudDone);
    }

    // Update Game 1 & Game 2 progress chips
    const chipSud = document.getElementById("prog-chip-sudoku");
    const chipPuz = document.getElementById("prog-chip-puzzle");
    const chipGac = document.getElementById("prog-chip-gacha");
    const puzChipSud = document.getElementById("puz-chip-sudoku");
    const puzChipPuz = document.getElementById("puz-chip-puzzle");
    const puzChipGac = document.getElementById("puz-chip-gacha");
    const sudChipLabel = sudDone ? (sudSkipped ? "✓ Skipped" : "✓ Sudoku") : "1. Sudoku";

    if (chipSud) {
      chipSud.classList.toggle("done", sudDone);
      chipSud.textContent = sudChipLabel;
    }
    if (chipPuz) {
      chipPuz.classList.toggle("done", puzDone);
      chipPuz.textContent = puzDone ? "✓ Photo Puzzle" : "2. Photo Puzzle";
    }
    if (chipGac) {
      chipGac.classList.toggle("done", allDone);
      chipGac.textContent = allDone ? "🎁 Unlocked!" : "🎁 Reward";
    }
    if (puzChipSud) {
      puzChipSud.classList.toggle("done", sudDone);
      puzChipSud.textContent = sudChipLabel;
    }
    if (puzChipPuz) {
      puzChipPuz.classList.toggle("done", puzDone);
      puzChipPuz.textContent = puzDone ? "✓ Photo Puzzle" : "2. Photo Puzzle";
    }
    if (puzChipGac) {
      puzChipGac.classList.toggle("done", allDone);
      puzChipGac.textContent = allDone ? "🎁 Unlocked!" : "🎁 Reward";
    }

    // Update Photo Puzzle gate
    const puzLock = document.getElementById("puzzle-locked-card");
    const puzRoot = document.getElementById("puzzle-root");
    if (puzLock && puzRoot) {
      puzLock.classList.toggle("hidden", sudDone);
      puzRoot.classList.toggle("hidden", !sudDone);
    }

    // Update Gacha gate
    const gacLock = document.getElementById("gacha-locked-card");
    const gacArea = document.getElementById("gacha-unlocked-area");
    const gacLockMsg = document.getElementById("gacha-lock-msg");
    const gacLockBtn = document.getElementById("gacha-lock-btn");
    const gacHeading = document.getElementById("gacha-heading");
    const gacSub = document.getElementById("gacha-subheading");
    if (gacLock && gacArea) {
      gacLock.classList.toggle("hidden", allDone);
      gacArea.classList.toggle("hidden", !allDone);
      if (!allDone) {
        if (gacHeading) gacHeading.textContent = "Birthday Gacha Machine";
        if (gacSub) gacSub.textContent = "Complete both games to unlock your birthday reward!";
        if (gacLockMsg) {
          gacLockMsg.textContent = sudDone
            ? "Almost there! Finish Game 2 (Photo Puzzle) to unlock the Gacha Machine."
            : "Complete both Sudoku and Photo Puzzle to unlock the Gacha Machine!";
        }
        if (gacLockBtn) {
          gacLockBtn.textContent = sudDone ? "GO TO PHOTO PUZZLE →" : "GO TO SUDOKU →";
          gacLockBtn.dataset.targetGame = sudDone ? "5" : "4";
        }
      } else {
        if (gacHeading) gacHeading.textContent = "Two games completed!";
        if (gacSub) gacSub.textContent = "You've earned a little birthday surprise.";
      }
    }
  }

  function updateChapterNav() {
    document.querySelectorAll("#chapter-nav .chapter-dot").forEach((dot) => {
      const idx = Number(dot.dataset.chapter);
      const unlocked = isChapterUnlocked(idx);
      const isCurrent = idx === currentChapter;
      const isLocked = !unlocked;

      dot.classList.toggle("active", isCurrent);
      dot.classList.toggle("unlocked-dot", unlocked && !isCurrent);
      dot.classList.toggle("visited", visitedChapters.has(idx) && !isCurrent && unlocked);
      dot.classList.toggle("locked-dot", isLocked);
      dot.disabled = isLocked;
      dot.setAttribute("aria-disabled", String(isLocked));
      dot.setAttribute(
        "title",
        isLocked
          ? `${CHAPTER_UNLOCK_LABELS[idx] || "Chapter"} — Locked`
          : idx === 0
          ? "Opening"
          : CHAPTER_UNLOCK_LABELS[idx] || `Chapter ${idx}`
      );
    });
    const activeSection = document.getElementById(`chapter-${currentChapter}`);
    const label = document.getElementById("chapter-label");
    if (activeSection && label) {
      label.textContent = activeSection.dataset.label || "";
    }
  }

  function syncUrlHash(index) {
    const targetHash = `#chapter-${index}`;
    if (window.location.hash !== targetHash) {
      try {
        window.history.pushState({ chapter: index }, "", targetHash);
      } catch (_) {
        try { window.location.hash = targetHash; } catch (__) {}
      }
    }
  }

  function performSkipSudoku() {
    const skipModalEl = document.getElementById("sud-skip-modal");
    if (skipModalEl) skipModalEl.classList.add("hidden");

    // 1. Mark Sudoku completed with status "skipped" in game progress & localStorage
    if (window.BirthdayGames && typeof window.BirthdayGames.skipSudoku === "function") {
      window.BirthdayGames.skipSudoku();
    }
    // 2. Mark Sudoku completed with status "skipped" in chapter progress & unlock Photo Puzzle (5)
    chapterProgress.completed.sudoku = "skipped";
    if (chapterProgress.maxUnlocked < 5) {
      chapterProgress.maxUnlocked = 5;
    }
    saveChapterProgress();

    // 3. Immediately update UI & top navigation (grey/locked -> blue/unlocked)
    updateProgressionUI();
    updateChapterNav();
    animateNavUnlock(5);
    audio.play("sparkle");
    showToast("Sudoku skipped — Photo Puzzle unlocked! ♡", 3000);

    // 4. Navigate directly to Photo Puzzle (chapter 5)
    transitionLock = false;
    goToChapter(5);
  }

  function goToChapter(index, { updateHistory = true } = {}) {
    if (transitionLock || index === currentChapter) return;
    if (index < 0 || index > 7) return;

    // Strict sequential access control — no skipping allowed!
    if (!isChapterUnlocked(index)) {
      audio.play("softError");
      showToast(`🔒 ${getLockedReason(index)}`, 3200);
      if (updateHistory) {
        try {
          window.history.replaceState({ chapter: currentChapter }, "", `#chapter-${currentChapter}`);
        } catch (_) {}
      }
      return;
    }

    const games = window.BirthdayGames;
    const prevIdx = currentChapter;
    transitionLock = true;

    // Cleanly stop active microphone or game timers when leaving chapters
    if (currentChapter === 3) stopMicrophone();
    if ((currentChapter === 4 || currentChapter === 5) && games) {
      games.pause();
    }
    if (currentChapter === 7) {
      document.body.classList.remove("final-calm-mode");
    }

    const prevEl = document.getElementById(`chapter-${prevIdx}`);
    const nextEl = document.getElementById(`chapter-${index}`);

    // Update audio immediately so music fades cleanly across the bloom
    audio.selectTrackForChapter(index);

    const swapChapterDOM = () => {
      prevEl.classList.add("leaving");
      prevEl.classList.remove("active");

      currentChapter = index;
      visitedChapters.add(index);
      updateChapterNav();
      if (updateHistory) syncUrlHash(index);

      prevEl.classList.remove("leaving");
      nextEl.classList.add("active");
      updateProgressionUI();

      // Prepare destination chapter behind the blooming flower before it fades away
      if (index === 4 && games) {
        games.setActiveSection(4);
        games.initSudoku(
          () => {
            if (isSudokuPassed()) goToChapter(5);
          },
          () => performSkipSudoku()
        );
      }
      if (index === 5 && games && isChapterUnlocked(5)) {
        games.setActiveSection(5);
        games.initPuzzle(() => {
          chapterProgress.completed.puzzle = true;
          if (chapterProgress.maxUnlocked < 6) {
            chapterProgress.maxUnlocked = 6;
          }
          saveChapterProgress();
          unlockChapter(6, { notify: false });
          updateProgressionUI();
          updateChapterNav();
          transitionLock = false;
          goToChapter(6);
          if (window.launchConfetti) window.launchConfetti(100, true);
        });
      }
      if (index === 6 && isChapterUnlocked(6)) {
        window.BirthdayGacha.init();
      }
      if (index === 7 && isChapterUnlocked(7)) {
        document.body.classList.add("final-calm-mode");
        prepareFinalLetterChapter();
      }
    };

    const finishTransition = () => {
      transitionLock = false;
    };

    if (window.DahliaTheme && typeof window.DahliaTheme.playTransition === "function") {
      window.DahliaTheme.playTransition(prevIdx, index, {
        onSwap: swapChapterDOM,
        onDone: finishTransition,
      });
    } else {
      prevEl.classList.add("leaving");
      prevEl.classList.remove("active");
      setTimeout(() => {
        swapChapterDOM();
        finishTransition();
      }, 220);
    }
  }

  function handleHashAccess() {
    const m = (window.location.hash || "").match(/^#chapter-(\d+)$/);
    if (!m) return;
    const requested = Number(m[1]);
    if (requested === currentChapter) return;
    if (isChapterUnlocked(requested)) {
      goToChapter(requested, { updateHistory: false });
    } else {
      audio.play("softError");
      showToast(`🔒 ${getLockedReason(requested)}`, 3200);
      try {
        window.history.replaceState({ chapter: currentChapter }, "", `#chapter-${currentChapter}`);
      } catch (_) {}
    }
  }

  function initNavigation() {
    document.querySelectorAll("#chapter-nav .chapter-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.dataset.chapter);
        if (!isChapterUnlocked(idx)) {
          audio.play("softError");
          showToast(`🔒 ${getLockedReason(idx)}`, 3200);
          return;
        }
        audio.play("click");
        goToChapter(idx);
      });
    });

    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = Number(btn.dataset.goto);

        // Gallery NEXT CHAPTER button completes Gallery & unlocks Birthday Cake (3)
        if (currentChapter === 2 && target === 3) {
          chapterProgress.completed.gallery = true;
          unlockChapter(3);
          audio.play("click");
          goToChapter(3);
          return;
        }

        // Strict guard for Cake -> Sudoku and Gacha -> Final Letter
        if (!isChapterUnlocked(target)) {
          audio.play("softError");
          showToast(`🔒 ${getLockedReason(target)}`, 3200);
          return;
        }
        audio.play("click");
        goToChapter(target);
      });
    });

    const gachaLockBtn = document.getElementById("gacha-lock-btn");
    if (gachaLockBtn) {
      gachaLockBtn.addEventListener("click", () => {
        const target = Number(gachaLockBtn.dataset.targetGame || 4);
        if (!isChapterUnlocked(target)) {
          audio.play("softError");
          showToast(`🔒 ${getLockedReason(target)}`, 3200);
          return;
        }
        audio.play("click");
        goToChapter(target);
      });
    }

    // Clearly visible SKIP SUDOKU button inside Chapter 4 — skips immediately!
    const headerSkipBtn = document.getElementById("header-skip-sudoku-btn");
    const skipModal = document.getElementById("sud-skip-modal");
    const skipCancel = document.getElementById("sud-skip-cancel");
    const skipConfirm = document.getElementById("sud-skip-confirm");
    if (headerSkipBtn) {
      headerSkipBtn.addEventListener("click", () => {
        audio.play("click");
        performSkipSudoku();
      });
    }
    if (skipCancel && skipModal) {
      skipCancel.addEventListener("click", () => {
        audio.play("click");
        skipModal.classList.add("hidden");
      });
    }
    if (skipModal) {
      skipModal.addEventListener("click", (e) => {
        if (e.target.id === "sud-skip-modal") {
          skipModal.classList.add("hidden");
        }
      });
    }
    if (skipConfirm) {
      skipConfirm.addEventListener("click", () => {
        performSkipSudoku();
      });
    }

    // Sudoku & Photo Puzzle completion callbacks unlock next chapters immediately
    if (window.BirthdayGames) {
      window.BirthdayGames.onProgress((p) => {
        if (p.sudokuDone || p.sudokuSkipped || p.sudokuStatus === "skipped" || p.sudokuStatus === "completed") {
          const nextStatus =
            p.sudokuSkipped || p.sudokuStatus === "skipped" ? "skipped" : "completed";
          if (!chapterProgress.completed.sudoku || (nextStatus === "skipped" && chapterProgress.completed.sudoku !== "skipped")) {
            chapterProgress.completed.sudoku = nextStatus;
            unlockChapter(5);
          }
        }
        if (p.photoPuzzleCompleted || p.puzzleDone) {
          chapterProgress.completed.puzzle = true;
          if (chapterProgress.maxUnlocked < 6) {
            unlockChapter(6);
          } else {
            saveChapterProgress();
          }
        }
        updateProgressionUI();
        updateChapterNav();
      });
    }

    // Gacha reward collected callback unlocks Final Letter (7) immediately
    if (window.BirthdayGacha && typeof window.BirthdayGacha.onCollected === "function") {
      window.BirthdayGacha.onCollected(() => {
        chapterProgress.completed.gacha = true;
        if (chapterProgress.maxUnlocked < 7) {
          unlockChapter(7);
        } else {
          saveChapterProgress();
          updateProgressionUI();
          updateChapterNav();
        }
      });
    }

    // Opening CTA marks Opening complete, unlocks Chapter 1 (The Letter) & blooms into it
    document.getElementById("open-intro-btn").addEventListener("click", () => {
      if (transitionLock) return;
      audio.play("envelope");
      chapterProgress.completed.opening = true;
      unlockChapter(1, { notify: false });
      const wrap = document.getElementById("opening-polaroid-wrap");
      if (wrap) wrap.classList.add("exiting");
      goToChapter(1);
      setTimeout(() => {
        if (wrap) wrap.classList.remove("exiting");
        animateNavUnlock(1);
      }, 1200);
    });

    // Block direct URL manipulation & browser history jumps to locked chapters
    window.addEventListener("hashchange", handleHashAccess);
    window.addEventListener("popstate", handleHashAccess);

    // Fullscreen API helpers (gracefully handles unsupported browsers & gesture blocks)
    const fsBtn = document.getElementById("fullscreen-btn");
    const fsIcon = document.getElementById("fullscreen-icon");
    const fsBanner = document.getElementById("fullscreen-banner");
    const fsPromptBtn = document.getElementById("fullscreen-prompt-btn");
    const fsDismissBtn = document.getElementById("fullscreen-dismiss-btn");
    let fsBannerDismissed = false;
    let wasPortrait = false;

    function getFullscreenElement() {
      return (
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement ||
        null
      );
    }

    function isFullscreenSupported() {
      const el = document.documentElement;
      return Boolean(
        document.fullscreenEnabled ||
          document.webkitFullscreenEnabled ||
          el.requestFullscreen ||
          el.webkitRequestFullscreen ||
          el.msRequestFullscreen
      );
    }

    function updateViewportVars() {
      const vv = window.visualViewport;
      const vh = Math.round(vv ? vv.height : window.innerHeight);
      const vw = Math.round(vv ? vv.width : window.innerWidth);
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty("--app-vh", `${vh}px`);
      rootStyle.setProperty("--app-vw", `${vw}px`);

      // Dynamic proportional scales for tall illustrated elements on ANY phone screen
      const isShortLandscape = vw > vh && vh <= 560;
      if (isShortLandscape) {
        const cakeScale = Math.max(0.42, Math.min(0.84, (vh - 110) / 305));
        const gachaScale = Math.max(0.36, Math.min(0.76, (vh - 108) / 395));
        rootStyle.setProperty("--cake-scale", cakeScale.toFixed(3));
        rootStyle.setProperty("--gacha-scale", gachaScale.toFixed(3));
        rootStyle.setProperty("--hud-h", `${vh <= 340 ? 32 : 36}px`);
      } else {
        rootStyle.removeProperty("--cake-scale");
        rootStyle.removeProperty("--gacha-scale");
        rootStyle.removeProperty("--hud-h");
      }
    }

    function updateFullscreenUI() {
      const inFs = Boolean(getFullscreenElement());
      const isMobileLandscape = document.body.classList.contains("mobile-landscape");
      document.body.classList.toggle("is-fullscreen", inFs);
      if (fsIcon) fsIcon.textContent = inFs ? "⤡" : "⛶";
      if (fsBtn) {
        fsBtn.title = inFs ? "Exit Fullscreen" : "Enter Fullscreen";
        fsBtn.classList.toggle("hidden", !isFullscreenSupported());
      }
      if (fsBanner) {
        const showBanner = isMobileLandscape && !inFs && isFullscreenSupported() && !fsBannerDismissed;
        fsBanner.classList.toggle("hidden", !showBanner);
      }
    }

    async function requestAppFullscreen(fromUserGesture = false) {
      if (!isFullscreenSupported() || getFullscreenElement()) return;
      const el = document.documentElement;
      const req =
        el.requestFullscreen ||
        el.webkitRequestFullscreen ||
        el.mozRequestFullScreen ||
        el.msRequestFullscreen;
      if (!req) return;
      try {
        await req.call(el, { navigationUI: "hide" });
        fsBannerDismissed = false;
      } catch (_) {
        // Blocked by browser autoplay/gesture rules — show clear button on mobile landscape
        if (!fromUserGesture) {
          fsBannerDismissed = false;
        }
      }
      updateFullscreenUI();
    }

    async function exitAppFullscreen() {
      const exit =
        document.exitFullscreen ||
        document.webkitExitFullscreen ||
        document.mozCancelFullScreen ||
        document.msExitFullscreen;
      if (exit && getFullscreenElement()) {
        try {
          await exit.call(document);
        } catch (_) {}
      }
      updateFullscreenUI();
    }

    // Orientation guard: hide entire site on mobile portrait, fullscreen landscape on rotate
    function checkOrientation() {
      updateViewportVars();
      const isPortrait =
        window.matchMedia("(orientation: portrait)").matches ||
        window.innerHeight > window.innerWidth;
      const isMobileOrTouch =
        window.matchMedia("(pointer: coarse)").matches ||
        window.matchMedia("(hover: none)").matches ||
        /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") ||
        Math.min(window.innerWidth, window.innerHeight) <= 560;

      const shouldBlock = isPortrait && isMobileOrTouch;
      const isMobileLandscape = !isPortrait && isMobileOrTouch && window.innerHeight <= 560;

      document.body.classList.toggle("portrait-blocked", shouldBlock);
      document.body.classList.toggle("mobile-landscape", isMobileLandscape);

      // When rotating from portrait -> landscape on mobile, attempt fullscreen automatically
      if (wasPortrait && !isPortrait && isMobileLandscape) {
        fsBannerDismissed = false;
        requestAppFullscreen(false);
      }
      wasPortrait = isPortrait;
      updateFullscreenUI();
    }

    if (fsBtn) {
      fsBtn.addEventListener("click", () => {
        audio.play("click");
        if (getFullscreenElement()) {
          exitAppFullscreen();
        } else {
          requestAppFullscreen(true);
        }
      });
    }
    if (fsPromptBtn) {
      fsPromptBtn.addEventListener("click", () => {
        audio.play("click");
        requestAppFullscreen(true);
      });
    }
    if (fsDismissBtn) {
      fsDismissBtn.addEventListener("click", () => {
        fsBannerDismissed = true;
        updateFullscreenUI();
      });
    }

    ["fullscreenchange", "webkitfullscreenchange", "mozfullscreenchange", "MSFullscreenChange"].forEach((ev) => {
      document.addEventListener(ev, () => {
        updateViewportVars();
        updateFullscreenUI();
        window.dispatchEvent(new Event("resize"));
      });
    });

    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", () => {
      checkOrientation();
      setTimeout(checkOrientation, 180);
      setTimeout(checkOrientation, 420);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", checkOrientation);
    }
    if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
      window.screen.orientation.addEventListener("change", () => {
        checkOrientation();
        setTimeout(checkOrientation, 180);
      });
    }

    // Final restart button (returns to Opening while preserving unlocked progress!)
    document.getElementById("restart-btn").addEventListener("click", () => {
      audio.play("click");
      finalLetterRevealed = false;
      resetEnvelopeScene();
      goToChapter(0);
    });
  }

  /* ----------------------------------------------------------
   * Chapter One — 3D Envelope & Typewriter Letter
   * ---------------------------------------------------------- */
  let envelopeOpened = false;
  let typingTimer = null;
  let typingDone = false;

  function buildFullLetterText() {
    return cfg.letter.paragraphs.map((p) => fillTokens(p)).join("\n\n");
  }

  function formatLetterHTML(sliceText, showCursor) {
    const safeName = `${cfg.herName} ♡`;
    let html = sliceText
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
    if (html.includes(safeName)) {
      html = html.replace(
        safeName,
        `<span class="name-highlight">${safeName}</span>`
      );
    }
    if (showCursor) {
      html += `<span class="type-cursor" aria-hidden="true"></span>`;
    }
    return html;
  }

  function finishTypingLetter() {
    if (typingDone) return;
    typingDone = true;
    clearInterval(typingTimer);
    const body = document.getElementById("letter-body");
    body.innerHTML = formatLetterHTML(buildFullLetterText(), false);
    document.getElementById("letter-skip-hint").textContent = "With all my heart ♡";
    document.getElementById("letter-reveal-side").classList.add("shown");

    // Mark letter completed so continuation button unlocks the Gallery
    chapterProgress.completed.letter = true;
    saveChapterProgress();
    updateProgressionUI();
    audio.play("sparkle");
  }

  function startTypingLetter() {
    const full = buildFullLetterText();
    const body = document.getElementById("letter-body");
    let pos = 0;
    typingDone = false;
    document.getElementById("letter-skip-hint").textContent = "Tap letter to reveal instantly";

    clearInterval(typingTimer);
    typingTimer = setInterval(() => {
      pos += 1;
      if (pos >= full.length) {
        finishTypingLetter();
        return;
      }
      body.innerHTML = formatLetterHTML(full.slice(0, pos), true);
    }, 32);
  }

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;
    audio.play("envelope");

    const env = document.getElementById("big-envelope");
    const wrapper = document.getElementById("envelope-wrapper");
    const instruction = document.getElementById("env-instruction");

    env.classList.add("opening");
    instruction.textContent = "Opening…";
    window.launchConfetti(28, false);

    setTimeout(() => {
      wrapper.classList.add("fade-out");
    }, 1050);

    setTimeout(() => {
      wrapper.classList.add("hidden");
      document.getElementById("unfolded-letter-layout").classList.remove("hidden");
      startTypingLetter();
    }, 1450);
  }

  function resetEnvelopeScene() {
    envelopeOpened = false;
    typingDone = false;
    clearInterval(typingTimer);
    const env = document.getElementById("big-envelope");
    const wrapper = document.getElementById("envelope-wrapper");
    env.classList.remove("opening");
    wrapper.classList.remove("fade-out", "hidden");
    document.getElementById("env-instruction").textContent =
      "Tap the wax seal to open your letter ✨";
    document.getElementById("unfolded-letter-layout").classList.add("hidden");
    document.getElementById("letter-reveal-side").classList.remove("shown");
    document.getElementById("letter-body").innerHTML = "";
  }

  function initEnvelope() {
    const env = document.getElementById("big-envelope");
    env.addEventListener("click", openEnvelope);
    env.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });

    document.getElementById("letter-paper").addEventListener("click", () => {
      if (!typingDone) finishTypingLetter();
    });

    document.getElementById("enter-world-btn").addEventListener("click", () => {
      if (!chapterProgress.completed.letter) {
        audio.play("softError");
        showToast("Finish revealing the letter first! ♡", 2600);
        return;
      }
      unlockChapter(2);
      audio.play("click");
      goToChapter(2);
    });
  }

  /* ----------------------------------------------------------
   * Chapter Two — Scrapbook Gallery & Lightbox
   * ---------------------------------------------------------- */
  let lightboxIndex = 0;

  const STICKER_ICONS = {
    bow: "🎀",
    sparkle: "✨",
    heart: "♡",
    cloud: "☁",
    star: "★",
    ribbon: "🎗️",
  };

  function openNoteModal(title, body, extraImgSrc = null) {
    const modal = document.getElementById("note-modal");
    const content = document.getElementById("note-modal-content");
    content.innerHTML = `
      <span class="chapter-pill">LITTLE NOTE</span>
      <h3>${title}</h3>
      <p>${body}</p>
      ${extraImgSrc ? `<div class="note-extra-photo" id="note-extra-photo-box"><img alt="${title}" decoding="async" /></div>` : ""}
    `;
    if (extraImgSrc) {
      const img = content.querySelector("img");
      applyImageFallback(img, extraImgSrc, "♡");
    }
    modal.classList.remove("hidden");
  }

  function openLightbox(index) {
    const photos = cfg.gallery;
    if (!photos.length) return;
    lightboxIndex = (index + photos.length) % photos.length;
    const item = photos[lightboxIndex];

    const wrap = document.getElementById("lightbox-photo-wrap");
    wrap.innerHTML = `<img alt="${item.caption}" decoding="async" />`;
    applyImageFallback(wrap.querySelector("img"), item.src, "📷");

    document.getElementById("lightbox-date").textContent = item.date || "";
    document.getElementById("lightbox-caption").textContent = item.caption || "";
    document.getElementById("lightbox-note").textContent = item.note || "";
    document.getElementById("lightbox-modal").classList.remove("hidden");
  }

  function initGallery() {
    const wall = document.getElementById("scrapbook-wall");
    if (!wall) return;
    wall.innerHTML = "";

    cfg.gallery.slice(0, 4).forEach((item, idx) => {
      const wrapper = document.createElement("div");
      wrapper.className = "scrap-item gallery-four-item";
      wrapper.style.setProperty("--rot", `${item.rotation || 0}deg`);

      const fig = document.createElement("figure");
      fig.className = "polaroid";

      const tapeClass = item.tape || "top";
      fig.innerHTML = `
        <span class="washi-tape ${tapeClass}" aria-hidden="true"></span>
        <div class="polaroid-photo-box gallery-photo-box">
          <img alt="${item.caption}" decoding="async" />
        </div>
        <figcaption class="polaroid-caption">${item.caption}</figcaption>
      `;
      applyImageFallback(fig.querySelector("img"), item.src, "📷");

      fig.addEventListener("click", () => {
        audio.play("flip");
        openLightbox(idx);
      });

      const sticker = document.createElement("button");
      sticker.type = "button";
      sticker.className = "scrap-sticker-btn";
      sticker.title = "Tap sticker for a note!";
      sticker.textContent = STICKER_ICONS[item.sticker] || "✦";
      sticker.addEventListener("click", (e) => {
        e.stopPropagation();
        audio.play("sparkle");
        openNoteModal(item.caption, item.note || "A favorite little memory. ♡");
      });

      wrapper.appendChild(fig);
      wrapper.appendChild(sticker);
      wall.appendChild(wrapper);
    });

    // Lightbox events
    document.getElementById("lightbox-close").addEventListener("click", () => {
      document.getElementById("lightbox-modal").classList.add("hidden");
    });
    document.getElementById("lightbox-prev").addEventListener("click", () => {
      audio.play("flip");
      openLightbox(lightboxIndex - 1);
    });
    document.getElementById("lightbox-next").addEventListener("click", () => {
      audio.play("flip");
      openLightbox(lightboxIndex + 1);
    });
    document.getElementById("lightbox-modal").addEventListener("click", (e) => {
      if (e.target.id === "lightbox-modal") {
        e.target.classList.add("hidden");
      }
    });
    document.addEventListener("keydown", (e) => {
      const lb = document.getElementById("lightbox-modal");
      if (lb.classList.contains("hidden")) return;
      if (e.key === "Escape") lb.classList.add("hidden");
      if (e.key === "ArrowLeft") openLightbox(lightboxIndex - 1);
      if (e.key === "ArrowRight") openLightbox(lightboxIndex + 1);
    });
  }

  /* ----------------------------------------------------------
   * Chapter Three — Birthday Cake (EXACTLY 20 Candles!)
   * ---------------------------------------------------------- */
  let candleStates = [];
  let micStream = null;
  let micCtx = null;
  let micRaf = null;
  let blowCooldown = false;

  function renderCandles() {
    const container = document.getElementById("candles-container");
    container.innerHTML = "";
    const total = cfg.cake.candleCount || 20; // Always 20
    candleStates = Array(total).fill(false);

    // Arrange cleanly in 2 staggered rows of 10 so every candle is distinct & countable
    const backRow = document.createElement("div");
    backRow.className = "candle-row back";
    const frontRow = document.createElement("div");
    frontRow.className = "candle-row front";

    for (let i = 0; i < total; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "candle";
      btn.dataset.candleIdx = String(i);
      btn.title = `Candle #${i + 1}`;
      btn.setAttribute("aria-label", `Candle ${i + 1}`);
      btn.innerHTML = `
        <span class="candle-flame"></span>
        <span class="candle-smoke"></span>
        <span class="candle-wick"></span>
        <span class="candle-body"></span>
      `;
      btn.addEventListener("click", () => toggleSingleCandle(i));

      if (i < 10) backRow.appendChild(btn);
      else frontRow.appendChild(btn);
    }

    container.appendChild(backRow);
    container.appendChild(frontRow);
    updateCandleCounter();
  }

  function updateCandleCounter() {
    const litCount = candleStates.filter(Boolean).length;
    const total = candleStates.length;
    document.getElementById("candle-count-text").textContent = `${litCount} / ${total} lit`;
    document.querySelector(".candle-dot").classList.toggle("lit", litCount > 0);
    document.getElementById("cake-warm-glow").classList.toggle("active", litCount > 0);
  }

  function setCakeStep(stepId) {
    ["cake-step-light", "cake-step-wish", "cake-step-blow", "cake-step-celebrate"].forEach(
      (id) => document.getElementById(id).classList.toggle("hidden", id !== stepId)
    );
  }

  function toggleSingleCandle(idx) {
    candleStates[idx] = !candleStates[idx];
    const el = document.querySelector(`.candle[data-candle-idx="${idx}"]`);
    if (el) {
      el.classList.toggle("lit", candleStates[idx]);
      if (!candleStates[idx]) {
        el.classList.add("smoking");
        setTimeout(() => el.classList.remove("smoking"), 1200);
      }
    }
    audio.play(candleStates[idx] ? "lightCandle" : "flip");
    updateCandleCounter();

    if (candleStates.every(Boolean)) {
      setCakeStep("cake-step-wish");
    }
  }

  function lightAllCandles() {
    const btn = document.getElementById("light-candles-btn");
    btn.disabled = true;
    document.getElementById("cake-scene").classList.remove("dimmed");
    stopMicrophone();

    const candles = document.querySelectorAll(".candle");
    candles.forEach((el, i) => {
      setTimeout(() => {
        candleStates[i] = true;
        el.classList.add("lit");
        if (i % 3 === 0) audio.play("lightCandle");
        updateCandleCounter();
        if (i === candles.length - 1) {
          btn.disabled = false;
          setCakeStep("cake-step-wish");
        }
      }, i * 55);
    });
  }

  function extinguishAllCandles() {
    if (blowCooldown) return;
    blowCooldown = true;
    stopMicrophone();
    audio.play("blowCandle");

    const candles = document.querySelectorAll(".candle");
    candles.forEach((el, i) => {
      setTimeout(() => {
        candleStates[i] = false;
        el.classList.remove("lit");
        el.classList.add("smoking");
        setTimeout(() => el.classList.remove("smoking"), 1200);
        updateCandleCounter();
      }, i * 28);
    });

    setTimeout(() => {
      document.getElementById("cake-scene").classList.add("dimmed");
      setCakeStep("cake-step-celebrate");
      window.launchConfetti(140, true);
      setTimeout(() => window.launchConfetti(90, false), 520);
      blowCooldown = false;

      // Unlock Game 1 (Sudoku) only after all 20 candles are blown out!
      chapterProgress.completed.cake = true;
      unlockChapter(4);
    }, 620);
  }

  function stopMicrophone() {
    if (micRaf) {
      cancelAnimationFrame(micRaf);
      micRaf = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (micCtx) {
      micCtx.close().catch(() => {});
      micCtx = null;
    }
    const meter = document.getElementById("mic-meter-box");
    const fill = document.getElementById("mic-bar-fill");
    if (meter) meter.classList.add("hidden");
    if (fill) fill.style.width = "0%";
  }

  async function startMicrophoneBlow() {
    const feedback = document.getElementById("cake-mic-feedback");
    feedback.classList.add("hidden");

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      feedback.textContent =
        "Microphone isn't supported in this browser. Tap 'BLOW OUT THE CANDLES' instead! ♡";
      feedback.classList.remove("hidden");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStream = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      micCtx = new AudioCtx();
      const source = micCtx.createMediaStreamSource(stream);
      const analyser = micCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const meter = document.getElementById("mic-meter-box");
      const fill = document.getElementById("mic-bar-fill");
      meter.classList.remove("hidden");

      let loudFrames = 0;

      const listen = () => {
        if (!micStream) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        const pct = Math.min(100, Math.round((avg / 95) * 100));
        fill.style.width = `${pct}%`;

        if (avg > 44) {
          loudFrames++;
          if (loudFrames >= 5) {
            extinguishAllCandles();
            return;
          }
        } else {
          loudFrames = Math.max(0, loudFrames - 1);
        }
        micRaf = requestAnimationFrame(listen);
      };
      micRaf = requestAnimationFrame(listen);
    } catch (_) {
      stopMicrophone();
      feedback.textContent =
        "Microphone access wasn't allowed — no worries! Just tap 'BLOW OUT THE CANDLES' below. ♡";
      feedback.classList.remove("hidden");
    }
  }

  function initCake() {
    renderCandles();
    document.getElementById("light-candles-btn").addEventListener("click", lightAllCandles);
    document.getElementById("make-wish-btn").addEventListener("click", () => {
      audio.play("sparkle");
      setCakeStep("cake-step-blow");
    });
    document.getElementById("mic-blow-btn").addEventListener("click", startMicrophoneBlow);
    document.getElementById("mic-stop-btn").addEventListener("click", stopMicrophone);
    document.getElementById("manual-blow-btn").addEventListener("click", extinguishAllCandles);
    document.getElementById("replay-cake-btn").addEventListener("click", () => {
      audio.play("click");
      document.getElementById("cake-scene").classList.remove("dimmed");
      setCakeStep("cake-step-light");
      lightAllCandles();
    });
  }

  /* ----------------------------------------------------------
   * Chapter Six — Calm Final Letter ("Here, There and Everywhere")
   * ---------------------------------------------------------- */
  let finalLetterRevealed = false;
  let finalRevealTimers = [];

  function clearFinalRevealTimers() {
    finalRevealTimers.forEach((t) => clearTimeout(t));
    finalRevealTimers = [];
  }

  function prepareFinalLetterChapter() {
    const waitNote = document.getElementById("final-wait-note");
    const content = document.getElementById("final-letter-content");
    const hint = document.getElementById("final-song-hint");

    if (finalLetterRevealed) {
      waitNote.classList.add("hidden");
      content.classList.add("revealed");
      return;
    }

    clearFinalRevealTimers();
    waitNote.classList.remove("hidden");
    content.classList.remove("revealed");
    document.querySelectorAll("#final-letter-body .final-para").forEach((p) => {
      p.classList.remove("visible");
    });
    document.getElementById("final-signoff-box").classList.remove("visible");
    document.getElementById("final-actions").classList.remove("visible");
    if (hint) hint.textContent = "Press play to begin this quiet chapter";
  }

  function revealFinalLetterParagraphs() {
    if (finalLetterRevealed) return;
    finalLetterRevealed = true;
    clearFinalRevealTimers();

    const waitNote = document.getElementById("final-wait-note");
    const content = document.getElementById("final-letter-content");
    waitNote.classList.add("hidden");
    content.classList.add("revealed");

    const paras = document.querySelectorAll("#final-letter-body .final-para");
    paras.forEach((p) => p.classList.remove("visible"));
    paras.forEach((p, idx) => {
      finalRevealTimers.push(
        setTimeout(() => p.classList.add("visible"), 550 + idx * 880)
      );
    });

    const signoffDelay = 550 + paras.length * 880 + 280;
    finalRevealTimers.push(
      setTimeout(() => {
        document.getElementById("final-signoff-box").classList.add("visible");
      }, signoffDelay)
    );
    finalRevealTimers.push(
      setTimeout(() => {
        document.getElementById("final-actions").classList.add("visible");
      }, signoffDelay + 650)
    );
  }

  function initFinalLetterControls() {
    const handlePlayFinal = () => {
      audio.selectTrack("final", { fadeMs: 420 });
      setTimeout(() => {
        audio.toggleMusic(
          (track) => {
            const hint = document.getElementById("final-song-hint");
            if (hint) {
              hint.textContent = `Add ${track.src} to hear this song ♪`;
            }
            showToast(`Drop ${track.src} into assets/ to hear "${track.title}" ♪`, 3800);
            // Still gently reveal the heartfelt letter even if the MP3 isn't placed yet
            revealFinalLetterParagraphs();
          },
          () => {
            const hint = document.getElementById("final-song-hint");
            if (hint) hint.textContent = "Now playing • Read slowly ♡";
            revealFinalLetterParagraphs();
          }
        );
      }, 60);
    };

    document.getElementById("final-play-btn").addEventListener("click", handlePlayFinal);
    document.getElementById("final-vinyl-btn").addEventListener("click", handlePlayFinal);
    document.getElementById("final-read-anyway-btn").addEventListener("click", () => {
      audio.play("sparkle");
      revealFinalLetterParagraphs();
    });
  }

  /* ----------------------------------------------------------
   * Audio HUD (3-Track Vinyl Player + Global Mute)
   * ---------------------------------------------------------- */
  function initAudioHUD() {
    const muteBtn = document.getElementById("mute-btn");
    const muteIcon = document.getElementById("mute-icon");
    const vinylPlayer = document.getElementById("vinyl-player");
    const vinylDisc = document.getElementById("vinyl-disc");
    const vinylTitle = document.getElementById("vinyl-title");
    const vinylArtist = document.getElementById("vinyl-artist");
    const vinylToggle = document.getElementById("vinyl-toggle");
    const vinylPlayText = document.getElementById("vinyl-play-text");
    const vinylVolume = document.getElementById("vinyl-volume");
    const finalVinylDisc = document.getElementById("final-vinyl-disc");
    const finalPlayBtn = document.getElementById("final-play-btn");
    const finalSongHint = document.getElementById("final-song-hint");

    function paintMute() {
      const m = audio.isMuted();
      muteBtn.classList.toggle("muted", m);
      muteIcon.textContent = m ? "✕" : "♪";
    }
    paintMute();

    muteBtn.addEventListener("click", () => {
      audio.toggleMute();
      paintMute();
    });

    const handleToggleMusic = () => {
      audio.toggleMusic(
        (track) => {
          showToast(
            `Drop ${track.src} to play "${track.title} — ${track.artist}" ♪`,
            3800
          );
          if (currentChapter === 7 && audio.getTrackKey() === "final") {
            revealFinalLetterParagraphs();
          }
        },
        () => {
          if (currentChapter === 7 && audio.getTrackKey() === "final") {
            revealFinalLetterParagraphs();
          }
        }
      );
    };
    vinylToggle.addEventListener("click", handleToggleMusic);
    vinylPlayText.addEventListener("click", handleToggleMusic);
    vinylVolume.addEventListener("input", (e) => {
      audio.setMusicVolume(e.target.value);
    });

    document.querySelectorAll(".vinyl-track-dots .track-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        audio.play("click");
        const key = dot.dataset.track;
        audio.selectTrack(key, { autoplay: true });
        const t = cfg.assets.soundtrack[key];
        if (t) showToast(`Playing: ${t.title} — ${t.artist} ♪`, 2600);
      });
    });

    let lastTrackKey = null;
    audio.onMusicState((state) => {
      const isFinalTrackPlaying = state.playing && state.trackKey === "final";
      vinylDisc.classList.toggle("spinning", state.playing);
      vinylPlayText.textContent =
        state.status === "fading" ? "..." : state.playing ? "Pause" : "Play";

      if (finalVinylDisc) {
        finalVinylDisc.classList.toggle("spinning", isFinalTrackPlaying);
      }
      if (finalPlayBtn) {
        finalPlayBtn.textContent = isFinalTrackPlaying ? "❚❚ Pause" : "▶ Play";
      }
      if (finalSongHint && state.trackKey === "final") {
        if (state.playing) {
          finalSongHint.textContent = "Now playing • Read slowly ♡";
          if (currentChapter === 7 && !finalLetterRevealed) {
            revealFinalLetterParagraphs();
          }
        } else if (state.status === "missing") {
          finalSongHint.textContent = `Add ${state.track.src} to hear this song ♪`;
        } else if (!finalLetterRevealed) {
          finalSongHint.textContent = "Press play to begin this quiet chapter";
        } else {
          finalSongHint.textContent = "Paused • Press play anytime";
        }
      }

      if (lastTrackKey !== state.trackKey) {
        lastTrackKey = state.trackKey;
        vinylTitle.style.opacity = "0";
        vinylArtist.style.opacity = "0";
        setTimeout(() => {
          vinylTitle.textContent = state.track.title;
          vinylArtist.textContent = state.track.artist;
          vinylTitle.style.opacity = "1";
          vinylArtist.style.opacity = "1";
        }, 160);
        vinylPlayer.classList.add("track-ready");
        setTimeout(() => vinylPlayer.classList.remove("track-ready"), 1100);
      }

      document.querySelectorAll(".vinyl-track-dots .track-dot").forEach((dot) => {
        dot.classList.toggle("active", dot.dataset.track === state.trackKey);
      });

      paintMute();
    });
  }

  /* ----------------------------------------------------------
   * Easter Eggs & Modals
   * ---------------------------------------------------------- */
  function initEasterEggs() {
    document.querySelectorAll("[data-easter='secret-star']").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.play("sparkle");
        openNoteModal(
          cfg.easterEggs.secretStarMessage.title,
          cfg.easterEggs.secretStarMessage.body
        );
        window.launchConfetti(40, true);
      });
    });

    document.querySelectorAll("[data-easter='hidden-heart']").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.play("sparkle");
        openNoteModal(
          cfg.easterEggs.hiddenHeartPhoto.title,
          cfg.easterEggs.hiddenHeartPhoto.caption,
          cfg.assets.extraPhoto
        );
      });
    });

    document.getElementById("note-modal-close").addEventListener("click", () => {
      document.getElementById("note-modal").classList.add("hidden");
    });
    document.getElementById("note-modal").addEventListener("click", (e) => {
      if (e.target.id === "note-modal") {
        e.target.classList.add("hidden");
      }
    });
    document.getElementById("gacha-reveal-modal").addEventListener("click", (e) => {
      if (e.target.id === "gacha-reveal-modal") {
        e.target.classList.add("hidden");
      }
    });
    document.getElementById("collection-modal").addEventListener("click", (e) => {
      if (e.target.id === "collection-modal") {
        e.target.classList.add("hidden");
      }
    });
  }

  /* ----------------------------------------------------------
   * Boot
   * ---------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    bindConfigContent();
    initNavigation();
    initAudioHUD();
    initAmbientParticles();
    if (window.DahliaTheme && typeof window.DahliaTheme.init === "function") {
      window.DahliaTheme.init();
    }
    initCursorSparkles();
    initEnvelope();
    initGallery();
    initCake();
    initFinalLetterControls();
    initEasterEggs();
    updateProgressionUI();
    updateChapterNav();

    // Handle direct URL hash on initial load (only allow unlocked chapters)
    const initialHash = (window.location.hash || "").match(/^#chapter-(\d+)$/);
    if (initialHash) {
      const targetIdx = Number(initialHash[1]);
      if (targetIdx > 0 && isChapterUnlocked(targetIdx)) {
        goToChapter(targetIdx, { updateHistory: false });
      } else if (targetIdx > 0) {
        try {
          window.history.replaceState({ chapter: 0 }, "", "#chapter-0");
        } catch (_) {}
        showToast(`🔒 ${getLockedReason(targetIdx)}`, 3200);
      }
    } else {
      try {
        window.history.replaceState({ chapter: 0 }, "", "#chapter-0");
      } catch (_) {}
    }

    audio.attemptAutoplay();
  });
})();


// Reset all birthday website progress on every page refresh
window.addEventListener("beforeunload", () => {
  localStorage.clear();
  sessionStorage.clear();
});
