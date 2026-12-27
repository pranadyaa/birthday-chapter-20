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

  function init() {
    mountChapterDahlias();
    mountFloatingPetals();
  }

  return { init, buildDahliaSVG };
})();
