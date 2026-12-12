# MCLA Classic

[Play the demo](https://kkyler24.github.io/mcla-classic/)

Morse Code Learning Academy began as a school project by Ky Kyler and collaborator Jimholy Long. The idea was to use games and Morse code to help students with learning disabilities practice letter recognition, vocabulary, and early reading.

## What this project demonstrates

I built the original website from scratch, then used it to prototype a learning game. This demo shows the software engineering fundamentals behind that work: structuring a multipage site, making it usable on phones, implementing game rules and state in JavaScript, giving players feedback as they collect letters, testing the interaction, and deploying a static site.

## About the demo

This tic-tac-toe-inspired demo uses Morse code to practice recognizing letters and words. Take turns on a shared board against a computer opponent. Both sides collect letters from the same word and can block each other’s moves. Each side has its own Letter Box, and the first to finish the word wins. A circle is a dot, a dash is a dash, and a square fills an unused spot in a short code.

## Run locally

Run `python3 -m http.server 8000` in the repository root and open `http://localhost:8000`. The site runs on GitHub Pages without a database, a build step, or a backend.
