<p align="center">
  <img src="public/cover.jpeg" width="600" alt="Word Weaver">
</p>

# Word Weaver

[![build](https://github.com/remarkablegames/word-weaver/actions/workflows/build.yml/badge.svg)](https://github.com/remarkablegames/word-weaver/actions/workflows/build.yml)
[![test](https://github.com/remarkablegames/word-weaver/actions/workflows/test.yml/badge.svg)](https://github.com/remarkablegames/word-weaver/actions/workflows/test.yml)
[![codecov](https://codecov.io/gh/remarkablegames/word-weaver/graph/badge.svg?token=DEr2eVeqdz)](https://codecov.io/gh/remarkablegames/word-weaver)

🧵 **Word Weaver** is a timed puzzle where you find as many words as you can from a set of letters.

Play in your browser:

- [Wavedash](https://wavedash.com/games/word-weaver)
- [itch.io](https://remarkablegames.itch.io/word-weaver)
- [remarkablegames](https://remarkablegames.org/word-weaver/)

Or download for desktop:

- [Windows](https://github.com/remarkablegames/word-weaver/releases/latest/download/windows.zip)
- [macOS](https://github.com/remarkablegames/word-weaver/releases/latest/download/macos.zip)
- [Linux](https://github.com/remarkablegames/word-weaver/releases/latest/download/linux.zip)

Read the [blog post](https://remarkablegames.org/posts/word-weaver/) or watch the [YouTube video](https://youtu.be/2cPfHL5wHis).

## How to Play

- **Start:** Each round begins with 30 seconds and an easy set of seven letters. Difficulty rises as you play: easy for the first 30 seconds, normal for the next 30, then hard.
- **Time-bank loop:** Each valid word adds 3 seconds, plus a 1-second bonus for a word of three or more letters. A seven-letter pangram adds another 2 seconds. The round ends when the clock reaches zero.
- **Scoring:** Three-letter words are worth 1 point, with 1 additional point for each extra letter. A seven-letter word is worth 5 points; a seven-letter pangram earns a +3 bonus, for 8 points total.
- **Momentum:** Consecutive valid words build a bonus: +1 for the second word in a row, up to +5. A wrong guess, duplicate, or word shorter than three letters resets the chain.
- **New letters:** Click `New letters` or press <kbd>Space</kbd> while the page is focused to swap all seven letters for a random puzzle from the current difficulty tier. This costs 3 seconds; your score, chain, and word count carry over.
- **Build words:** Type letters or tap the tiles. Each tile can be used once per word, and words must be at least three letters long.
- **Controls:** Press <kbd>Enter</kbd> to submit a word, <kbd>Backspace</kbd> to remove the last letter, <kbd>Escape</kbd> to clear your input, and <kbd>Shift</kbd> to shuffle the tiles. On the start or results screen, press <kbd>Space</kbd> or <kbd>Enter</kbd> to start or try again.
- **High score:** Your highest score is saved locally.
- **Compatibility:** The game works on mobile and desktop and supports dark mode.

## Credits

### Words

The 60 precomputed letter sets are generated using the [ENABLE1](https://github.com/dolph/dictionary/blob/master/enable1.txt) word list. They include only isograms of 3–7 letters; blocked words (slurs, profanity, and explicit terms) are excluded, and `S` is omitted to keep the sets from becoming too easy. The 20 sets in each difficulty tier are ranked by how approachable their words are, with familiar, shorter words preferred for the easy tier.

### Sounds

- [websfx](https://github.com/remarkablemark/websfx)

## Prerequisites

[nvm](https://github.com/nvm-sh/nvm#installing-and-updating):

```sh
brew install nvm
```

## Install

Clone the repository:

```sh
git clone https://github.com/remarkablegames/word-weaver.git
cd word-weaver
```

Install the dependencies:

```sh
npm install
```

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the game in development mode.

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) to view it in the browser.

The page will reload if you make edits.

You will also see any errors in the console.

### `npm run build`

Builds the game for production to the `dist` folder.

It correctly bundles in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.

Your game is ready to be deployed!

### `npm run lint`

Checks the code quality.

### `npm run lint:tsc`

Checks for type errors.

### `npm test`

Runs the tests.

### `npm run test:ci`

Runs the tests with coverage.

### `npm run generate:puzzles`

Regenerate the puzzle deck with:

```sh
npm run generate:puzzles
```

Pass `--source`, `--popular`, and `--blocklist` to use local files:

```sh
npm run generate:puzzles --source <enable1.txt> --popular <popular.txt> --blocklist <blocked-words.txt>
```

## License

[MIT](LICENSE)
