// The game uses a circle for a dot, a dash for an underscore, and a square for X.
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
let selectedMark = "circleP";

for (const shape of ["circle", "dash", "square"]) {
  document.getElementById(shape + "Button").addEventListener("click", () => {
    selectedMark = shape + "P";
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
    tile.textContent = code;
    return tile;
  }));
}

function emptyCells() {
  return board.filter((cell) => !allMarks.some((mark) => cell.classList.contains(mark)));
}

function clearBoard() {
  board.forEach((cell) => cell.classList.remove(...allMarks));
}

function readPlayerCode() {
  return board.map((cell) => {
    const mark = Object.keys(playerMarks).find((name) => cell.classList.contains(name));
    return mark ? playerMarks[mark] : "";
  }).join("");
}

for (const cell of board) {
  cell.addEventListener("click", () => {
    if (progress.every((entry) => entry.collected) || !emptyCells().includes(cell)) return;
    cell.classList.add(selectedMark);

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

    const free = emptyCells();
    if (free.length) {
      const mark = computerMarks[Math.floor(Math.random() * computerMarks.length)];
      free[Math.floor(Math.random() * free.length)].classList.add(mark);
    }
    if (!emptyCells().length) {
      clearBoard();
      status.textContent = "Board full. Try another match. Your collected letters are saved.";
    }
  });
}

renderProgress();
