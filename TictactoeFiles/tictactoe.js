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
const glyphs = { ".": "•", "_": "—", "X": "□" };
const codeLabel = { ".": "dot", "_": "dash", "X": "space" };
const formatCode = (code) => Array.from(code, (symbol) => glyphs[symbol]).join("");
const updateCode = () => { currentCode.textContent = formatCode(readPlayerCode()) || "None yet"; };
let selectedMark = "circleP";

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
    if (progress.every((entry) => entry.collected) || !emptyCells().includes(cell)) return;
    if (readPlayerCode().length >= 4) return;
    cell.classList.add(selectedMark);
    labelCell(cell, index, "your " + codeLabel[playerMarks[selectedMark]]);
    updateCode();

    const code = readPlayerCode();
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
      status.textContent = "That code did not match a remaining letter. Clear the board to try again.";
      return;
    }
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
