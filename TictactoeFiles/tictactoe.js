// X is padding for a short Morse code; the display uses a square for it.
const playerMarks = { circleP: ".", dashP: "_", squareP: "X" };
const computerMarks = ["circle", "dash", "square"];
const allMarks = [...Object.keys(playerMarks), ...computerMarks];
const board = Array.from(document.querySelectorAll("[data-cell]"));
const targetWord = secondGradeSW[Math.floor(Math.random() * secondGradeSW.length)];
const progress = Array.from(targetWord, (letter) => ({
  letter,
  code: alphabetCode[letter],
  collected: false
}));
const letterBox = document.getElementById("collectionbox");
const codeBox = document.getElementById("displayBox");
const status = document.getElementById("letter-status");
const currentCode = document.getElementById("current-code");
const codeCount = document.getElementById("code-count");
const glyphs = { ".": "•", "_": "—", "X": "□" };
const codeLabel = { ".": "dot", "_": "dash", "X": "space" };
const formatCode = (code) => Array.from(code, (symbol) => glyphs[symbol]).join("");
function updateCode(code = readPlayerCode()) {
  currentCode.textContent = formatCode(code) || "None yet";
  codeCount.textContent = "(" + code.length + " of 4)";
}
let selectedMark = "circleP";
let correctingCode = false;

for (const shape of ["circle", "dash", "square"]) {
  document.getElementById(shape + "Button").addEventListener("click", () => {
    selectedMark = shape + "P";
    for (const choice of ["circle", "dash", "square"]) {
      document.getElementById(choice + "Button").setAttribute("aria-pressed", String(choice === shape));
    }
  });
}

function renderProgress() {
  letterBox.replaceChildren(...progress.map(({ letter, collected }) => {
    const tile = document.createElement("span");
    tile.className = "letter-tile";
    tile.textContent = collected ? letter.toUpperCase() : "–";
    tile.setAttribute("aria-label", collected ? letter.toUpperCase() : "Letter not yet collected");
    return tile;
  }));
  codeBox.replaceChildren(...progress.map(({ code, collected }) => {
    const tile = document.createElement("span");
    tile.className = collected ? "code-tile code-collected" : "code-tile";
    tile.textContent = formatCode(code);
    if (collected) tile.textContent += " ✓";
    tile.setAttribute("aria-label", Array.from(code, (symbol) => codeLabel[symbol]).join(", ") + (collected ? ", matched" : ""));
    return tile;
  }));
}

function emptyCells() {
  return board.filter((cell) => !allMarks.some((mark) => cell.classList.contains(mark)));
}

function clearBoard() {
  correctingCode = false;
  board.forEach((cell, index) => {
    cell.classList.remove(...allMarks);
    labelCell(cell, index, "empty");
  });
  updateCode();
}

function readPlayerCode() {
  return board.map((cell) => {
    const mark = Object.keys(playerMarks).find((name) => cell.classList.contains(name));
    return mark ? playerMarks[mark] : "";
  }).join("");
}

function labelCell(cell, index, mark) {
  cell.setAttribute("aria-label", "Row " + (1 + Math.floor(index / 4)) + ", column " + (1 + index % 4) + ", " + mark);
}
document.getElementById("clear-board").addEventListener("click", () => {
  if (progress.every((entry) => entry.collected)) return;
  clearBoard();
  status.textContent = "Board cleared. Your collected letters are kept.";
});

for (const [index, cell] of board.entries()) {
  cell.addEventListener("click", () => {
    if (progress.every((entry) => entry.collected)) return;

    // A bad code pauses the opponent, not the board. Let the player edit their marks.
    const placedMark = Object.keys(playerMarks).find((mark) => cell.classList.contains(mark));
    if (correctingCode && placedMark) {
      cell.classList.remove(placedMark);
      labelCell(cell, index, "empty");
      updateCode();
      status.textContent = "Choose a shape and tap an empty square.";
      return;
    }
    if (!emptyCells().includes(cell) || readPlayerCode().length >= 4) return;
    cell.classList.add(selectedMark);
    labelCell(cell, index, "your " + codeLabel[playerMarks[selectedMark]]);

    const code = readPlayerCode();
    updateCode(code);
    const matched = progress.find((entry) => entry.code === code && !entry.collected);
    if (matched) {
      matched.collected = true;
      renderProgress();
      clearBoard();
      const score = 2 * progress.filter((entry) => entry.collected).length;
      status.textContent = progress.every((entry) => entry.collected)
        ? "Word complete: " + targetWord.toUpperCase() + ". Score: " + score + "."
        : "Collected " + matched.letter.toUpperCase() + ". Score: " + score + ".";
      return;
    }

    if (code.length === 4) {
      correctingCode = true;
      status.textContent = "No match. Tap a blue shape to remove it, or clear the board. You keep your letters.";
      return;
    }
    status.textContent = correctingCode ? "Adjust your blue shapes, then try the code again." : "Read your blue shapes in board order to match a code.";
    if (correctingCode) return;

    const free = emptyCells();
    if (free.length) {
      const mark = computerMarks[Math.floor(Math.random() * computerMarks.length)];
      const next = free[Math.floor(Math.random() * free.length)];
      next.classList.add(mark);
      labelCell(next, board.indexOf(next), "computer " + mark);
    }
    if (!emptyCells().length) {
      clearBoard();
      status.textContent = "Board full. Try another match. Your collected letters are saved.";
    }
  });
}

renderProgress();
