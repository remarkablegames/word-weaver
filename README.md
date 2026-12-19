<p align="center">
  <img src="public/logo.svg" width="100" alt="Word Weaver">
</p>

# Word Weaver

[![build](https://github.com/remarkablegames/word-weaver/actions/workflows/build.yml/badge.svg)](https://github.com/remarkablegames/word-weaver/actions/workflows/build.yml)
[![test](https://github.com/remarkablegames/word-weaver/actions/workflows/test.yml/badge.svg)](https://github.com/remarkablegames/word-weaver/actions/workflows/test.yml)
[![codecov](https://codecov.io/gh/remarkablegames/word-weaver/graph/badge.svg?token=DEr2eVeqdz)](https://codecov.io/gh/remarkablegames/word-weaver)

🧵 **Word Weaver** is a word puzzle where you make as many valid words as they can from a set of letters.

Play in your browser:

- [remarkablegames](https://remarkablegames.org/word-weaver/)

Or download for desktop:

- [Windows](https://github.com/remarkablegames/word-weaver/releases/latest/download/windows.zip)
- [macOS](https://github.com/remarkablegames/word-weaver/releases/latest/download/macos.zip)
- [Linux](https://github.com/remarkablegames/word-weaver/releases/latest/download/linux.zip)

## How to Play

- **Build words:** type letters or tap the letter tiles. Each tile can be used once per word. Words must be at least three letters long.
- **Scoring:** a three-letter word is worth 1 point, and each extra letter adds 1 point (7 letters = 5 points). A seven-letter pangram earns a +3 bonus, for 8 points total.
- **Reveal a word:** if you are stuck, reveal the longest word you have not found yet. Revealed words join your ledger but score 0 points. Reveals are unlimited.
- **Ranks:** your score earns a rank from First Draft up to Editor-in-Chief. Complete every word in an issue to move on to the next one. There are 60 issues across Light, Standard, and Deep difficulty, and they cycle after Issue 60.
- **Sprint:** start a two-minute timed run on the current issue with the same tiles and answers. Sprint runs do not change your free-play progress. Consecutive valid words build a momentum bonus (+1 for the second word in a row, up to +5); a wrong guess or duplicate resets the chain. The clock auto-pauses when the tab is hidden, and your best score per issue is saved locally.
- **Keyboard:** type letters, press <kbd>Enter</kbd> to add a word, <kbd>Backspace</kbd> to remove the last letter, and <kbd>Escape</kbd> to clear your input.

## Word Data

The 60 precomputed letter are generated from the [ENABLE1](https://raw.githubusercontent.com/dolph/dictionary/master/enable1.txt) word list. Only isogram words of 3–7 letters are included, and blocked words (slurs, profanity, and explicit terms) are excluded.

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
