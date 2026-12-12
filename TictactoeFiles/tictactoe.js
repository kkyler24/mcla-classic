// X pads short Morse codes to four symbols. Each side reads only its own marks.
const shapes = { ".": "circle", "_": "dash", X: "square" };
const glyphs = { ".": "•", "_": "—", X: "□" };
const names = { ".": "dot", "_": "dash", X: "space" };
const cells = Array.from(document.querySelectorAll("[data-cell]"));
const marks = Array(cells.length).fill(null);
// Rows read left to right; columns and diagonals read from top to bottom.
const lines = [
  [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
  [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
  [0, 5, 10, 15], [3, 6, 9, 12]
];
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
const ownedCells = (side) => marks.flatMap((mark, index) => mark?.side === side ? [index] : []);
function previewCode(side) {
  const own = ownedCells(side);
  const line = lines.find((candidate) => own.every((index) => candidate.includes(index)));
  if (!line) return "Not in one line";
  const code = line.map((index) => marks[index]?.side === side ? marks[index].symbol : "").join("");
  return formatCode(code) || "None yet";
}
const formatCode = (code) => Array.from(code, (symbol) => glyphs[symbol]).join("");
let targetWord;
let selectedSymbol = ".";
let winner = null;

const playerColor = document.getElementById("player-color");
playerColor.addEventListener("change", () => {
  if (["blue", "purple", "green"].includes(playerColor.value)) {
    document.getElementById("bG").dataset.playerColor = playerColor.value;
  }
});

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
  document.getElementById("current-code").textContent = previewCode("player");
  document.getElementById("code-count").textContent = "(" + ownedCells("player").length + " of 4)";
  document.getElementById("computer-code").textContent = previewCode("computer");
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

// A beginner plan must be a straight line using only one side's symbols.
function plansFor(side) {
  const own = ownedCells(side);
  const codes = new Set(sides[side].progress.filter((entry) => !entry.collected).map((entry) => entry.code));
  const plans = [];
  for (const line of lines) {
    if (!own.every((index) => line.includes(index))) continue;
    for (const code of codes) {
      if (!line.every((index, i) => !marks[index] ||
        (marks[index].side === side && marks[index].symbol === code[i]))) continue;
      plans.push(line.flatMap((index, i) => marks[index] ? [] : [{ index, symbol: code[i] }]));
    }
  }
  return plans;
}

function computerMove() {
  const own = ownedCells("computer");
  const playerThreats = new Set(plansFor("player").filter((plan) => plan.length === 1).map(([move]) => move.index));
  const candidates = new Map();
  for (const plan of plansFor("computer")) {
    for (const move of plan) {
      const key = move.index + ":" + move.symbol;
      const choice = candidates.get(key) || { ...move, paths: 0, finishes: false };
      choice.paths++;
      choice.finishes ||= plan.length === 1;
      candidates.set(key, choice);
    }
  }
  if (!candidates.size) {
    // Repair a blocked line by removing a red mark, never an opponent's mark.
    let bestIndex = own[0];
    let bestPaths = -1;
    for (const index of own) {
      const mark = marks[index];
      marks[index] = null;
      const paths = plansFor("computer").length;
      marks[index] = mark;
      if (paths > bestPaths) {
        bestPaths = paths;
        bestIndex = index;
      }
    }
    if (bestIndex !== undefined) marks[bestIndex] = null;
    return;
  }
  // Beginner difficulty: pursue its own code and only sometimes notice a block.
  const tryBlock = playerThreats.size > 0 && Math.random() < 0.35;
  let best = -Infinity;
  let tied = [];
  for (const move of candidates.values()) {
    const score = (move.finishes ? 100 : 0) + (tryBlock && playerThreats.has(move.index) ? 20 : 0) + move.paths;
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
  // Future advanced mode (not active): matching another player's exact dot or
  // dash could steal a move; a square could block rather than steal.
  // Beginner mode never borrows a symbol. All four cells must have one owner.
  const line = lines.find((cells) => cells.every((index) => marks[index]?.side === side));
  if (!line) return "";
  const code = line.map((index) => marks[index].symbol).join("");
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
    const markCount = ownedCells("player").length;
    if (marks[index]?.side === "player") {
      // Repositioning your own mark is allowed; a replacement placement uses a turn.
      marks[index] = null;
      render();
      status.textContent = "Your shape was removed. Choose a shape and tap an empty square.";
      return;
    }
    if (marks[index]) {
      status.textContent = "That square belongs to the computer. Choose an empty one.";
      return;
    }
    if (markCount === 4) {
      status.textContent = "No match. Tap one of your shapes to remove it, or clear the board. Both sides keep their letters.";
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
      : ownedCells("player").length === 4 ? "No match. Tap one of your shapes to remove it, or clear the board. Both sides keep their letters."
      : "Your turn. Build a straight line with your own shapes.";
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
  status.textContent = "Your turn. Match a code in one straight line.";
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
