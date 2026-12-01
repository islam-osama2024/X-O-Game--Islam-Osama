    const cells = document.querySelectorAll(".cell");
    const result = document.querySelector(".result");
    const winnerText = document.getElementById("winner-text");
    const xScoreEl = document.getElementById("x-score");
    const oScoreEl = document.getElementById("o-score");

    const winCombos = [
    [0,1,2], [3,4,5], [6,7,8], // Rows
    [0,3,6], [1,4,7], [2,5,8], // Columns
    [0,4,8], [2,4,6]           // Diagonals
    ];

    let turn = "X";
    let board = ["", "", "", "", "", "", "", "", ""];
    // يمنع اللعب بعد نهاية الجولة، كان بيسجل الفوز مرتين لو اتضغط على خانة فاضية قبل الريسِت
    let gameOver = false;
    let resetTimer = null;

    let xScore = parseInt(localStorage.getItem("xScore")) || 0;
    let oScore = parseInt(localStorage.getItem("oScore")) || 0;

    xScoreEl.textContent = xScore;
    oScoreEl.textContent = oScore;

    cells.forEach((cell, index) => {
    cell.addEventListener("click", () => handleMove(cell, index));
    // نفس اللعبة بالكيبورد: Enter أو مسافة على خانة متحددة
    cell.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleMove(cell, index);
        }
    });
    });

    function handleMove(cell, index) {
    if (gameOver) return;
    if (board[index] !== "") return;

    board[index] = turn;
    cell.textContent = turn;
    cell.classList.add("filled", turn === "X" ? "x-mark" : "o-mark");
    addMarkSvg(cell, turn);
    playSound("place");

    const combo = findWinningCombo();
    if (combo) {
        gameOver = true;
        highlightCombo(combo);
        updateScore(turn);
        showWinner(turn);
        resetTimer = setTimeout(resetGame, 3000);
        return;
    }

    if (board.every(cell => cell !== "")) {
        gameOver = true;
        showWinner("draw");
        playSound("draw");
        resetTimer = setTimeout(resetGame, 3000);
        return;
    }

    turn = turn === "X" ? "O" : "X";
    showTurn();
    }

    // بترجع الخانات الثلاثة الفايزة بدل true/false، عشان نلوّنهم
    function findWinningCombo() {
    return winCombos.find(combo => {
        const [a,b,c] = combo;
        return board[a] && board[a] === board[b] && board[b] === board[c];
    }) || null;
    }

    function highlightCombo(combo) {
    combo.forEach(i => cells[i].classList.add("winner-cell"));
    drawWinLine(combo);
    }

    function updateScore(winner) {
    if (winner === "X") {
        xScore++;
        localStorage.setItem("xScore", xScore);
        xScoreEl.textContent = xScore;
    } else {
        oScore++;
        localStorage.setItem("oScore", oScore);
        oScoreEl.textContent = oScore;
    }
    }

    function showWinner(winner) {
    result.classList.add("show");
    messageEl.textContent = "";
    if (winner === "draw") {
        winnerText.textContent = "It's a Draw!";
    } else {
        winnerText.textContent = `${winner} Wins! 🎉`;
        playSound("win");
        celebrate();
    }
    }

    function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    turn = "X";
    gameOver = false;
    result.classList.remove("show");
    clearTimeout(resetTimer);
    resetTimer = null;
    clearWinLine();
    showTurn();
    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove("filled", "x-mark", "o-mark", "winner-cell");
    });
    }

    function resetScore() {
    xScore = 0;
    oScore = 0;
    localStorage.removeItem("xScore");
    localStorage.removeItem("oScore");
    xScoreEl.textContent = "0";
    oScoreEl.textContent = "0";
    }

    // 🎉 celebration: بنستخدم مكتبة canvas-confetti اللي كانت محمّلة ومش مستخدمة
    function celebrate() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof confetti === "function") {
        confetti({ particleCount: 140, spread: 80, origin: { y: 0.65 } });
    }
    }


    /* ---------- الشكل والحركة والصوت (مفيش أي تغيير في قواعد اللعبة) ---------- */
    const messageEl = document.getElementById("message");
    const winLine = document.getElementById("win-line");
    const againBtn = document.getElementById("again");
    const soundBtn = document.getElementById("sound-btn");
    const scoreCards = { X: document.getElementById("score-x-card"), O: document.getElementById("score-o-card") };

    // علامة X و O بترسم نفسها (stroke animation). النص الأصلي فاضل في الخانة للقارئات والاختبارات.
    function addMarkSvg(cell, mark) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("class", "mark-svg");
    svg.setAttribute("aria-hidden", "true");
    const add = (tag, attrs) => {
        const el = document.createElementNS(ns, tag);
        for (const k in attrs) el.setAttribute(k, attrs[k]);
        el.setAttribute("pathLength", "1");
        svg.appendChild(el);
    };
    if (mark === "X") {
        add("line", { x1: 24, y1: 24, x2: 76, y2: 76, class: "stroke s1" });
        add("line", { x1: 76, y1: 24, x2: 24, y2: 76, class: "stroke s2" });
    } else {
        add("circle", { cx: 50, cy: 50, r: 27, class: "stroke s1" });
    }
    cell.appendChild(svg);
    }

    function showTurn() {
    if (gameOver) return;
    messageEl.textContent = turn + "'s turn";
    messageEl.dataset.turn = turn;
    scoreCards.X.classList.toggle("active", turn === "X");
    scoreCards.O.classList.toggle("active", turn === "O");
    }

    // خط الفوز: بيتحسب من مراكز الخانات الفعلية فيمشي صح على أي عرض شاشة
    function drawWinLine(combo) {
    const board = document.getElementById("board");
    const b = board.getBoundingClientRect();
    const a = cells[combo[0]].getBoundingClientRect();
    const c = cells[combo[2]].getBoundingClientRect();
    const px = (r, axis) => axis === "x"
        ? ((r.left + r.width / 2 - b.left) / b.width) * 100
        : ((r.top + r.height / 2 - b.top) / b.height) * 100;
    const line = winLine.querySelector("line");
    line.setAttribute("x1", px(a, "x")); line.setAttribute("y1", px(a, "y"));
    line.setAttribute("x2", px(c, "x")); line.setAttribute("y2", px(c, "y"));
    winLine.dataset.mark = turn;
    winLine.classList.remove("draw");
    void winLine.getBoundingClientRect();
    winLine.classList.add("draw");
    const winnerCard = scoreCards[turn];
    winnerCard.classList.add("pulse");
    setTimeout(() => winnerCard.classList.remove("pulse"), 900);
    messageEl.textContent = "";
    }

    function clearWinLine() {
    winLine.classList.remove("draw");
    }

    // زرار العب تاني: بيبدأ جولة جديدة فورًا بدل ما تستنى الـ3 ثواني
    againBtn.addEventListener("click", () => { if (gameOver) resetGame(); });

    // صوت اختياري، مقفول افتراضيًا (مفيش صوت إلا لو اللاعب شغّله بنفسه)
    let soundOn = false;
    let audioCtx = null;
    soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.textContent = "Sound: " + (soundOn ? "on" : "off");
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    if (soundOn) playSound("place");
    });

    function playSound(kind) {
    if (!soundOn) return;
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const notes = kind === "win" ? [523, 659, 784, 1047] : kind === "draw" ? [330, 262] : [turn === "X" ? 440 : 330];
        notes.forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        const t = audioCtx.currentTime + i * 0.11;
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t); o.stop(t + 0.2);
        });
    } catch (e) { /* الصوت مش ضروري */ }
    }

    showTurn();
