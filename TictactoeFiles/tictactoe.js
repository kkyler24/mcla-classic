// X pads short Morse codes to four symbols. Each side reads only its own marks.
const shapes = { ".": "circle", "_": "dash", X: "square" };
const glyphs = { ".": "•", "_": "—", X: "□" };
const names = { ".": "dot", "_": "dash", X: "space" };
const cells = Array.from(document.querySelectorAll("[data-cell]"));
const marks = Array(cells.length).fill(null);
const sides = {
  player: { letters: document.getElementById("collectionbox"), codes: document.getElementById("displayBox"), score: document.getElementById("player-score"), progress: [] },
  computer: { letters: document.getElementById("computer-letters"), codes: document.getElementById("computer-codes"), score: document.getElementById("computer-score"), progress: [] }
};
const status = document.getElementById("letter-status");
const clearButton = document.getElementById("clear-board");
const againButton = document.getElementById("play-again");
const resultDialog = document.getElementById("round-result");
const resultReplay = document.getElementById("result-replay");
const resultDismiss = document.getElementById("result-dismiss");
const controls = Object.entries(shapes).map(([symbol, shape]) => [symbol, document.getElementById(shape + "Button")]);
const markClasses = Object.values(shapes).flatMap((shape) => [shape, shape + "P"]);
const readCode = (side) => marks.map((mark) => mark?.side === side ? mark.symbol : "").join("");
const formatCode = (code) => Array.from(code, (symbol) => glyphs[symbol]).join("");
let targetWord;
let selectedSymbol = ".";
let winner = null;

for (const [symbol, button] of controls) {
  button.addEventListener("click", () => {
    selectedSymbol = symbol;
    for (const [choice, control] of controls) control.setAttribute("aria-pressed", String(choice === symbol));
  });
}

function render() {
  cells.forEach((cell, i) => {
    const mark = marks[i];
    cell.classList.remove(...markClasses);
    if (mark) cell.classList.add(shapes[mark.symbol] + (mark.side === "player" ? "P" : ""));
    const label = mark ? (mark.side === "player" ? "your " : "computer ") + names[mark.symbol] : "empty";
    cell.setAttribute("aria-label", "Row " + (1 + Math.floor(i / 4)) + ", column " + (1 + i % 4) + ", " + label);
    cell.disabled = Boolean(winner);
  });
  const playerCode = readCode("player");
  document.getElementById("current-code").textContent = formatCode(playerCode) || "None yet";
  document.getElementById("code-count").textContent = "(" + playerCode.length + " of 4)";
  document.getElementById("computer-code").textContent = formatCode(readCode("computer")) || "None yet";
  clearButton.disabled = Boolean(winner);
  againButton.hidden = !winner;
  for (const [, control] of controls) control.disabled = Boolean(winner);
}

function renderProgress() {
  for (const side of Object.values(sides)) {
    side.score.textContent = side.progress.filter(({ collected }) => collected).length + " / " + targetWord.length;
    side.letters.replaceChildren(...side.progress.map(({ letter, collected }) => {
      const tile = document.createElement("span");
      tile.className = "letter-tile";
      tile.textContent = collected ? letter.toUpperCase() : "–";
      tile.setAttribute("aria-label", collected ? letter.toUpperCase() : "Letter not yet collected");
      return tile;
    }));
    side.codes.replaceChildren(...side.progress.map(({ code, collected }) => {
      const tile = document.createElement("span");
      tile.className = collected ? "code-tile code-collected" : "code-tile";
      tile.textContent = formatCode(code) + (collected ? " ✓" : "");
      tile.setAttribute("aria-label", Array.from(code, (symbol) => names[symbol]).join(", ") + (collected ? ", matched" : ""));
      return tile;
    }));
  }
}

// List legal continuations: existing marks must fit the code in board order.
// Each plan records only the empty cells and symbols still needed.
function plansFor(side) {
  const codes = new Set(sides[side].progress.filter((entry) => !entry.collected).map((entry) => entry.code));
  const plans = [];
  for (const code of codes) {
    const picks = [];
    function search(index, slot) {
      if (index === marks.length) {
        if (slot === code.length) plans.push(picks.slice());
        return;
      }
      if (marks.length - index < code.length - slot) return;
      const mark = marks[index];
      if (mark?.side === side) {
        if (mark.symbol === code[slot]) search(index + 1, slot + 1);
        return;
      }
      if (!mark && slot < code.length) {
        picks.push({ index, symbol: code[slot] });
        search(index + 1, slot + 1);
        picks.pop();
      }
      search(index + 1, slot);
    }
    search(0, 0);
  }
  return plans;
}

function computerMove() {
  const candidates = new Map();
  for (const plan of plansFor("computer")) {
    for (const move of plan) {
      const key = move.index + ":" + move.symbol;
      const choice = candidates.get(key) || { ...move, paths: 0, earnsLetter: false };
      choice.paths++;
      choice.earnsLetter ||= plan.length === 1;
      candidates.set(key, choice);
    }
  }
  if (!candidates.size) {
    // The player blocked every continuation. Repair one red mark instead of stalling.
    const index = marks.findLastIndex((mark) => mark?.side === "computer");
    if (index !== -1) marks[index] = null;
    return;
  }
  const playerPlans = readCode("player").length >= 2 ? plansFor("player") : [];
  const blocked = Array(cells.length).fill(0);
  for (const plan of playerPlans) {
    for (const { index } of plan) blocked[index] += plan.length === 1 ? 20 : 1;
  }
  let best = -Infinity;
  let tied = [];
  for (const move of candidates.values()) {
    const score = (move.earnsLetter ? 10000 : 0) + blocked[move.index] * 2 + Math.log2(move.paths);
    if (score > best) {
      best = score;
      tied = [move];
    } else if (score === best) {
      tied.push(move);
    }
  }
  const { index, symbol } = tied[Math.floor(Math.random() * tied.length)];
  marks[index] = { side: "computer", symbol };
}

function claimLetter(side) {
  const code = readCode(side);
  const match = sides[side].progress.find((entry) => !entry.collected && entry.code === code);
  if (!match) return "";
  match.collected = true;
  if (sides[side].progress.every(({ collected }) => collected)) winner = side;
  renderProgress();
  if (!winner) marks.fill(null);
  return match.letter.toUpperCase();
}

function finishRound() {
  render();
  const won = winner === "player";
  const title = won ? "You win!" : "You lose!";
  const word = targetWord.toUpperCase();
  const detail = won ? "You spelled " + word + " first." : "The computer spelled " + word + " first.";
  status.textContent = title + " " + detail;
  resultDialog.dataset.outcome = won ? "win" : "loss";
  document.getElementById("result-title").textContent = title;
  document.getElementById("result-detail").textContent = detail;
  resultDialog.showModal();
}

function takeComputerTurn() {
  computerMove();
  return claimLetter("computer");
}

cells.forEach((cell, index) => {
  cell.addEventListener("click", () => {
    if (winner) return;
    const code = readCode("player");
    if (marks[index]?.side === "player") {
      // Repositioning your own mark is allowed; a replacement placement uses a turn.
      marks[index] = null;
      render();
      status.textContent = "Blue shape removed. Choose a shape and tap an empty square.";
      return;
    }
    if (marks[index]) {
      status.textContent = "That square belongs to the computer. Choose an empty one.";
      return;
    }
    if (code.length === 4) {
      status.textContent = "No match. Tap a blue shape to remove it, or clear the board. Both sides keep their letters.";
      return;
    }
    marks[index] = { side: "player", symbol: selectedSymbol };
    const earned = claimLetter("player");
    if (winner) {
      finishRound();
      return;
    }
    const computerEarned = takeComputerTurn();
    if (winner) {
      finishRound();
      return;
    }
    render();
    status.textContent = computerEarned ? "The computer collected " + computerEarned + ". New board. You go first."
      : earned ? "You collected " + earned + ". New board. The computer went first."
      : readCode("player").length === 4 ? "No match. Tap a blue shape to remove it, or clear the board. Both sides keep their letters."
      : "Your turn. Read the blue shapes in board order.";
  });
});

clearButton.addEventListener("click", () => {
  if (winner) return;
  marks.fill(null);
  computerMove();
  render();
  status.textContent = "Board cleared. Both sides keep their letters. The computer went first.";
});

function startGame() {
  const nextWords = secondGradeSW.filter((word) => word !== targetWord);
  targetWord = nextWords[Math.floor(Math.random() * nextWords.length)] ?? targetWord;
  for (const side of Object.values(sides)) {
    side.progress = Array.from(targetWord, (letter) => ({ letter, code: alphabetCode[letter], collected: false }));
  }
  marks.fill(null);
  winner = null;
  selectedSymbol = ".";
  for (const [symbol, control] of controls) control.setAttribute("aria-pressed", String(symbol === selectedSymbol));
  renderProgress();
  render();
  status.textContent = "Your turn. Match a code to collect its letter.";
}
function replay() {
  if (resultDialog.open) resultDialog.close();
  startGame();
  cells[0].focus();
}
againButton.addEventListener("click", replay);
resultReplay.addEventListener("click", replay);
resultDismiss.addEventListener("click", () => resultDialog.close());
resultDialog.addEventListener("close", () => {
  if (winner) againButton.focus();
});
startGame();
