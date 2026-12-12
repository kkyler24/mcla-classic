# MCLA Classic

[Play the demo](https://kkyler24.github.io/mcla-classic/)

Morse Code Learning Academy began as a school project by Ky Kyler and collaborator Jimholy Long. The idea was to use games and Morse code to help students with learning disabilities practice letter recognition, vocabulary, and early reading.

## What this project demonstrates

I built the original website from scratch, then used it to prototype a learning game. This demo shows the software engineering fundamentals behind that work: structuring a multipage site, making it usable on phones, implementing game rules and state in JavaScript, giving players feedback as they collect letters, testing the interaction, and deploying a static site.

## What's playable

The tic-tac-toe-inspired Morse game is a work-in-progress demo. Match a code to reveal a letter, and collect every letter to complete the word. Circle means dot, dash means dash, and square adds a space to pad short codes on the fixed board. Read your blue marks left to right, top to bottom; the computer's red marks do not count.

The Unity racing prototype is not part of this release. It can return once the game is ready. The React remake is a separate project.

## Run locally

Run `python3 -m http.server 8000` in the repository root and open `http://localhost:8000`. The site runs on GitHub Pages without a database, a build step, or a backend.

## Source and license

The original software license is preserved in [LICENSE](LICENSE) (AGPL-3.0). The software is provided without warranty. External styles, fonts, and photographs retain their respective licenses.
