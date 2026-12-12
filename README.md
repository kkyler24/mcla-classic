# MCLA Classic

[Play the Morse code demo](https://kkyler24.github.io/mcla-classic/ttt.html)

## Why I built it

When I was teaching special education, I used a lot of learning software. I didn’t see much designed around the things my students with learning disabilities were working on: recognizing letters, remembering what they’d just read, and staying with a task long enough to practice it. I wanted to give them another way to work on those skills.

I created Morse Code Learning Academy as a school project with Jimholy Long. I designed and built the original site from scratch and used Morse code to turn reading practice into a game. Each letter has a pattern, and matching that pattern reveals a piece of the word.

## How the demo works

You and the computer race to spell the same word. You’re blue, the computer is red, and you each get your own Letter Box. Take turns placing a dot, a dash, or a square in an empty cell. The square stands for a space, so shorter codes still take four shapes on the board. For example, A is `• — □ □`.

Read your own marks left to right, top to bottom. You can see the computer’s code as it builds it, so if you know what it needs next, you can take that square first. Match a code to earn its letter. The board clears, the other side starts the next round, and both sides keep the letters they’ve earned. First to finish the word wins.

## What I used and why

- **HTML and CSS:** I built the pages and the game board with HTML and styled them with CSS. The board stays square as it shrinks, and the Letter Boxes wrap so the game fits on a phone.
- **JavaScript:** I used it to handle turns, translate shapes into Morse code, track each side’s letters, and give the computer a way to work on its own code while blocking yours. All of that runs in the browser.
- **Bootstrap, Font Awesome, and AOS:** Bootstrap handles basic button styling, Font Awesome supplies the footer icons, and AOS adds a little motion to the homepage.
- **GitHub Pages:** It hosts the demo as a static site. There’s no database or backend to set up.

## Run it locally

From the repository root, run `python3 -m http.server 8000` and open `http://localhost:8000`.
