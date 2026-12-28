/**
 * ============================================================
 *  DAHLIA DECORATIVE THEME — For Devina Fardahlia Suci ♡
 * ============================================================
 *  Generates authentic, layered geometric Dahlia flower SVGs
 *  (concentric quilled petals in powder blue, baby blue, dusty
 *  blue, ivory white & subtle silver) plus hand-drawn doodles
 *  and gently floating petals.
 *  Strictly decorative (pointer-events: none).
 */

window.DahliaTheme = (function () {
  /**
   * Build a layered illustrated Dahlia SVG with N overlapping petal rings
   * so it unmistakably reads as a Dahlia (pointed radiating petals).
   */
  function buildDahliaSVG({
    size = 84,
    outerColor = "#A6CCE2",
    midColor = "#D7EAF5",
    innerColor = "#FFF9EF",
    accentColor = "#789BB5",
    strokeColor = "#344F68",
    doodle = false,
  } = {}) {
    const cx = 50;
    const cy = 50;

    function petalRing(count, rx, ry, dist, fill, strokeOp, rotateOffset, strokeW = 0.7) {
      let out = `<g transform="rotate(${rotateOffset} ${cx} ${cy})">`;
      for (let i = 0; i < count; i++) {
        const angle = (360 / count) * i;
        // Pointed Dahlia-style quilled petal path
        out += `<path transform="rotate(${angle} ${cx} ${cy})"
          d="M ${cx} ${cy - dist + ry * 0.45}
             C ${cx - rx * 1.15} ${cy - dist - ry * 0.12},
               ${cx - rx * 0.92} ${cy - dist - ry * 0.88},
               ${cx} ${cy - dist - ry * 1.12}
             C ${cx + rx * 0.92} ${cy - dist - ry * 0.88},
               ${cx + rx * 1.15} ${cy - dist - ry * 0.12},
               ${cx} ${cy - dist + ry * 0.45} Z"
          fill="${doodle ? "none" : fill}"
          stroke="${strokeColor}"
          stroke-opacity="${strokeOp}"
          stroke-width="${strokeW}"
          stroke-linejoin="round" />`;
      }
      out += `</g>`;
      return out;
    }

    if (doodle) {
      return `
        <svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
          ${petalRing(14, 7.2, 18.5, 23, "none", 0.45, 0, 1.15)}
          ${petalRing(12, 6.4, 14.5, 16, "none", 0.52, 15, 1.1)}
          ${petalRing(10, 5.2, 10.5, 10, "none", 0.58, 9, 1.05)}
          <circle cx="50" cy="50" r="6.2" fill="none" stroke="${strokeColor}" stroke-opacity="0.6" stroke-width="1.1" />
          <circle cx="50" cy="50" r="2.2" fill="${accentColor}" fill-opacity="0.45" />
        </svg>
      `;
    }

    return `
      <svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
        ${petalRing(16, 6.8, 19.5, 24, outerColor, 0.34, 0, 0.7)}
        ${petalRing(14, 6.4, 16.5, 19, accentColor, 0.28, 12.8, 0.65)}
        ${petalRing(12, 6.0, 13.5, 14, midColor, 0.32, 6, 0.65)}
        ${petalRing(10, 5.0, 10.0, 9.5, innerColor, 0.36, 18, 0.6)}
        ${petalRing(8, 3.6, 6.5, 5.5, midColor, 0.38, 0, 0.55)}
        <circle cx="50" cy="50" r="6.4" fill="#D4E0EA" stroke="${strokeColor}" stroke-opacity="0.32" stroke-width="0.6" />
        <circle cx="50" cy="50" r="3.4" fill="#FFF9EF" />
        <circle cx="48.5" cy="48.8" r="0.9" fill="#B8D8EA" />
        <circle cx="51.6" cy="49.2" r="0.8" fill="#B8D8EA" />
        <circle cx="50" cy="51.8" r="0.9" fill="#B8D8EA" />
      </svg>
    `;
  }

  /**
   * Build a delicate vintage blue Dahlia bouquet SVG for the Final Letter.
   */
  function buildBouquetSVG() {
    return `
      <svg viewBox="0 0 220 220" width="150" height="150" class="dahlia-bouquet-svg" aria-hidden="true">
        <!-- Soft stems & eucalyptus leaves -->
        <g stroke="#789BB5" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.85">
          <path d="M110 198 Q104 148 76 104" />
          <path d="M110 198 Q112 142 114 78" />
          <path d="M110 198 Q122 148 152 106" />
          <path d="M110 198 Q96 156 58 134" />
          <path d="M110 198 Q128 154 166 136" />
        </g>
        <g fill="#B8D8EA" fill-opacity="0.7" stroke="#344F68" stroke-opacity="0.28" stroke-width="0.8">
          <ellipse cx="64" cy="140" rx="14" ry="7" transform="rotate(-32 64 140)" />
          <ellipse cx="158" cy="142" rx="14" ry="7" transform="rotate(32 158 142)" />
          <ellipse cx="82" cy="128" rx="12" ry="6" transform="rotate(-48 82 128)" />
          <ellipse cx="140" cy="128" rx="12" ry="6" transform="rotate(48 140 128)" />
          <ellipse cx="94" cy="106" rx="11" ry="5.5" transform="rotate(-62 94 106)" />
          <ellipse cx="130" cy="104" rx="11" ry="5.5" transform="rotate(62 130 104)" />
        </g>
        <!-- Ribbon wrap & bow -->
        <path d="M90 162 L130 162 L120 198 L100 198 Z" fill="#FFF9EF" stroke="#789BB5" stroke-width="1.4" />
        <path d="M110 164 C94 150, 78 154, 83 167 C86 175, 99 172, 110 164Z" fill="#B8D8EA" stroke="#344F68" stroke-width="1.2" />
        <path d="M110 164 C126 150, 142 154, 137 167 C134 175, 121 172, 110 164Z" fill="#B8D8EA" stroke="#344F68" stroke-width="1.2" />
        <circle cx="110" cy="164" r="4" fill="#FFF9EF" stroke="#344F68" stroke-width="1.2" />
        <!-- Three layered Dahlias -->
        <g transform="translate(34, 62)">${buildDahliaSVG({ size: 74, outerColor: "#A6CCE2", midColor: "#D7EAF5", innerColor: "#FFF9EF", accentColor: "#789BB5" })}</g>
        <g transform="translate(114, 64)">${buildDahliaSVG({ size: 72, outerColor: "#B8D8EA", midColor: "#EBF5FB", innerColor: "#FFF9EF", accentColor: "#8DB5D0" })}</g>
        <g transform="translate(64, 24)">${buildDahliaSVG({ size: 96, outerColor: "#789BB5", midColor: "#B8D8EA", innerColor: "#FFF9EF", accentColor: "#A6CCE2" })}</g>
        <!-- Tiny sparkles -->
        <text x="28" y="54" font-size="11" fill="#E2C275">✦</text>
        <text x="182" y="58" font-size="10" fill="#789BB5">✧</text>
        <text x="108" y="20" font-size="9" fill="#FFF9EF">★</text>
      </svg>
    `;
  }

  /**
   * Inject Dahlia decorations cleanly into every chapter's slots.
   */
  function mountChapterDahlias() {
    const appendSlot = (parentSelector, className, html) => {
      const parent = document.querySelector(parentSelector);
      if (!parent) return;
      const el = document.createElement("div");
      el.className = `dahlia-deco ${className}`;
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = html;
      parent.appendChild(el);
    };

    // 1. Opening Scene — around portrait & envelope
    appendSlot(
      ".opening-scene",
      "dahlia-opening-tl dahlia-sway",
      buildDahliaSVG({ size: 76, outerColor: "#A6CCE2", midColor: "#D7EAF5", innerColor: "#FFF9EF", accentColor: "#789BB5" })
    );
    appendSlot(
      ".opening-scene",
      "dahlia-opening-br dahlia-sway-slow",
      buildDahliaSVG({ size: 68, outerColor: "#B8D8EA", midColor: "#EEF6FB", innerColor: "#FFF9EF", accentColor: "#8DB5D0" }) +
        `<span class="dahlia-sparkle">✦</span>`
    );
    appendSlot(
      ".opening-scene",
      "dahlia-opening-doodle",
      buildDahliaSVG({ size: 54, doodle: true, strokeColor: "#789BB5" })
    );

    // 2. Birthday Letter — pressed flowers in corners of the letter paper & envelope
    appendSlot(
      ".letter-paper",
      "dahlia-letter-tl dahlia-sway-slow",
      buildDahliaSVG({ size: 42, outerColor: "#B8D8EA", midColor: "#D7EAF5", innerColor: "#FFF9EF", accentColor: "#789BB5" })
    );
    appendSlot(
      ".letter-paper",
      "dahlia-letter-br",
      buildDahliaSVG({ size: 36, doodle: true, strokeColor: "#789BB5" })
    );
    appendSlot(
      ".letter-scene",
      "dahlia-env-corner dahlia-sway",
      buildDahliaSVG({ size: 64, outerColor: "#A6CCE2", midColor: "#FFF9EF", innerColor: "#D7EAF5", accentColor: "#789BB5" })
    );

    // 3. Little Gallery — gentle accents around the scrapbook edges (never covering photos)
    appendSlot(
      ".gallery-scene",
      "dahlia-gallery-bl dahlia-sway-slow",
      buildDahliaSVG({ size: 58, outerColor: "#B8D8EA", midColor: "#EBF5FB", innerColor: "#FFF9EF", accentColor: "#789BB5" })
    );
    appendSlot(
      ".gallery-scene",
      "dahlia-gallery-tr",
      buildDahliaSVG({ size: 46, doodle: true, strokeColor: "#789BB5" })
    );

    // 4. Birthday Cake — floral Dahlias framing the cake stand
    appendSlot(
      ".cake-stage",
      "dahlia-cake-left dahlia-sway",
      buildDahliaSVG({ size: 64, outerColor: "#A6CCE2", midColor: "#D7EAF5", innerColor: "#FFF9EF", accentColor: "#789BB5" }) +
        `<span class="dahlia-sparkle">✧</span>`
    );
    appendSlot(
      ".cake-stage",
      "dahlia-cake-right dahlia-sway-slow",
      buildDahliaSVG({ size: 58, outerColor: "#B8D8EA", midColor: "#FFF9EF", innerColor: "#D7EAF5", accentColor: "#8DB5D0" })
    );

    // 5. Sudoku & Photo Puzzle — subtle floral corner doodles
    appendSlot(
      "#chapter-4 .solo-game-scene",
      "dahlia-game-bl",
      buildDahliaSVG({ size: 50, doodle: true, strokeColor: "#789BB5" })
    );
    appendSlot(
      "#chapter-4 .solo-game-scene",
      "dahlia-game-tr dahlia-sway-slow",
      buildDahliaSVG({ size: 42, outerColor: "#B8D8EA", midColor: "#D7EAF5", innerColor: "#FFF9EF", accentColor: "#789BB5" })
    );
    appendSlot(
      "#chapter-5 .solo-game-scene",
      "dahlia-game-bl",
      buildDahliaSVG({ size: 50, doodle: true, strokeColor: "#789BB5" })
    );
    appendSlot(
      "#chapter-5 .solo-game-scene",
      "dahlia-game-tr dahlia-sway-slow",
      buildDahliaSVG({ size: 42, outerColor: "#A6CCE2", midColor: "#EEF6FB", innerColor: "#FFF9EF", accentColor: "#789BB5" })
    );

    // 6. Gacha Machine — delicate Dahlias beside the capsule machine
    appendSlot(
      ".gacha-machine-wrap",
      "dahlia-gacha-left dahlia-sway",
      buildDahliaSVG({ size: 52, outerColor: "#B8D8EA", midColor: "#FFF9EF", innerColor: "#D7EAF5", accentColor: "#789BB5" })
    );
    appendSlot(
      ".gacha-scene",
      "dahlia-gacha-tr",
      buildDahliaSVG({ size: 48, doodle: true, strokeColor: "#789BB5" })
    );

    // 7. Final Letter — dreamy Dahlia bouquet under the framed portrait
    appendSlot(
      ".final-portrait-col",
      "dahlia-final-bouquet dahlia-sway-slow",
      buildBouquetSVG()
    );
    appendSlot(
      ".final-scene",
      "dahlia-final-tr dahlia-sway",
      buildDahliaSVG({ size: 56, outerColor: "#A6CCE2", midColor: "#D7EAF5", innerColor: "#FFF9EF", accentColor: "#789BB5" })
    );
  }

  /**
   * Spawn a few soft, gently falling Dahlia petals across the ambient layer.
   */
  function mountFloatingPetals() {
    const container = document.getElementById("ambient-particles");
    if (!container) return;
    const colors = ["#D7EAF5", "#B8D8EA", "#FFF9EF", "#A6CCE2"];
    for (let i = 0; i < 6; i++) {
      const p = document.createElement("span");
      p.className = "floating-dahlia-petal";
      p.setAttribute("aria-hidden", "true");
      p.style.left = `${8 + i * 16 + Math.random() * 6}%`;
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = `${11 + Math.random() * 7}s`;
      p.style.animationDelay = `${-Math.random() * 14}s`;
      container.appendChild(p);
    }
  }

  /**
   * Build an animated layered Dahlia SVG for the full-screen chapter transition.
   * Each concentric ring gets its own `.bloom-layer` group so petals bloom
   * outward layer by layer with natural staggered easing.
   */
  function buildBloomDahliaSVG() {
    const cx = 100;
    const cy = 100;

    function ring(count, rx, ry, dist, fill, strokeOp, rotateOffset, layerClass, strokeW = 0.85) {
      let out = `<g class="bloom-layer ${layerClass}">`;
      out += `<g transform="rotate(${rotateOffset} ${cx} ${cy})">`;
      for (let i = 0; i < count; i++) {
        const angle = (360 / count) * i;
        out += `<path transform="rotate(${angle} ${cx} ${cy})"
          d="M ${cx} ${cy - dist + ry * 0.48}
             C ${cx - rx * 1.18} ${cy - dist - ry * 0.1},
               ${cx - rx * 0.9} ${cy - dist - ry * 0.86},
               ${cx} ${cy - dist - ry * 1.16}
             C ${cx + rx * 0.9} ${cy - dist - ry * 0.86},
               ${cx + rx * 1.18} ${cy - dist - ry * 0.1},
               ${cx} ${cy - dist + ry * 0.48} Z"
          fill="${fill}"
          stroke="#344F68"
          stroke-opacity="${strokeOp}"
          stroke-width="${strokeW}"
          stroke-linejoin="round" />`;
      }
      out += `</g></g>`;
      return out;
    }

    return `
      <svg viewBox="0 0 200 200" class="dt-dahlia-svg" aria-hidden="true">
        <defs>
          <radialGradient id="dt-outer-grad" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stop-color="#B8D8EA" />
            <stop offset="100%" stop-color="#789BB5" />
          </radialGradient>
          <radialGradient id="dt-mid-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#E7F3FA" />
            <stop offset="100%" stop-color="#A6CCE2" />
          </radialGradient>
          <radialGradient id="dt-inner-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF9EF" />
            <stop offset="100%" stop-color="#D7EAF5" />
          </radialGradient>
        </defs>
        ${ring(18, 12.2, 37, 46, "url(#dt-outer-grad)", 0.36, 0, "bloom-l5", 0.9)}
        ${ring(16, 11.4, 31.5, 37, "#789BB5", 0.32, 11.2, "bloom-l4", 0.85)}
        ${ring(14, 10.6, 26, 28, "url(#dt-mid-grad)", 0.36, 6, "bloom-l3", 0.85)}
        ${ring(12, 9.2, 20, 19.5, "url(#dt-inner-grad)", 0.4, 15, "bloom-l2", 0.8)}
        ${ring(10, 6.8, 13.5, 11.5, "#FFF9EF", 0.42, 9, "bloom-l1", 0.75)}
        <g class="bloom-layer bloom-core">
          <circle cx="100" cy="100" r="12.5" fill="#D4E0EA" stroke="#344F68" stroke-opacity="0.34" stroke-width="0.9" />
          <circle cx="100" cy="100" r="7" fill="#FFF9EF" />
          <circle cx="97" cy="98" r="1.4" fill="#A6CCE2" />
          <circle cx="103" cy="98.5" r="1.3" fill="#A6CCE2" />
          <circle cx="100" cy="103.5" r="1.4" fill="#A6CCE2" />
        </g>
      </svg>
    `;
  }

  /**
   * Build transition variation metadata for every chapter pair.
   */
  function getTransitionVariant(fromIdx, toIdx) {
    if (fromIdx === 0 && toIdx === 1) return { mode: "bloom", totalMs: 2200, swapMs: 1080 };
    if (fromIdx === 1 && toIdx === 2) return { mode: "sweep", totalMs: 1850, swapMs: 880 };
    if (fromIdx === 2 && toIdx === 3) return { mode: "fall", totalMs: 1900, swapMs: 900 };
    if (fromIdx === 3 && toIdx === 4) return { mode: "cover", totalMs: 1750, swapMs: 820 };
    if (fromIdx === 4 && toIdx === 5) return { mode: "rotate", totalMs: 1900, swapMs: 900 };
    if (fromIdx === 5 && toIdx === 6) return { mode: "sparkle", totalMs: 2050, swapMs: 980 };
    if (fromIdx === 6 && toIdx === 7) return { mode: "bouquet", totalMs: 2300, swapMs: 1120 };
    return { mode: "bloom", totalMs: 1650, swapMs: 780 };
  }

  let overlayEl = null;
  let activeTransition = false;
  let swapTimer = null;
  let endTimer = null;

  function ensureTransitionOverlay() {
    if (overlayEl) return overlayEl;
    overlayEl = document.createElement("div");
    overlayEl.id = "dahlia-transition-overlay";
    overlayEl.className = "dahlia-transition-overlay";
    overlayEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlayEl);
    return overlayEl;
  }

  function buildPetalsHTML(count, mode) {
    const colors = ["#FFF9EF", "#D7EAF5", "#B8D8EA", "#A6CCE2", "#789BB5"];
    let html = `<div class="dt-petals-layer">`;
    for (let i = 0; i < count; i++) {
      const color = colors[i % colors.length];
      if (mode === "sweep") {
        const top = 8 + (i / count) * 84;
        const delay = (i % 7) * 55;
        const dur = 1050 + (i % 4) * 140;
        html += `<span class="dt-petal dt-petal-sweep" style="--top:${top}%;--delay:${delay}ms;--dur:${dur}ms;--col:${color};--rot:${(i * 47) % 360}deg;"></span>`;
      } else if (mode === "fall") {
        const left = 5 + ((i * 9.3) % 90);
        const delay = (i % 8) * 65;
        const dur = 1150 + (i % 4) * 160;
        html += `<span class="dt-petal dt-petal-fall" style="--left:${left}%;--delay:${delay}ms;--dur:${dur}ms;--col:${color};--drift:${((i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10))}px;"></span>`;
      } else {
        const angle = (360 / count) * i + (i % 2) * 9;
        const dist = 120 + (i % 4) * 48;
        const delay = 140 + (i % 5) * 70;
        html += `<span class="dt-petal dt-petal-burst" style="--ang:${angle}deg;--dist:${dist}px;--delay:${delay}ms;--col:${color};"></span>`;
      }
    }
    html += `</div>`;
    return html;
  }

  function buildSparklesHTML(count) {
    const glyphs = ["✦", "✧", "⋆", "♡"];
    let html = `<div class="dt-sparkles-layer">`;
    for (let i = 0; i < count; i++) {
      const angle = (360 / count) * i + 12;
      const dist = 72 + (i % 4) * 46;
      const delay = 160 + (i % 6) * 85;
      const size = 12 + (i % 3) * 6;
      html += `<span class="dt-sparkle" style="--ang:${angle}deg;--dist:${dist}px;--delay:${delay}ms;font-size:${size}px;">${glyphs[i % glyphs.length]}</span>`;
    }
    html += `</div>`;
    return html;
  }

  /**
   * Play the unified Dahlia flower transition between any two chapters.
   */
  function playTransition(fromIdx, toIdx, { onSwap, onDone } = {}) {
    const reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || fromIdx === toIdx) {
      if (typeof onSwap === "function") onSwap();
      if (typeof onDone === "function") onDone();
      return;
    }

    if (activeTransition) return;
    activeTransition = true;

    const { mode, totalMs, swapMs } = getTransitionVariant(fromIdx, toIdx);
    const el = ensureTransitionOverlay();

    const flowerMarkup =
      mode === "bouquet"
        ? `<div class="dt-centerpiece dt-bouquet-wrap">${buildBouquetSVG()}</div>`
        : `<div class="dt-centerpiece">${buildBloomDahliaSVG()}</div>`;

    const petalCount = mode === "fall" ? 18 : mode === "sweep" ? 16 : 12;
    const sparkleCount = mode === "sparkle" ? 18 : mode === "bouquet" ? 14 : 10;

    el.className = `dahlia-transition-overlay dt-mode-${mode} active`;
    el.style.setProperty("--dt-total", `${totalMs}ms`);
    el.innerHTML = `
      <div class="dt-backdrop"></div>
      <div class="dt-glow"></div>
      ${flowerMarkup}
      ${buildPetalsHTML(petalCount, mode)}
      ${buildSparklesHTML(sparkleCount)}
    `;

    clearTimeout(swapTimer);
    clearTimeout(endTimer);

    swapTimer = setTimeout(() => {
      if (typeof onSwap === "function") {
        try {
          onSwap();
        } catch (_) {}
      }
      el.classList.add("revealing");
    }, swapMs);

    endTimer = setTimeout(() => {
      el.className = "dahlia-transition-overlay";
      el.innerHTML = "";
      activeTransition = false;
      if (typeof onDone === "function") {
        try {
          onDone();
        } catch (_) {}
      }
    }, totalMs);
  }

  function init() {
    mountChapterDahlias();
    mountFloatingPetals();
  }

  return {
    init,
    buildDahliaSVG,
    buildBloomDahliaSVG,
    playTransition,
    isTransitioning: () => activeTransition,
  };
})();
