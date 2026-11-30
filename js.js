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

    const combo = findWinningCombo();
    if (combo) {
        gameOver = true;
        highlightCombo(combo);
        updateScore(turn);
        showWinner(turn);
        setTimeout(resetGame, 3000);
        return;
    }

    if (board.every(cell => cell !== "")) {
        gameOver = true;
        showWinner("draw");
        setTimeout(resetGame, 3000);
        return;
    }

    turn = turn === "X" ? "O" : "X";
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
    if (winner === "draw") {
        winnerText.textContent = "It's a Draw!";
    } else {
        winnerText.textContent = `${winner} Wins! 🎉`;
        celebrate();
    }
    }

    function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    turn = "X";
    gameOver = false;
    result.classList.remove("show");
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
