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

    /* ---------- اللغة والوضع: عربي/إنجليزي + لاعبين/كمبيوتر ---------- */
    const STRINGS = {
    en: {
        byline: "by Islam Osama",
        xScore: "X Score", oScore: "O Score",
        turn: (m) => `${m}'s turn`,
        thinking: "Computer is thinking…",
        xWins: "X Wins! 🎉", oWins: "O Wins! 🎉", draw: "It's a Draw!",
        playAgain: "Play again",
        soundOn: "Sound: on", soundOff: "Sound: off",
        resetScore: "Reset Score",
        modePvp: "👥 2 Players", modeCpu: "🤖 vs Computer",
        langBtn: "عربي",
        cellLabel: (n) => `Cell ${n}`,
    },
    ar: {
        byline: "بواسطة إسلام أسامة",
        xScore: "نتيجة X", oScore: "نتيجة O",
        turn: (m) => `دور ${m}`,
        thinking: "الكمبيوتر بيفكّر…",
        xWins: "X فاز! 🎉", oWins: "O فاز! 🎉", draw: "تعادل!",
        playAgain: "العب تاني",
        soundOn: "الصوت: شغّال", soundOff: "الصوت: مقفول",
        resetScore: "تصفير النتيجة",
        modePvp: "👥 لاعبين", modeCpu: "🤖 ضد الكمبيوتر",
        langBtn: "English",
        cellLabel: (n) => `خانة ${n}`,
    }
    };

    let lang = localStorage.getItem("xoLang") === "ar" ? "ar" : "en";
    let mode = localStorage.getItem("xoMode") === "cpu" ? "cpu" : "pvp";
    const t = () => STRINGS[lang];

    let turn = "X";
    let board = ["", "", "", "", "", "", "", "", ""];
    // يمنع اللعب بعد نهاية الجولة، كان بيسجل الفوز مرتين لو اتضغط على خانة فاضية قبل الريسِت
    let gameOver = false;
    let resetTimer = null;
    let cpuTimer = null;
    // آخر نتيجة عشان نعيد عرضها باللغة الجديدة لو اتغيّرت اللغة وهي ظاهرة
    let lastResult = null;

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

    function handleMove(cell, index, byComputer = false) {
    if (gameOver) return;
    if (board[index] !== "") return;
    // في وضع الكمبيوتر اللاعب X بس، ودور O للكمبيوتر
    if (mode === "cpu" && turn === "O" && !byComputer) return;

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

    // دور الكمبيوتر: يلعب O بعد لحظة قصيرة عشان تحس إنه بيفكّر
    if (mode === "cpu" && turn === "O" && !gameOver) {
        messageEl.textContent = t().thinking;
        cpuTimer = setTimeout(computerMove, 550);
    }
    }

    // الكمبيوتر: يكسب لو يقدر، يمنعك تكسب، ياخد النص، ياخد ركن، غير كده عشوائي
    function computerMove() {
    if (gameOver || turn !== "O") return;
    const idx = bestMove();
    if (idx < 0) return;
    handleMove(cells[idx], idx, true);
    }

    function bestMove() {
    const empty = board.map((v, i) => v === "" ? i : -1).filter(i => i >= 0);
    if (!empty.length) return -1;
    const findLine = (mark) => {
        for (const [a, b, c] of winCombos) {
        const line = [a, b, c];
        if (line.filter(i => board[i] === mark).length === 2 && line.some(i => board[i] === "")) {
            return line.find(i => board[i] === "");
        }
        }
        return -1;
    };
    let m = findLine("O");
    if (m >= 0) return m;
    m = findLine("X");
    if (m >= 0) return m;
    if (board[4] === "") return 4;
    const corners = [0, 2, 6, 8].filter(i => board[i] === "");
    if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
    return empty[Math.floor(Math.random() * empty.length)];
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
    lastResult = winner;
    result.classList.add("show");
    messageEl.textContent = "";
    if (winner === "draw") {
        winnerText.textContent = t().draw;
    } else {
        winnerText.textContent = winner === "X" ? t().xWins : t().oWins;
        playSound("win");
        celebrate();
    }
    }

    function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    turn = "X";
    gameOver = false;
    lastResult = null;
    result.classList.remove("show");
    clearTimeout(resetTimer);
    resetTimer = null;
    clearTimeout(cpuTimer);
    cpuTimer = null;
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
    const modePvpBtn = document.getElementById("mode-pvp");
    const modeCpuBtn = document.getElementById("mode-cpu");
    const langBtn = document.getElementById("lang-btn");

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
    messageEl.textContent = t().turn(turn);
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
    soundBtn.textContent = soundOn ? t().soundOn : t().soundOff;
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

    /* ---------- تبديل الوضع واللغة ---------- */
    function applyMode() {
    modePvpBtn.classList.toggle("active", mode === "pvp");
    modeCpuBtn.classList.toggle("active", mode === "cpu");
    modePvpBtn.setAttribute("aria-pressed", String(mode === "pvp"));
    modeCpuBtn.setAttribute("aria-pressed", String(mode === "cpu"));
    }

    function setMode(next) {
    if (mode === next) return;
    mode = next;
    localStorage.setItem("xoMode", mode);
    applyMode();
    resetGame();
    }

    modePvpBtn.addEventListener("click", () => setMode("pvp"));
    modeCpuBtn.addEventListener("click", () => setMode("cpu"));

    function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.dataset.i18n;
        if (typeof STRINGS[lang][key] === "string") el.textContent = STRINGS[lang][key];
    });
    langBtn.textContent = t().langBtn;
    soundBtn.textContent = soundOn ? t().soundOn : t().soundOff;
    cells.forEach((cell, i) => cell.setAttribute("aria-label", t().cellLabel(i + 1)));
    if (lastResult) {
        winnerText.textContent = lastResult === "draw" ? t().draw
        : lastResult === "X" ? t().xWins : t().oWins;
    } else {
        showTurn();
    }
    }

    langBtn.addEventListener("click", () => {
    lang = lang === "en" ? "ar" : "en";
    localStorage.setItem("xoLang", lang);
    applyLang();
    });

    applyMode();
    applyLang();
