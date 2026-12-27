/**
 * ============================================================
 *  CHAPTER FIVE — BIRTHDAY GACHA MACHINE (5 Collectible Coupons)
 * ============================================================
 *  Coupons:
 *    COMMON (50%): One Free Hug, One Free Compliment
 *    RARE   (35%): Movie Date, Photobooth Together
 *    EPIC   (15%): One Free Hand Hold
 *  Saves collected coupons + unique coupon IDs to localStorage.
 *  Smart duplicate prevention prioritizes uncollected coupons.
 */

window.BirthdayGacha = (function () {
  const STORAGE_KEY = "chapter20_gacha_collection_v2";

  // Bespoke dreamy blue vintage SVG illustrations for each of the 5 coupons
  const CARD_ART = {
    hug: `
      <svg viewBox="0 0 110 82" width="104" height="78" aria-hidden="true">
        <rect x="6" y="8" width="98" height="66" rx="14" fill="#EAF4FA" stroke="#789BB5" stroke-width="1.5" stroke-dasharray="4 3"/>
        <circle cx="38" cy="40" r="17" fill="#B8D8EA" stroke="#344F68" stroke-width="2"/>
        <circle cx="72" cy="40" r="17" fill="#FFF9EF" stroke="#344F68" stroke-width="2"/>
        <path d="M26 42 C34 58, 76 58, 84 42" fill="none" stroke="#344F68" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M31 35 C37 22, 73 22, 79 35" fill="none" stroke="#789BB5" stroke-width="2" stroke-linecap="round"/>
        <text x="55" y="45" text-anchor="middle" font-size="18" fill="#344F68">♡</text>
        <text x="19" y="23" font-size="11" fill="#789BB5">✦</text>
        <text x="86" y="64" font-size="11" fill="#A6CCE2">✧</text>
      </svg>
    `,
    compliment: `
      <svg viewBox="0 0 110 82" width="104" height="78" aria-hidden="true">
        <rect x="6" y="8" width="98" height="66" rx="14" fill="#F2F8FC" stroke="#789BB5" stroke-width="1.5" stroke-dasharray="4 3"/>
        <path d="M22 24 H88 V54 H58 L44 65 V54 H22 Z" fill="#FFF9EF" stroke="#344F68" stroke-width="2" stroke-linejoin="round"/>
        <text x="55" y="44" text-anchor="middle" font-size="19" fill="#4A6FA5">✦ ♡ ✦</text>
        <circle cx="24" cy="60" r="3" fill="#B8D8EA"/>
        <text x="82" y="21" font-size="12" fill="#E2C275">★</text>
      </svg>
    `,
    movie: `
      <svg viewBox="0 0 110 82" width="104" height="78" aria-hidden="true">
        <rect x="6" y="8" width="98" height="66" rx="14" fill="#DCECF6" stroke="#5D8CB8" stroke-width="1.5" stroke-dasharray="4 3"/>
        <rect x="18" y="25" width="74" height="34" rx="6" fill="#FFF9EF" stroke="#344F68" stroke-width="2"/>
        <rect x="18" y="25" width="74" height="9" rx="3" fill="#789BB5" stroke="#344F68" stroke-width="1.6"/>
        <path d="M30 25 L36 34 M46 25 L52 34 M62 25 L68 34 M78 25 L84 34" stroke="#FFF9EF" stroke-width="2.2"/>
        <polygon points="49,40 49,54 63,47" fill="#4A6FA5"/>
        <text x="15" y="21" font-size="11" fill="#344F68">✧</text>
        <text x="89" y="68" font-size="11" fill="#E2C275">✦</text>
      </svg>
    `,
    photobooth: `
      <svg viewBox="0 0 110 82" width="104" height="78" aria-hidden="true">
        <rect x="6" y="8" width="98" height="66" rx="14" fill="#DCECF6" stroke="#5D8CB8" stroke-width="1.5" stroke-dasharray="4 3"/>
        <g transform="rotate(-7 55 41)">
          <rect x="26" y="13" width="26" height="56" rx="3" fill="#FFF9EF" stroke="#344F68" stroke-width="1.8"/>
          <rect x="30" y="17" width="18" height="14" fill="#B8D8EA"/>
          <rect x="30" y="34" width="18" height="14" fill="#D7EAF5"/>
          <rect x="30" y="51" width="18" height="11" fill="#A6CCE2"/>
        </g>
        <g transform="rotate(8 55 41)">
          <rect x="54" y="15" width="32" height="52" rx="4" fill="#FFF9EF" stroke="#344F68" stroke-width="1.8"/>
          <rect x="58" y="19" width="24" height="32" fill="#B8D8EA"/>
          <text x="70" y="40" text-anchor="middle" font-size="15" fill="#344F68">♡</text>
        </g>
        <text x="18" y="64" font-size="12" fill="#E2C275">✦</text>
      </svg>
    `,
    handhold: `
      <svg viewBox="0 0 110 82" width="104" height="78" aria-hidden="true">
        <rect x="6" y="8" width="98" height="66" rx="14" fill="#E2ECF7" stroke="#4A6FA5" stroke-width="1.8" stroke-dasharray="4 3"/>
        <circle cx="55" cy="42" r="24" fill="rgba(255,249,239,0.9)" stroke="#E2C275" stroke-width="1.8"/>
        <path d="M18 46 C30 46, 36 42, 46 42 C52 42, 54 46, 55 49" fill="none" stroke="#344F68" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M92 46 C80 46, 74 42, 64 42 C58 42, 56 46, 55 49" fill="none" stroke="#789BB5" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M47 45 C47 38, 63 38, 63 45" fill="none" stroke="#344F68" stroke-width="2.4" stroke-linecap="round"/>
        <text x="55" y="33" text-anchor="middle" font-size="15" fill="#B8913A">♡</text>
        <text x="23" y="25" font-size="12" fill="#E2C275">✦</text>
        <text x="82" y="25" font-size="12" fill="#E2C275">✦</text>
      </svg>
    `,
  };

  const ICONS = {
    hug: "🤗",
    compliment: "✨",
    movie: "🎬",
    photobooth: "📸",
    handhold: "🤝",
  };

  const RARITY_COLORS = {
    COMMON: "#B8D8EA",
    RARE: "#6FA3CA",
    EPIC: "#4A6FA5",
  };

  const GACHA_DONE_KEY = "gachaCompleted";

  let collection = loadCollection();
  let busy = false;
  let pendingPull = null;
  let activeFilter = "ALL";
  let initialized = false;
  let onRewardCollected = null;

  function loadCollection() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            owned: parsed.owned && typeof parsed.owned === "object" ? parsed.owned : {},
            history: Array.isArray(parsed.history) ? parsed.history : [],
            gachaCompleted: Boolean(parsed.gachaCompleted),
          };
        }
      }
    } catch (_) {}
    return { owned: {}, history: [], gachaCompleted: false };
  }

  function isGachaCompleted() {
    let flagCompleted = false;
    try {
      flagCompleted = localStorage.getItem(GACHA_DONE_KEY) === "true";
    } catch (_) {}
    return Boolean(
      flagCompleted ||
        collection.gachaCompleted ||
        Object.keys(collection.owned || {}).length > 0
    );
  }

  function saveCollection() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collection));
      if (collection.gachaCompleted || Object.keys(collection.owned || {}).length > 0) {
        localStorage.setItem(GACHA_DONE_KEY, "true");
      }
    } catch (_) {}
  }

  function markGachaCompleted(reward) {
    collection.gachaCompleted = true;
    saveCollection();
    if (typeof onRewardCollected === "function") {
      onRewardCollected(reward || null);
    }
  }

  function uniqueCode(prefix) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let rand = "";
    for (let i = 0; i < 4; i++) {
      rand += chars[Math.floor(Math.random() * chars.length)];
    }
    return `CH20-${prefix}-${rand}`;
  }

  function rollRarity() {
    const probs = window.BIRTHDAY_CONFIG.gacha.probabilities;
    const roll = Math.random() * 100;
    let cumulative = 0;
    const order = ["COMMON", "RARE", "EPIC"];
    for (const tier of order) {
      cumulative += Number(probs[tier] || 0);
      if (roll < cumulative) return tier;
    }
    return "COMMON";
  }

  function pickReward() {
    const allRewards = window.BIRTHDAY_CONFIG.gacha.rewards;
    const unownedAll = allRewards.filter((r) => !collection.owned[r.id]);

    let reward;
    if (unownedAll.length > 0) {
      // Respect rarity odds among tiers that still have uncollected coupons first!
      const rolledTier = rollRarity();
      const unownedInTier = unownedAll.filter((r) => r.rarity === rolledTier);
      if (unownedInTier.length > 0) {
        reward = unownedInTier[Math.floor(Math.random() * unownedInTier.length)];
      } else {
        // Avoid duplicates whenever uncollected coupons remain
        reward = unownedAll[Math.floor(Math.random() * unownedAll.length)];
      }
    } else {
      // All 5 collected: spin freely among the 5 based on rarity odds
      const rolledTier = rollRarity();
      const tierPool = allRewards.filter((r) => r.rarity === rolledTier);
      const pool = tierPool.length ? tierPool : allRewards;
      reward = pool[Math.floor(Math.random() * pool.length)];
    }

    const isDuplicate = Boolean(collection.owned[reward.id]);
    const couponId = isDuplicate
      ? collection.owned[reward.id].couponId
      : uniqueCode(reward.codePrefix);

    return { reward, isDuplicate, couponId };
  }

  function populateDomeCapsules() {
    const pit = document.getElementById("capsules-pit");
    if (!pit) return;
    pit.innerHTML = "";
    const colors = [
      "#B8D8EA",
      "#D7EAF5",
      "#6FA3CA",
      "#4A6FA5",
      "#A6CCE2",
      "#B8D8EA",
      "#E2C275",
      "#789BB5",
      "#D7EAF5",
      "#6FA3CA",
      "#4A6FA5",
      "#A6CCE2",
      "#B8D8EA",
    ];
    const positions = [
      [8, 66], [38, 68], [66, 65], [96, 69], [126, 66], [156, 68],
      [22, 42], [54, 40], [88, 44], [120, 41], [148, 44],
      [44, 18], [98, 18],
    ];
    positions.forEach(([x, y], i) => {
      const el = document.createElement("div");
      el.className = "pit-capsule";
      el.style.left = `${(x / 196) * 86}%`;
      el.style.top = `${y}%`;
      el.style.setProperty("--cap-color", colors[i % colors.length]);
      el.style.transform = `rotate(${(i * 37) % 360}deg)`;
      pit.appendChild(el);
    });
  }

  function updateUIStats() {
    const allRewards = window.BIRTHDAY_CONFIG.gacha.rewards;
    const total = allRewards.length;
    const ownedCount = allRewards.filter((r) => Boolean(collection.owned[r.id])).length;

    const pill = document.getElementById("collection-pill");
    const prog = document.getElementById("collection-progress-text");
    if (pill) pill.textContent = `${ownedCount} / ${total} collected`;
    if (prog) prog.textContent = `${ownedCount} / ${total}`;

    const status = document.getElementById("gacha-status");
    if (status && !busy && !pendingPull) {
      status.textContent =
        ownedCount === total
          ? "All 5 coupons collected! Tap Collection Book to view them ♡"
          : `${total - ownedCount} surprise${total - ownedCount === 1 ? "" : "s"} still waiting inside!`;
    }

    const recent = document.getElementById("recent-pulls");
    if (recent) {
      recent.innerHTML = "";
      allRewards.forEach((reward) => {
        if (!collection.owned[reward.id]) return;
        const tag = document.createElement("button");
        tag.type = "button";
        tag.className = "mini-pull-tag";
        tag.textContent = `${ICONS[reward.icon] || "🎁"} ${reward.title}`;
        tag.title = "Tap to view this coupon";
        tag.addEventListener("click", () => {
          window.BirthdayAudio.play("click");
          showRevealModal(reward, collection.owned[reward.id].couponId, false, true);
        });
        recent.appendChild(tag);
      });
    }
  }

  function startPull() {
    if (busy || pendingPull) return;
    busy = true;

    const machine = document.getElementById("gacha-machine");
    const crankBtn = document.getElementById("gacha-crank-btn");
    const playBtn = document.getElementById("gacha-play-btn");
    const dropped = document.getElementById("dropped-capsule");
    const status = document.getElementById("gacha-status");

    playBtn.disabled = true;
    crankBtn.classList.add("turning");
    if (status) status.textContent = "Turning crank… shuffling capsules!";
    window.BirthdayAudio.play("click");

    setTimeout(() => {
      machine.classList.add("shaking");
      window.BirthdayAudio.play("gachaShake");
    }, 180);

    const pull = pickReward();

    setTimeout(() => {
      machine.classList.remove("shaking");
      crankBtn.classList.remove("turning");
      pendingPull = pull;

      dropped.classList.remove("hidden", "opening");
      dropped.style.setProperty(
        "--drop-color",
        RARITY_COLORS[pull.reward.rarity] || "#B8D8EA"
      );
      window.BirthdayAudio.play("gachaDrop");
      if (status) status.textContent = "A capsule popped out! Tap it to open ✨";
      busy = false;
    }, 980);
  }

  function openDroppedCapsule() {
    if (!pendingPull) return;
    const { reward, isDuplicate, couponId } = pendingPull;
    pendingPull = null;

    const dropped = document.getElementById("dropped-capsule");
    const playBtn = document.getElementById("gacha-play-btn");

    dropped.classList.add("opening");
    window.BirthdayAudio.play("gachaReveal", reward.rarity);

    if (!isDuplicate) {
      collection.owned[reward.id] = {
        couponId,
        obtainedAt: new Date().toISOString(),
        count: 1,
      };
    } else {
      collection.owned[reward.id].count =
        (collection.owned[reward.id].count || 1) + 1;
    }
    collection.history.unshift({
      rewardId: reward.id,
      couponId,
      isDuplicate,
      obtainedAt: new Date().toISOString(),
    });
    collection.history = collection.history.slice(0, 20);
    saveCollection();
    updateUIStats();

    setTimeout(() => {
      dropped.classList.add("hidden");
      dropped.classList.remove("opening");
      playBtn.disabled = false;
      showRevealModal(reward, couponId, isDuplicate, false);
    }, 430);
  }

  function showRevealModal(reward, couponId, isDuplicate, fromBook) {
    const modal = document.getElementById("gacha-reveal-modal");
    const card = document.getElementById("gacha-reveal-card");
    const content = document.getElementById("gacha-reveal-content");

    const rarityClass = reward.rarity.toLowerCase();
    const isEpic = reward.rarity === "EPIC";
    card.className = `modal-card gacha-reveal-card ${rarityClass} theme-${reward.theme || "hug"}`;

    content.innerHTML = `
      <div class="coupon-ticket coupon-theme-${reward.theme || "hug"}">
        <div class="coupon-notch left" aria-hidden="true"></div>
        <div class="coupon-notch right" aria-hidden="true"></div>
        <span class="rarity-chip ${rarityClass}">${reward.rarity} • ${reward.tag}</span>
        <div class="coupon-art-wrap">${CARD_ART[reward.icon] || ""}</div>
        <h3 class="coupon-title">${reward.title}</h3>
        <p class="coupon-desc">${reward.description}</p>
        <div class="coupon-id-strip">
          <span class="coupon-code">ID: ${couponId}</span>
        </div>
        <span class="dup-note">${
          fromBook
            ? "Saved in your Collection Book ♡"
            : isDuplicate
            ? "Already in your Collection Book ♡"
            : isEpic
            ? "✦ Special Epic Coupon Unlocked! ✦"
            : "New keepsake added to your Collection Book ♡"
        }</span>
      </div>
      <div style="margin-top:14px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
        <button class="glass-btn btn-sm" id="reveal-book-btn" type="button">Collection Book</button>
        <button class="glass-btn btn-sm cta-glow" id="reveal-ok-btn" type="button">${
          fromBook ? "Keep Coupon ♡" : "COLLECT REWARD ♡"
        }</button>
      </div>
    `;

    modal.classList.remove("hidden");

    if (!fromBook && window.launchConfetti) {
      if (isEpic) {
        window.launchConfetti(115, true);
        setTimeout(() => window.launchConfetti(60, false), 420);
      } else if (reward.rarity === "RARE") {
        window.launchConfetti(65, false);
      } else {
        window.launchConfetti(32, false);
      }
    }

    document.getElementById("reveal-ok-btn").addEventListener("click", () => {
      window.BirthdayAudio.play("sparkle");
      markGachaCompleted(reward);
      modal.classList.add("hidden");
    });
    document.getElementById("reveal-book-btn").addEventListener("click", () => {
      window.BirthdayAudio.play("click");
      markGachaCompleted(reward);
      modal.classList.add("hidden");
      openCollectionBook();
    });
  }

  function renderCollectionGrid() {
    const grid = document.getElementById("collection-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const rewards = window.BIRTHDAY_CONFIG.gacha.rewards.filter(
      (r) => activeFilter === "ALL" || r.rarity === activeFilter
    );

    rewards.forEach((r) => {
      const owned = collection.owned[r.id];
      const item = document.createElement("button");
      item.type = "button";
      item.className = `coll-item ${owned ? "owned" : "locked"}`;
      item.innerHTML = `
        <span class="rarity-chip ${r.rarity.toLowerCase()}">${r.rarity}</span>
        <div class="coll-item-art">${owned ? CARD_ART[r.icon] || "" : `<span class="coll-lock-icon">🔒</span>`}</div>
        <div class="coll-item-title">${owned ? r.title : "Mystery Capsule"}</div>
        <div class="coll-item-id">${owned ? owned.couponId : "Spin to unlock"}</div>
      `;
      if (owned) {
        item.addEventListener("click", () => {
          window.BirthdayAudio.play("click");
          document.getElementById("collection-modal").classList.add("hidden");
          showRevealModal(r, owned.couponId, false, true);
        });
      }
      grid.appendChild(item);
    });
  }

  function openCollectionBook() {
    renderCollectionGrid();
    document.getElementById("collection-modal").classList.remove("hidden");
  }

  function init() {
    if (initialized) return;
    initialized = true;

    populateDomeCapsules();
    updateUIStats();

    document.getElementById("gacha-play-btn").addEventListener("click", startPull);
    document.getElementById("gacha-crank-btn").addEventListener("click", startPull);

    const dropped = document.getElementById("dropped-capsule");
    dropped.addEventListener("click", openDroppedCapsule);
    dropped.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDroppedCapsule();
      }
    });

    document
      .getElementById("open-collection-btn")
      .addEventListener("click", () => {
        window.BirthdayAudio.play("click");
        openCollectionBook();
      });

    document
      .getElementById("collection-close")
      .addEventListener("click", () => {
        document.getElementById("collection-modal").classList.add("hidden");
      });
    document
      .getElementById("gacha-reveal-close")
      .addEventListener("click", () => {
        document.getElementById("gacha-reveal-modal").classList.add("hidden");
      });

    document.querySelectorAll("#collection-filters .filter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.BirthdayAudio.play("click");
        activeFilter = btn.dataset.filter;
        document
          .querySelectorAll("#collection-filters .filter-chip")
          .forEach((b) => b.classList.toggle("active", b === btn));
        renderCollectionGrid();
      });
    });

    document
      .getElementById("reset-collection-btn")
      .addEventListener("click", () => {
        if (confirm("Reset your collected birthday coupons?")) {
          collection = { owned: {}, history: [] };
          saveCollection();
          updateUIStats();
          renderCollectionGrid();
          window.BirthdayAudio.play("click");
        }
      });
  }

  return {
    init,
    openCollectionBook,
    hasCollectedAny: isGachaCompleted,
    isGachaCompleted,
    markGachaCompleted,
    onCollected: (fn) => { onRewardCollected = fn; },
  };
})();
