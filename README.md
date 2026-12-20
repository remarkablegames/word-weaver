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

Watch the [YouTube video](https://youtu.be/2cPfHL5wHis).

## How to Play

- **Game:** every round starts with a 30-second clock on an easy set of letters. Difficulty ramps with elapsed play time: easy for the first 30 seconds, normal for the next 30, then hard.
- **Time:** each valid word adds 3 seconds, plus 1 second for every 3+ word. A seven-letter pangram adds another 2 seconds. The round ends when the clock reaches zero.
- **Scoring:** a three-letter word is worth 1 point, and each extra letter adds 1 point (7 letters = 5 points). A seven-letter pangram earns a +3 bonus, for 8 points total.
- **Momentum:** consecutive valid words earn a growing bonus. +1 for the second word in a row, up to +5. A wrong guess, duplicate, or word shorter than three letters resets the chain.
- **New letters:** click `New letters` or press <kbd>Space</kbd> when the page has focus to swap all seven letters for a random puzzle from the current difficulty tier for a 3-second penalty. Score, chain, and word count carry over.
- **Build words:** type letters or tap the letter tiles. Each tile can be used once per word. Words must be at least three letters long.
- **Score:** your highest score is saved locally.
- **Controls:** type letters, press <kbd>Enter</kbd> to add a word, <kbd>Backspace</kbd> to remove the last letter, <kbd>Escape</kbd> to clear your input, <kbd>Shift</kbd> to shuffle the tiles, and <kbd>Space</kbd> for new letters. On the start or results screen, press <kbd>Space</kbd> or <kbd>Enter</kbd> to start or try again.

## Credits

### Words

The 60 precomputed letter sets are generated from the [ENABLE1](https://github.com/dolph/dictionary/blob/master/enable1.txt) word list. Only isogram words of 3–7 letters are included, blocked words (slurs, profanity, and explicit terms) are excluded, and `S` is omitted to ensure the set doesn't become too easy. The 20 sets per difficulty are ranked by approachable common words, preferring familiar short words for the easy tier.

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
