# MCLA v1.5: Morse Code Learning Academy

[Play the Morse code demo](https://kkyler24.github.io/mcla-classic/ttt.html)

This is the refreshed public demo of the original MCLA site. The React refactor is a separate project planned as MCLA v2.0.

## Why I built it

MCLA started as a game I played with my students when I taught special education. I wanted to see what would happen if students with learning disabilities could practice the sounds of letters without having to recognize the printed alphabet first. Morse code gave us a way in: students could start with dots and dashes, then connect the patterns to letters and words.

What stuck with me was hearing my students sound out letters and seeing how much fun they had reading Morse code. We paired the game with regular alphabet instruction, and I saw some of my students have an easier time reading. A lot of the learning software I’d used didn’t give students another way in when letter recognition, short-term memory, attention, or keeping track of steps got in the way. That’s what I wanted to show with this demo.

## My role

I created MCLA as a school project with Jimholy Long. I designed the user experience and interface, built the original website from scratch, and developed both of the original games. This website is a demo of the approach I tried in my classroom.

## How the demo works

You and the computer race to spell the same word. Pick your color. The computer is always red, and you each get your own Letter Box. Take turns placing a dot, a dash, or a square in an empty cell. The square stands for a space, so shorter codes still take four shapes on the board. For example, A is `• — □ □`.

Put four of your own marks in one row, column, or diagonal. Read rows left to right, and read columns and diagonals from the top down. A line with mixed colors never counts. Blocking a line leaves the marks where they are, so you can use a different line to finish a code. If the board fills up, a “No more moves!” notice appears and the board clears automatically. Both sides keep the letters they’ve earned. You can see the computer’s code as it builds it, so if you know what it needs next, you can take that square first. Match a code to earn its letter. The game highlights the four matching shapes so you can see how either side scored. Tap **Next letter** to clear the board and keep the letters both sides have earned. You always make the first move on a fresh board. First to finish the word wins. The final score stays up until you choose to play again.

## What I used and why

- **HTML and CSS:** I built the pages and the game board with HTML and styled them with CSS. The board stays square as it shrinks, and the Letter Boxes wrap so the game fits on a phone.
- **JavaScript:** I used it to handle turns, translate shapes into Morse code, track each side’s letters, and give the computer a way to work on its own code while blocking yours. All of that runs in the browser.
- **Bootstrap, Font Awesome, and AOS:** Bootstrap handles basic button styling, Font Awesome supplies the footer icons, and AOS adds a little motion to the homepage.
- **GitHub Pages:** It hosts the demo as a static site. There’s no database or backend to set up.

The original school project also included Unity and C#, Python for machine-learning work, Express and MySQL, and Travis CI. Those tools aren’t required to run this version of the demo.

## Run it locally

From the repository root, run `python3 -m http.server 8000` and open `http://localhost:8000`.
