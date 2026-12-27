/**
 * ============================================================
 *  TWO-GAME PROGRESSION: SUDOKU → PHOTO PUZZLE → GACHA REWARD
 * ============================================================
 *  Game 1: 9x9 Sudoku (Easy / Medium / Hard, unique solutions)
 *  Game 2: 3x3 Sliding Photo Puzzle (assets/puzzle-photo.jpg)
 *  Saves completion progress in localStorage so refreshing
 *  never loses unlocked chapters.
 */

window.BirthdayGames = (function () {
  const PROGRESS_KEY = "chapter20_game_progress";
  const PUZZLE_DONE_KEY = "photoPuzzleCompleted";

  let progress = loadProgress();
  let sudokuCleanup = null;
  let puzzleCleanup = null;
  let activeSection = null;
  let onProgressChange = null;

  function loadProgress() {
    let flagCompleted = false;
    try {
      flagCompleted = localStorage.getItem(PUZZLE_DONE_KEY) === "true";
    } catch (_) {}

    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          const skipped =
            Boolean(parsed.sudokuSkipped) || parsed.sudokuStatus === "skipped";
          const done =
            Boolean(parsed.sudokuDone) ||
            skipped ||
            parsed.sudokuStatus === "completed";
          const puzCompleted =
            flagCompleted ||
            Boolean(parsed.photoPuzzleCompleted) ||
            Boolean(parsed.puzzleDone);
          return {
            sudokuDone: done,
            sudokuSkipped: skipped,
            sudokuStatus: skipped
              ? "skipped"
              : done
              ? "completed"
              : "pending",
            puzzleDone: puzCompleted,
            photoPuzzleCompleted: puzCompleted,
          };
        }
      }
    } catch (_) {}
    return {
      sudokuDone: false,
      sudokuSkipped: false,
      sudokuStatus: "pending",
      puzzleDone: flagCompleted,
      photoPuzzleCompleted: flagCompleted,
    };
  }

  function isSudokuPassed() {
    return Boolean(
      progress.sudokuDone ||
        progress.sudokuSkipped ||
        progress.sudokuStatus === "completed" ||
        progress.sudokuStatus === "skipped"
    );
  }

  function isPhotoPuzzleCompleted() {
    let flagCompleted = false;
    try {
      flagCompleted = localStorage.getItem(PUZZLE_DONE_KEY) === "true";
    } catch (_) {}
    return Boolean(
      progress.photoPuzzleCompleted || progress.puzzleDone || flagCompleted
    );
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
      if (progress.photoPuzzleCompleted || progress.puzzleDone) {
        localStorage.setItem(PUZZLE_DONE_KEY, "true");
      }
    } catch (_) {}
    if (typeof onProgressChange === "function") onProgressChange(progress);
  }

  function markPhotoPuzzleCompleted() {
    progress.photoPuzzleCompleted = true;
    progress.puzzleDone = true;
    saveProgress();
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ==========================================================
   * GAME 1 — 9x9 SUDOKU (Guaranteed Unique Solution Generator)
   * ========================================================== */
  const SUDOKU_BASE = [
    [5, 3, 4, 6, 7, 8, 9, 1, 2],
    [6, 7, 2, 1, 9, 5, 3, 4, 8],
    [1, 9, 8, 3, 4, 2, 5, 6, 7],
    [8, 5, 9, 7, 6, 1, 4, 2, 3],
    [4, 2, 6, 8, 5, 3, 7, 9, 1],
    [7, 1, 3, 9, 2, 4, 8, 5, 6],
    [9, 6, 1, 5, 3, 7, 2, 8, 4],
    [2, 8, 7, 4, 1, 9, 6, 3, 5],
    [3, 4, 5, 2, 8, 6, 1, 7, 9],
  ];

  function countSolutions(grid, limit = 2) {
    // Fast backtracking solver with MRV (minimum remaining values)
    let bestR = -1;
    let bestC = -1;
    let bestCandidates = null;

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] !== 0) continue;
        const used = new Uint8Array(10);
        for (let i = 0; i < 9; i++) {
          used[grid[r][i]] = 1;
          used[grid[i][c]] = 1;
        }
        const br = Math.floor(r / 3) * 3;
        const bc = Math.floor(c / 3) * 3;
        for (let dr = 0; dr < 3; dr++) {
          for (let dc = 0; dc < 3; dc++) {
            used[grid[br + dr][bc + dc]] = 1;
          }
        }
        const cands = [];
        for (let n = 1; n <= 9; n++) {
          if (!used[n]) cands.push(n);
        }
        if (cands.length === 0) return 0;
        if (!bestCandidates || cands.length < bestCandidates.length) {
          bestCandidates = cands;
          bestR = r;
          bestC = c;
          if (cands.length === 1) break;
        }
      }
      if (bestCandidates && bestCandidates.length === 1) break;
    }

    if (bestR === -1) return 1; // solved!

    let count = 0;
    for (let i = 0; i < bestCandidates.length; i++) {
      grid[bestR][bestC] = bestCandidates[i];
      count += countSolutions(grid, limit - count);
      grid[bestR][bestC] = 0;
      if (count >= limit) return count;
    }
    return count;
  }

  function generateUniqueSudoku(difficulty) {
    const digitMap = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const bandOrder = shuffle([0, 1, 2]);
    const stackOrder = shuffle([0, 1, 2]);

    const rowIdx = [];
    bandOrder.forEach((b) => {
      shuffle([0, 1, 2]).forEach((r) => rowIdx.push(b * 3 + r));
    });
    const colIdx = [];
    stackOrder.forEach((s) => {
      shuffle([0, 1, 2]).forEach((c) => colIdx.push(s * 3 + c));
    });

    const solution = rowIdx.map((r) =>
      colIdx.map((c) => digitMap[SUDOKU_BASE[r][c] - 1])
    );

    const targetClues =
      difficulty === "easy" ? 42 : difficulty === "medium" ? 34 : 28;
    const puzzle = solution.map((row) => row.slice());
    const positions = shuffle(Array.from({ length: 81 }, (_, i) => i));
    let clues = 81;

    for (let i = 0; i < positions.length && clues > targetClues; i++) {
      const p = positions[i];
      const r = Math.floor(p / 9);
      const c = p % 9;
      const backup = puzzle[r][c];
      puzzle[r][c] = 0;

      const copy = puzzle.map((row) => row.slice());
      if (countSolutions(copy, 2) !== 1) {
        puzzle[r][c] = backup; // Keep clue to preserve uniqueness
      } else {
        clues--;
      }
    }

    return { puzzle, solution };
  }

  function initSudoku(onUnlockNext, onSkip) {
    const root = document.getElementById("sudoku-root");
    if (!root) return;
    if (sudokuCleanup) sudokuCleanup();

    let difficulty = "easy";
    let puzzle = [];
    let solution = [];
    let board = [];
    let notes = [];
    let selected = { r: 0, c: 0 };
    let notesMode = false;
    let mistakes = 0;
    let seconds = 0;
    let won = false;
    let validateFlash = false;
    let statusMsg = "";
    let timerId = null;

    function startNew(diff) {
      difficulty = diff || difficulty;
      const gen = generateUniqueSudoku(difficulty);
      puzzle = gen.puzzle;
      solution = gen.solution;
      board = puzzle.map((row) => row.slice());
      notes = Array.from({ length: 9 }, () =>
        Array.from({ length: 9 }, () => new Set())
      );
      mistakes = 0;
      seconds = 0;
      won = false;
      validateFlash = false;
      statusMsg = "";
      notesMode = false;
      selected = { r: 0, c: 0 };

      outer: for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (puzzle[r][c] === 0) {
            selected = { r, c };
            break outer;
          }
        }
      }

      if (timerId) clearInterval(timerId);
      timerId = setInterval(() => {
        if (!won && activeSection === 4) {
          seconds++;
          const tEl = root.querySelector("#sud-timer");
          if (tEl) tEl.textContent = formatTime(seconds);
        }
      }, 1000);
      render();
    }

    function placeNumber(num) {
      if (won) return;
      const { r, c } = selected;
      if (puzzle[r][c] !== 0) return;
      validateFlash = false;
      statusMsg = "";

      if (num === 0) {
        board[r][c] = 0;
        notes[r][c].clear();
        window.BirthdayAudio.play("click");
        render();
        return;
      }

      if (notesMode) {
        if (notes[r][c].has(num)) notes[r][c].delete(num);
        else notes[r][c].add(num);
        window.BirthdayAudio.play("click");
        render();
        return;
      }

      board[r][c] = num;
      notes[r][c].clear();

      if (num !== solution[r][c]) {
        mistakes++;
        statusMsg = "Oops — try a different number!";
        window.BirthdayAudio.play("softError");
      } else {
        statusMsg = "Nice! That fits right in ✦";
        window.BirthdayAudio.play("click");
        for (let i = 0; i < 9; i++) {
          notes[r][i].delete(num);
          notes[i][c].delete(num);
        }
        const br = Math.floor(r / 3) * 3;
        const bc = Math.floor(c / 3) * 3;
        for (let dr = 0; dr < 3; dr++) {
          for (let dc = 0; dc < 3; dc++) {
            notes[br + dr][bc + dc].delete(num);
          }
        }
        checkWin();
      }
      render();
    }

    function validateBoard() {
      if (won) return;
      validateFlash = true;
      let wrongCount = 0;
      let emptyCount = 0;
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (board[r][c] === 0) emptyCount++;
          else if (board[r][c] !== solution[r][c]) wrongCount++;
        }
      }
      if (wrongCount > 0) {
        statusMsg = `${wrongCount} cell${wrongCount === 1 ? "" : "s"} need another look.`;
        window.BirthdayAudio.play("softError");
      } else if (emptyCount > 0) {
        statusMsg = `Everything placed so far is correct! (${emptyCount} left)`;
        window.BirthdayAudio.play("sparkle");
      } else {
        checkWin();
      }
      render();
    }

    function giveHint() {
      if (won) return;
      const empties = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (board[r][c] !== solution[r][c]) empties.push({ r, c });
        }
      }
      if (!empties.length) return;
      const pick =
        empties.find((e) => e.r === selected.r && e.c === selected.c) ||
        empties[Math.floor(Math.random() * empties.length)];
      selected = { r: pick.r, c: pick.c };
      board[pick.r][pick.c] = solution[pick.r][pick.c];
      notes[pick.r][pick.c].clear();
      statusMsg = `Hint placed at row ${pick.r + 1}, column ${pick.c + 1} ✦`;
      window.BirthdayAudio.play("sparkle");
      checkWin();
      render();
    }

    function checkWin() {
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (board[r][c] !== solution[r][c]) return;
        }
      }
      won = true;
      progress.sudokuDone = true;
      progress.sudokuStatus = progress.sudokuSkipped ? "skipped" : "completed";
      saveProgress();
      clearInterval(timerId);
      window.BirthdayAudio.play("victory");
      if (window.launchConfetti) {
        window.launchConfetti(110, true);
        setTimeout(() => window.launchConfetti(70, false), 420);
      }
    }

    function render() {
      const selVal = board[selected.r][selected.c];
      const showUnlock = won || isSudokuPassed();

      root.innerHTML = `
        <div class="solo-game-toolbar">
          <div class="solo-diff-group">
            <button class="game-btn-mini ${difficulty === "easy" ? "active" : ""}" data-diff="easy">Easy</button>
            <button class="game-btn-mini ${difficulty === "medium" ? "active" : ""}" data-diff="medium">Medium</button>
            <button class="game-btn-mini ${difficulty === "hard" ? "active" : ""}" data-diff="hard">Hard</button>
          </div>
          <div class="game-stats">
            <span class="game-stat-pill">⏱ <span id="sud-timer">${formatTime(seconds)}</span></span>
            <span class="game-stat-pill">✗ ${mistakes}</span>
            <span class="game-stat-pill ${isSudokuPassed() ? "pill-done" : ""}">${isSudokuPassed() ? (progress.sudokuStatus === "skipped" || progress.sudokuSkipped ? "✓ Skipped" : "★ Cleared") : "Game 1/2"}</span>
          </div>
        </div>

        ${
          won
            ? `<div class="game-victory-banner solo-win">
                 <div class="win-sparkles">✦ ♡ ✦</div>
                 <h4>You did it! Look at you, smart girl! ♡</h4>
                 <p>Solved ${difficulty.toUpperCase()} Sudoku in ${formatTime(seconds)} with ${mistakes} mistake${mistakes === 1 ? "" : "s"}.</p>
               </div>`
            : statusMsg
            ? `<p class="solo-status-line">${statusMsg}</p>`
            : ""
        }

        <div class="solo-sudoku-layout">
          <div class="sudoku-board solo-sudoku-board" role="grid" aria-label="9 by 9 Sudoku board"></div>

          <div class="sudoku-controls solo-sudoku-controls">
            <div class="sudoku-numpad">
              ${[1, 2, 3, 4, 5, 6, 7, 8, 9]
                .map((n) => `<button class="numpad-btn" data-num="${n}">${n}</button>`)
                .join("")}
            </div>
            <div class="sudoku-actions-row">
              <button class="game-btn-mini ${notesMode ? "active" : ""}" id="sud-notes-btn">✎ Notes</button>
              <button class="game-btn-mini" id="sud-erase-btn">⌫ Erase</button>
              <button class="game-btn-mini" id="sud-hint-btn">✦ Hint</button>
              <button class="game-btn-mini" id="sud-check-btn">✓ Check</button>
              <button class="game-btn-mini" id="sud-reset-btn">↺ Reset</button>
              <button class="game-btn-mini" id="sud-new-btn">↻ New</button>
            </div>
            ${
              !showUnlock
                ? `<button class="skip-sudoku-btn" id="sud-skip-btn" type="button">SKIP SUDOKU →</button>`
                : ""
            }
          </div>
        </div>

        ${
          showUnlock
            ? `<div class="chapter-next-row">
                 <button class="next-chapter-btn bounce-cta" id="sud-unlock-btn" type="button">
                   UNLOCK THE NEXT GAME →
                 </button>
               </div>`
            : ""
        }
      `;

      const boardEl = root.querySelector(".sudoku-board");
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const val = board[r][c];
          const isGiven = puzzle[r][c] !== 0;
          const isSel = r === selected.r && c === selected.c;
          const isPeer =
            r === selected.r ||
            c === selected.c ||
            (Math.floor(r / 3) === Math.floor(selected.r / 3) &&
              Math.floor(c / 3) === Math.floor(selected.c / 3));
          const isSame = selVal !== 0 && val === selVal && !isSel;
          const isErr = val !== 0 && !isGiven && val !== solution[r][c];
          const isOk = val !== 0 && !isGiven && val === solution[r][c];

          const cell = document.createElement("button");
          cell.type = "button";
          cell.className = "sudoku-cell";
          if (c === 2 || c === 5) cell.classList.add("box-right");
          if (r === 2 || r === 5) cell.classList.add("box-bottom");
          if (isGiven) cell.classList.add("given");
          if (isPeer) cell.classList.add("peer");
          if (isSame) cell.classList.add("same-num");
          if (isSel) cell.classList.add("selected");
          if (isErr) cell.classList.add("error");
          if (isOk && validateFlash) cell.classList.add("correct");

          if (val !== 0) {
            cell.textContent = String(val);
          } else if (notes[r][c].size > 0) {
            const nGrid = document.createElement("div");
            nGrid.className = "sudoku-notes";
            for (let k = 1; k <= 9; k++) {
              const s = document.createElement("span");
              s.textContent = notes[r][c].has(k) ? String(k) : "";
              nGrid.appendChild(s);
            }
            cell.appendChild(nGrid);
          }

          cell.addEventListener("click", () => {
            selected = { r, c };
            render();
          });
          boardEl.appendChild(cell);
        }
      }

      root.querySelectorAll("[data-diff]").forEach((btn) => {
        btn.addEventListener("click", () => {
          window.BirthdayAudio.play("click");
          startNew(btn.dataset.diff);
        });
      });
      root.querySelectorAll("[data-num]").forEach((btn) => {
        btn.addEventListener("click", () => placeNumber(Number(btn.dataset.num)));
      });
      root.querySelector("#sud-notes-btn").addEventListener("click", () => {
        notesMode = !notesMode;
        window.BirthdayAudio.play("click");
        render();
      });
      root.querySelector("#sud-erase-btn").addEventListener("click", () => placeNumber(0));
      root.querySelector("#sud-hint-btn").addEventListener("click", giveHint);
      root.querySelector("#sud-check-btn").addEventListener("click", validateBoard);
      root.querySelector("#sud-reset-btn").addEventListener("click", () => {
        window.BirthdayAudio.play("click");
        board = puzzle.map((row) => row.slice());
        notes = Array.from({ length: 9 }, () =>
          Array.from({ length: 9 }, () => new Set())
        );
        mistakes = 0;
        won = false;
        validateFlash = false;
        statusMsg = "Board reset — fresh start!";
        render();
      });
      root.querySelector("#sud-new-btn").addEventListener("click", () => {
        window.BirthdayAudio.play("click");
        startNew(difficulty);
      });

      const unlockBtn = root.querySelector("#sud-unlock-btn");
      if (unlockBtn) {
        unlockBtn.addEventListener("click", () => {
          window.BirthdayAudio.play("sparkle");
          if (typeof onUnlockNext === "function") onUnlockNext();
        });
      }

      const skipBtn = root.querySelector("#sud-skip-btn");
      if (skipBtn) {
        skipBtn.addEventListener("click", () => {
          window.BirthdayAudio.play("click");
          if (typeof onSkip === "function") {
            onSkip();
          } else {
            skipSudoku();
            if (typeof onUnlockNext === "function") onUnlockNext();
          }
        });
      }
    }

    function onKey(e) {
      if (activeSection !== 4) return;
      if (e.key >= "1" && e.key <= "9") placeNumber(Number(e.key));
      else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") placeNumber(0);
      else if (e.key === "ArrowUp") { selected.r = (selected.r + 8) % 9; render(); }
      else if (e.key === "ArrowDown") { selected.r = (selected.r + 1) % 9; render(); }
      else if (e.key === "ArrowLeft") { selected.c = (selected.c + 8) % 9; render(); }
      else if (e.key === "ArrowRight") { selected.c = (selected.c + 1) % 9; render(); }
      else if (e.key.toLowerCase() === "n") { notesMode = !notesMode; render(); }
    }

    document.addEventListener("keydown", onKey);
    sudokuCleanup = () => {
      clearInterval(timerId);
      document.removeEventListener("keydown", onKey);
    };

    startNew("easy");
  }

  /* ==========================================================
   * GAME 2 — 9-PIECE MANUAL DRAG-AND-DROP JIGSAW PUZZLE
   * Uses assets/puzzle-photo.jpg (also checks .jpeg/.png/.webp)
   * Pure Canvas pieces (no toDataURL!) so it works on file:// too
   * ========================================================== */
  function createFallbackPuzzleImage() {
    const c = document.createElement("canvas");
    c.width = 420;
    c.height = 420;
    const ctx = c.getContext("2d");

    const g = ctx.createLinearGradient(0, 0, 420, 420);
    g.addColorStop(0, "#D7EAF5");
    g.addColorStop(0.5, "#B8D8EA");
    g.addColorStop(1, "#789BB5");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 420, 420);

    ctx.fillStyle = "rgba(255, 249, 239, 0.92)";
    ctx.beginPath();
    ctx.arc(210, 210, 148, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#344F68";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = "#344F68";
    ctx.font = "700 98px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("20", 210, 182);

    ctx.fillStyle = "#789BB5";
    ctx.font = "italic 700 28px Georgia, serif";
    ctx.fillText("Devina • Ch. 20", 210, 254);

    ctx.fillStyle = "#5D8CB8";
    ctx.font = "700 13px monospace";
    ctx.fillText("Add assets/puzzle-photo.jpg", 210, 288);

    ctx.fillStyle = "#FFF9EF";
    ctx.font = "30px sans-serif";
    ctx.fillText("✦", 62, 72);
    ctx.fillText("♡", 348, 76);
    ctx.fillText("✧", 70, 342);
    ctx.fillText("★", 340, 336);

    return c;
  }

  function buildExtensionCandidates(srcPath) {
    const clean = String(srcPath || "").trim();
    const match = clean.match(/^(.*)\.(jpg|jpeg|png|webp|jfif)$/i);
    if (!match) return [clean];
    const base = match[1];
    const origExt = "." + match[2].toLowerCase();
    const order = [origExt, ".jpeg", ".jpg", ".png", ".webp", ".jfif"];
    return [...new Set(order.map((ext) => base + ext))];
  }

  function loadPuzzleDrawable(primarySrc) {
    const candidates = buildExtensionCandidates(primarySrc);
    return new Promise((resolve) => {
      let idx = 0;
      const tryNext = () => {
        if (idx >= candidates.length) {
          resolve({ drawable: createFallbackPuzzleImage(), src: null, isFallback: true });
          return;
        }
        const url = candidates[idx++];
        const img = new Image();
        img.onload = () => resolve({ drawable: img, src: url, isFallback: false });
        img.onerror = tryNext;
        img.src = url;
      };
      tryNext();
    });
  }

  function traceJigsawPath(ctx, ox, oy, cellW, cellH, tabSize, edges) {
    // edges: { top, right, bottom, left } where 1 = outward tab, -1 = inward blank, 0 = flat
    const drawEdge = (x0, y0, x1, y1, dir) => {
      if (dir === 0) {
        ctx.lineTo(x1, y1);
        return;
      }
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy);
      const ux = dx / len;
      const uy = dy / len;
      // Right-hand normal pointing outward when tracing clockwise
      const nx = uy * dir;
      const ny = -ux * dir;
      const t = tabSize;

      const p1x = x0 + dx * 0.36;
      const p1y = y0 + dy * 0.36;
      const p2x = x0 + dx * 0.64;
      const p2y = y0 + dy * 0.64;
      const midx = x0 + dx * 0.5;
      const midy = y0 + dy * 0.5;

      ctx.lineTo(p1x, p1y);
      ctx.bezierCurveTo(
        p1x + nx * t * 0.08 - ux * t * 0.12,
        p1y + ny * t * 0.08 - uy * t * 0.12,
        midx - ux * t * 0.92 + nx * t * 1.02,
        midy - uy * t * 0.92 + ny * t * 1.02,
        midx + nx * t,
        midy + ny * t
      );
      ctx.bezierCurveTo(
        midx + ux * t * 0.92 + nx * t * 1.02,
        midy + uy * t * 0.92 + ny * t * 1.02,
        p2x + nx * t * 0.08 + ux * t * 0.12,
        p2y + ny * t * 0.08 + uy * t * 0.12,
        p2x,
        p2y
      );
      ctx.lineTo(x1, y1);
    };

    ctx.beginPath();
    ctx.moveTo(ox, oy);
    drawEdge(ox, oy, ox + cellW, oy, edges.top);
    drawEdge(ox + cellW, oy, ox + cellW, oy + cellH, edges.right);
    drawEdge(ox + cellW, oy + cellH, ox, oy + cellH, edges.bottom);
    drawEdge(ox, oy + cellH, ox, oy, edges.left);
    ctx.closePath();
  }

  function initPuzzle(onUnlockGacha) {
    const root = document.getElementById("puzzle-root");
    if (!root) return;
    if (puzzleCleanup) puzzleCleanup();

    const COLS = 3;
    const ROWS = 3;
    const TOTAL = COLS * ROWS;

    let moves = 0;
    let placedCount = 0;
    let seconds = 0;
    let won = false;
    let timerId = null;
    let loadedAsset = null;
    let piecesState = [];
    let resizeHandler = null;

    const primarySrc =
      (window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.assets.puzzlePhoto) ||
      "assets/puzzle-photo.jpg";

    // Matching complementary tabs between adjacent pieces
    function generateEdges() {
      const hTabs = Array.from({ length: ROWS - 1 }, () =>
        Array.from({ length: COLS }, () => (Math.random() < 0.5 ? 1 : -1))
      );
      const vTabs = Array.from({ length: ROWS }, () =>
        Array.from({ length: COLS - 1 }, () => (Math.random() < 0.5 ? 1 : -1))
      );
      const map = [];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          map.push({
            top: r === 0 ? 0 : -hTabs[r - 1][c],
            bottom: r === ROWS - 1 ? 0 : hTabs[r][c],
            left: c === 0 ? 0 : -vTabs[r][c - 1],
            right: c === COLS - 1 ? 0 : vTabs[r][c],
          });
        }
      }
      return map;
    }

    function drawDrawableCover(ctx, drawable, destW, destH) {
      const sw = drawable.naturalWidth || drawable.width;
      const sh = drawable.naturalHeight || drawable.height;
      const srcAspect = sw / sh;
      const dstAspect = destW / destH;
      let sx = 0, sy = 0, cw = sw, ch = sh;
      if (srcAspect > dstAspect) {
        cw = sh * dstAspect;
        sx = (sw - cw) / 2;
      } else {
        ch = sw / dstAspect;
        sy = (sh - ch) / 2;
      }
      ctx.drawImage(drawable, sx, sy, cw, ch, 0, 0, destW, destH);
    }

    function startTimer() {
      if (timerId) clearInterval(timerId);
      timerId = setInterval(() => {
        if (!won && activeSection === 5) {
          seconds++;
          const el = root.querySelector("#puz-timer");
          if (el) el.textContent = formatTime(seconds);
        }
      }, 1000);
    }

    function renderCompleted() {
      const showUnlock = won || isPhotoPuzzleCompleted();
      root.innerHTML = `
        <div class="solo-game-toolbar">
          <div class="game-stats">
            <span class="game-stat-pill">Moves: ${moves}</span>
            <span class="game-stat-pill">Placed: ${TOTAL}/${TOTAL}</span>
            <span class="game-stat-pill">⏱ <span id="puz-timer">${formatTime(seconds)}</span></span>
            <span class="game-stat-pill pill-done">★ Cleared</span>
          </div>
          <button class="game-btn-mini" id="puz-restart-btn" type="button">↺ Play Again</button>
        </div>

        <div class="puzzle-solved-showcase">
          <figure class="polaroid puzzle-final-frame">
            <span class="washi-tape top" aria-hidden="true"></span>
            <div class="puzzle-final-photo" id="puzzle-final-photo-box"></div>
            <figcaption class="polaroid-caption">a perfect picture ♡</figcaption>
          </figure>
          <div class="puzzle-solved-copy">
            <div class="win-sparkles">✦ ★ ✦</div>
            <h4>A perfect picture! You put all the pieces together. ♡</h4>
            <p>${won ? `Completed in ${moves} move${moves === 1 ? "" : "s"} (${formatTime(seconds)}).` : "All 9 pieces already assembled — your birthday reward is unlocked!"}</p>
          </div>
        </div>

        ${
          showUnlock
            ? `<div class="chapter-next-row">
                 <button class="next-chapter-btn bounce-cta" id="puz-claim-btn" type="button">
                   CLAIM YOUR BIRTHDAY REWARD →
                 </button>
               </div>`
            : ""
        }
      `;

      const photoBox = root.querySelector("#puzzle-final-photo-box");
      if (loadedAsset && loadedAsset.isFallback) {
        const clone = document.createElement("canvas");
        clone.width = 420;
        clone.height = 420;
        clone.style.width = "100%";
        clone.style.height = "100%";
        clone.getContext("2d").drawImage(loadedAsset.drawable, 0, 0, 420, 420);
        photoBox.appendChild(clone);
      } else if (loadedAsset && loadedAsset.src) {
        const img = document.createElement("img");
        img.src = loadedAsset.src;
        img.alt = "Completed birthday puzzle photo";
        photoBox.appendChild(img);
      }

      root.querySelector("#puz-restart-btn").addEventListener("click", () => {
        window.BirthdayAudio.play("click");
        buildPuzzleGame();
      });
      const claimBtn = root.querySelector("#puz-claim-btn");
      if (claimBtn) {
        claimBtn.addEventListener("click", () => {
          window.BirthdayAudio.play("sparkle");
          markPhotoPuzzleCompleted();
          if (typeof onUnlockGacha === "function") onUnlockGacha();
        });
      }
    }

    function updateHudStats() {
      const mEl = root.querySelector("#puz-moves");
      const pEl = root.querySelector("#puz-placed");
      if (mEl) mEl.textContent = String(moves);
      if (pEl) pEl.textContent = `${placedCount}/${TOTAL}`;
    }

    function buildPuzzleGame() {
      moves = 0;
      placedCount = 0;
      seconds = 0;
      won = false;
      const edgesMap = generateEdges();
      startTimer();

      const showPrevUnlock = isPhotoPuzzleCompleted();

      root.innerHTML = `
        <div class="solo-game-toolbar">
          <div class="game-stats">
            <span class="game-stat-pill">Moves: <span id="puz-moves">0</span></span>
            <span class="game-stat-pill">Placed: <span id="puz-placed">0/${TOTAL}</span></span>
            <span class="game-stat-pill">⏱ <span id="puz-timer">00:00</span></span>
            <span class="game-stat-pill ${isPhotoPuzzleCompleted() ? "pill-done" : ""}">${isPhotoPuzzleCompleted() ? "★ Cleared" : "Game 2/2"}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="jigsaw-mini-tip">Drag each piece into its spot!</span>
            <button class="game-btn-mini" id="puz-restart-btn" type="button">↺ Shuffle</button>
          </div>
        </div>

        <div class="jigsaw-arena" id="jigsaw-arena">
          <!-- Center 3x3 Target Board -->
          <div class="jigsaw-board-frame" id="jigsaw-board-frame">
            <canvas class="jigsaw-ghost" id="jigsaw-ghost"></canvas>
            <div class="jigsaw-grid-lines" aria-hidden="true"></div>
          </div>

          <!-- Small Original Preview Card -->
          <div class="jigsaw-preview-card" aria-label="Original photo preview">
            <span class="jigsaw-preview-label">PREVIEW</span>
            <div class="jigsaw-preview-img" id="jigsaw-preview-img"></div>
          </div>

          <!-- Scattered draggable pieces layer -->
          <div class="jigsaw-pieces-layer" id="jigsaw-pieces-layer"></div>
        </div>

        ${
          showPrevUnlock
            ? `<div class="chapter-next-row">
                 <button class="next-chapter-btn bounce-cta" id="puz-claim-btn" type="button">
                   CLAIM YOUR BIRTHDAY REWARD →
                 </button>
               </div>`
            : ""
        }
      `;

      // Populate preview thumbnail
      const previewBox = root.querySelector("#jigsaw-preview-img");
      if (loadedAsset.isFallback) {
        const prevCanvas = document.createElement("canvas");
        prevCanvas.width = 140;
        prevCanvas.height = 140;
        prevCanvas.style.width = "100%";
        prevCanvas.style.height = "100%";
        prevCanvas.getContext("2d").drawImage(loadedAsset.drawable, 0, 0, 140, 140);
        previewBox.appendChild(prevCanvas);
      } else {
        const img = document.createElement("img");
        img.src = loadedAsset.src;
        img.alt = "Original photo preview";
        previewBox.appendChild(img);
      }

      root.querySelector("#puz-restart-btn").addEventListener("click", () => {
        window.BirthdayAudio.play("click");
        buildPuzzleGame();
      });
      const claimBtn = root.querySelector("#puz-claim-btn");
      if (claimBtn) {
        claimBtn.addEventListener("click", () => {
          window.BirthdayAudio.play("sparkle");
          if (typeof onUnlockGacha === "function") onUnlockGacha();
        });
      }

      // Compute layout once arena is mounted
      const arena = root.querySelector("#jigsaw-arena");
      const boardFrame = root.querySelector("#jigsaw-board-frame");
      const ghostCanvas = root.querySelector("#jigsaw-ghost");
      const layer = root.querySelector("#jigsaw-pieces-layer");

      const layoutAndRenderPieces = () => {
        const rect = arena.getBoundingClientRect();
        const arenaW = Math.max(300, rect.width);
        const arenaH = Math.max(200, rect.height);

        const boardSize = Math.floor(Math.min(arenaH - 18, arenaW * 0.44, 276));
        const boardLeft = Math.floor((arenaW - boardSize) / 2);
        const boardTop = Math.floor((arenaH - boardSize) / 2);

        boardFrame.style.width = `${boardSize}px`;
        boardFrame.style.height = `${boardSize}px`;
        boardFrame.style.left = `${boardLeft}px`;
        boardFrame.style.top = `${boardTop}px`;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ghostCanvas.width = boardSize * dpr;
        ghostCanvas.height = boardSize * dpr;
        const gCtx = ghostCanvas.getContext("2d");
        gCtx.scale(dpr, dpr);
        gCtx.globalAlpha = 0.2;
        drawDrawableCover(gCtx, loadedAsset.drawable, boardSize, boardSize);

        // Pre-render the complete source photo to an offscreen canvas at exact board size
        const master = document.createElement("canvas");
        master.width = boardSize * dpr;
        master.height = boardSize * dpr;
        const mCtx = master.getContext("2d");
        mCtx.scale(dpr, dpr);
        drawDrawableCover(mCtx, loadedAsset.drawable, boardSize, boardSize);

        const cellSize = boardSize / COLS;
        const tabSize = Math.round(cellSize * 0.22);
        const pad = tabSize + 4;
        const pieceBox = Math.ceil(cellSize + pad * 2);

        // Build scatter slots evenly distributed on left & right of board (never hidden!)
        const leftSpace = Math.max(0, boardLeft - 8);
        const rightStart = boardLeft + boardSize + 8;
        const rightSpace = Math.max(0, arenaW - rightStart - 8);

        const slots = [];
        const addColSlots = (xStart, width, count) => {
          const usableW = Math.max(10, width - pieceBox);
          for (let i = 0; i < count; i++) {
            const bandH = (arenaH - pieceBox) / Math.max(1, count);
            const jitterX = (Math.random() - 0.5) * Math.min(26, usableW * 0.6);
            const jitterY = (Math.random() - 0.5) * 14;
            let sx = xStart + usableW * 0.5 + jitterX;
            let sy = i * bandH + (bandH - pieceBox) * 0.5 + jitterY;
            // Clamp nicely inside arena bounds
            sx = Math.max(2, Math.min(arenaW - pieceBox - 2, sx));
            sy = Math.max(2, Math.min(arenaH - pieceBox - 2, sy));
            slots.push({ x: sx, y: sy });
          }
        };

        // 5 pieces scattered on left side, 4 on right (shifted below preview card)
        addColSlots(6, leftSpace, 3);
        addColSlots(6 + Math.min(48, leftSpace * 0.36), Math.max(pieceBox, leftSpace * 0.62), 2);
        addColSlots(rightStart, rightSpace, 2);
        addColSlots(rightStart + Math.min(48, rightSpace * 0.36), Math.max(pieceBox, rightSpace * 0.62), 2);

        const shuffledSlots = shuffle(slots);

        layer.innerHTML = "";
        piecesState = [];

        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const idx = r * COLS + c;
            const edges = edgesMap[idx];
            const targetX = boardLeft + c * cellSize - pad;
            const targetY = boardTop + r * cellSize - pad;
            const startPos = shuffledSlots[idx] || { x: 8, y: 8 };

            const pieceEl = document.createElement("canvas");
            pieceEl.className = "jigsaw-piece";
            pieceEl.width = pieceBox * dpr;
            pieceEl.height = pieceBox * dpr;
            pieceEl.style.width = `${pieceBox}px`;
            pieceEl.style.height = `${pieceBox}px`;
            pieceEl.style.left = `${startPos.x}px`;
            pieceEl.style.top = `${startPos.y}px`;
            pieceEl.style.zIndex = String(10 + idx);
            pieceEl.dataset.row = String(r);
            pieceEl.dataset.col = String(c);
            pieceEl.setAttribute("aria-label", `Jigsaw piece ${idx + 1}`);

            const pCtx = pieceEl.getContext("2d");
            pCtx.scale(dpr, dpr);

            // Clip to interlocking jigsaw shape & draw image portion
            pCtx.save();
            traceJigsawPath(pCtx, pad, pad, cellSize, cellSize, tabSize, edges);
            pCtx.clip();
            pCtx.drawImage(
              master,
              0, 0, master.width, master.height,
              pad - c * cellSize, pad - r * cellSize, boardSize, boardSize
            );
            pCtx.restore();

            // Crisp soft navy border & subtle highlight bevel
            pCtx.save();
            traceJigsawPath(pCtx, pad, pad, cellSize, cellSize, tabSize, edges);
            pCtx.strokeStyle = "rgba(52, 79, 104, 0.72)";
            pCtx.lineWidth = 1.8;
            pCtx.stroke();
            pCtx.strokeStyle = "rgba(255, 255, 255, 0.65)";
            pCtx.lineWidth = 0.8;
            pCtx.stroke();
            pCtx.restore();

            const state = {
              idx,
              el: pieceEl,
              x: startPos.x,
              y: startPos.y,
              targetX,
              targetY,
              locked: false,
            };
            piecesState.push(state);
            attachDragHandlers(state, arena, pieceBox, cellSize);
            layer.appendChild(pieceEl);
          }
        }
      };

      const attachDragHandlers = (state, arena, pieceBox, cellSize) => {
        let dragging = false;
        let pointerId = null;
        let offsetX = 0;
        let offsetY = 0;
        let prevX = state.x;
        let prevY = state.y;

        const snapTolerance = Math.max(28, cellSize * 0.42);

        state.el.addEventListener("pointerdown", (e) => {
          if (state.locked || won) return;
          e.preventDefault();
          dragging = true;
          pointerId = e.pointerId;
          prevX = state.x;
          prevY = state.y;

          const arenaRect = arena.getBoundingClientRect();
          offsetX = e.clientX - arenaRect.left - state.x;
          offsetY = e.clientY - arenaRect.top - state.y;

          state.el.classList.add("dragging");
          state.el.classList.remove("returning", "wrong-shake");
          state.el.style.zIndex = "80";
          try { state.el.setPointerCapture(pointerId); } catch (_) {}
          window.BirthdayAudio.play("click");
        });

        state.el.addEventListener("pointermove", (e) => {
          if (!dragging || e.pointerId !== pointerId) return;
          e.preventDefault();
          const arenaRect = arena.getBoundingClientRect();
          let nx = e.clientX - arenaRect.left - offsetX;
          let ny = e.clientY - arenaRect.top - offsetY;
          nx = Math.max(-pieceBox * 0.25, Math.min(arenaRect.width - pieceBox * 0.75, nx));
          ny = Math.max(-pieceBox * 0.25, Math.min(arenaRect.height - pieceBox * 0.75, ny));
          state.x = nx;
          state.y = ny;
          state.el.style.left = `${nx}px`;
          state.el.style.top = `${ny}px`;
        });

        const endDrag = (e) => {
          if (!dragging || (pointerId !== null && e.pointerId !== pointerId)) return;
          dragging = false;
          try { state.el.releasePointerCapture(pointerId); } catch (_) {}
          pointerId = null;
          state.el.classList.remove("dragging");

          moves++;
          const dist = Math.hypot(state.x - state.targetX, state.y - state.targetY);

          if (dist <= snapTolerance) {
            // Correct slot! Snap into place and lock it
            state.x = state.targetX;
            state.y = state.targetY;
            state.locked = true;
            state.el.classList.add("locked", "returning");
            state.el.style.left = `${state.targetX}px`;
            state.el.style.top = `${state.targetY}px`;
            state.el.style.zIndex = "5";
            // Always derive exact count from locked pieces so counter can never drift
            placedCount = piecesState.filter((p) => p.locked).length;
            window.BirthdayAudio.play("match");
            updateHudStats();

            if (placedCount === TOTAL || piecesState.every((p) => p.locked)) {
              won = true;
              markPhotoPuzzleCompleted();
              clearInterval(timerId);
              window.BirthdayAudio.play("victory");
              if (window.launchConfetti) {
                window.launchConfetti(130, true);
                setTimeout(() => window.launchConfetti(85, false), 460);
              }
              setTimeout(() => renderCompleted(), 520);
            }
          } else {
            // Incorrect drop! Smoothly return piece to its previous position
            state.x = prevX;
            state.y = prevY;
            state.el.classList.add("returning", "wrong-shake");
            state.el.style.left = `${prevX}px`;
            state.el.style.top = `${prevY}px`;
            state.el.style.zIndex = String(10 + state.idx);
            window.BirthdayAudio.play("softError");
            updateHudStats();
            setTimeout(() => state.el.classList.remove("wrong-shake"), 360);
          }
        };

        state.el.addEventListener("pointerup", endDrag);
        state.el.addEventListener("pointercancel", endDrag);
      };

      if (arena.getBoundingClientRect().width > 100 && arena.getBoundingClientRect().height > 100) {
        layoutAndRenderPieces();
      } else {
        requestAnimationFrame(layoutAndRenderPieces);
      }
      if (resizeHandler) window.removeEventListener("resize", resizeHandler);
      resizeHandler = () => {
        if (activeSection === 5 && !won && placedCount === 0) {
          layoutAndRenderPieces();
        }
      };
      window.addEventListener("resize", resizeHandler);
    }

    puzzleCleanup = () => {
      clearInterval(timerId);
      if (resizeHandler) {
        window.removeEventListener("resize", resizeHandler);
        resizeHandler = null;
      }
    };

    loadPuzzleDrawable(primarySrc).then((asset) => {
      loadedAsset = asset;
      if (isPhotoPuzzleCompleted()) {
        renderCompleted();
      } else {
        buildPuzzleGame();
      }
    });
  }

  function skipSudoku() {
    progress.sudokuDone = true;
    progress.sudokuSkipped = true;
    progress.sudokuStatus = "skipped";
    if (sudokuCleanup) {
      sudokuCleanup();
      sudokuCleanup = null;
    }
    saveProgress();
  }

  return {
    setActiveSection: (idx) => { activeSection = idx; },
    onProgress: (fn) => { onProgressChange = fn; },
    isSudokuDone: isSudokuPassed,
    isSudokuSkipped: () => Boolean(progress.sudokuSkipped || progress.sudokuStatus === "skipped"),
    getSudokuStatus: () => progress.sudokuStatus,
    isPuzzleDone: isPhotoPuzzleCompleted,
    isPhotoPuzzleCompleted,
    markPhotoPuzzleCompleted,
    areAllGamesDone: () => Boolean(isSudokuPassed() && isPhotoPuzzleCompleted()),
    skipSudoku,
    initSudoku,
    initPuzzle,
    pause: () => { activeSection = null; },
  };
})();
