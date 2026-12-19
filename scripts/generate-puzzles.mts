import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Difficulty } from '../src/types/game';

const ENABLE_URL =
  'https://raw.githubusercontent.com/dolph/dictionary/master/enable1.txt';
const ENABLE_SHA256 =
  '3f16130220645692ed49c7134e24a18504c2ca55b3c012f7290e3e77c63b1a89';

const POPULAR_URL =
  'https://raw.githubusercontent.com/dolph/dictionary/master/popular.txt';
const POPULAR_SHA256 =
  '2201768e05382bceb6402cb33ea5a147cc03c83c4271e6237abe9d4ec220bd34';

const BLOCKLIST_URL =
  'https://gist.githubusercontent.com/remarkablemark/2b508c603e060d5a8631bf13ac40bf59/raw/a7bf5e4ddb85ceb775c2189c6c348b7ae503df3a/blocked-words.txt';
const BLOCKLIST_SHA256 =
  '930bc02c27fd868af078202a38c2a200229644b5461b03b99fba37506f60e674';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(SCRIPT_DIR, '..');
const OUTPUT_PATH = resolve(ROOT_DIR, 'src/data/puzzles.ts');

interface Tier {
  difficulty: Difficulty;
  minAnswers: number;
  maxAnswers: number;
  count: number;
}

interface Candidate {
  letters: string;
  mask: number;
  answers: string[];
  commonCount: number;
}

const TIERS: Tier[] = [
  { difficulty: 'light', minAnswers: 30, maxAnswers: 54, count: 20 },
  { difficulty: 'standard', minAnswers: 55, maxAnswers: 89, count: 20 },
  { difficulty: 'deep', minAnswers: 90, maxAnswers: 150, count: 20 },
];

const MAX_SHARED_LETTERS = 4;
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

function getArgument(name: string) {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

async function loadSource(
  url: string,
  expectedHash: string,
  localPath?: string,
) {
  const contents =
    localPath === undefined
      ? await fetch(url).then(async (response) => {
          if (!response.ok) {
            throw new Error(
              `Failed to download ${url}: ${String(response.status)}`,
            );
          }

          return response.text();
        })
      : await readFile(localPath, 'utf8');

  const hash = createHash('sha256').update(contents).digest('hex');

  if (hash !== expectedHash) {
    throw new Error(
      `Unexpected checksum for ${localPath ?? url}: ${hash} (expected ${expectedHash})`,
    );
  }

  return contents;
}

function getMask(word: string) {
  let mask = 0;

  for (const letter of word) {
    mask |= 1 << (letter.charCodeAt(0) - 97);
  }

  return mask;
}

function getBitCount(mask: number) {
  let count = 0;
  let value = mask;

  while (value > 0) {
    count += value & 1;
    value >>= 1;
  }

  return count;
}

function getSharedLetterCount(first: number, second: number) {
  return getBitCount(first & second);
}

function compareCandidates(first: Candidate, second: Candidate) {
  if (first.commonCount !== second.commonCount) {
    return second.commonCount - first.commonCount;
  }

  return first.letters < second.letters ? -1 : 1;
}

function parseWords(contents: string) {
  return contents
    .split(/\r?\n/)
    .map((line) => line.trim().toLowerCase())
    .filter((line) => line.length > 0);
}

async function main() {
  const [enableSource, popularSource, blocklistSource] = await Promise.all([
    loadSource(ENABLE_URL, ENABLE_SHA256, getArgument('--source')),
    loadSource(POPULAR_URL, POPULAR_SHA256, getArgument('--popular')),
    loadSource(BLOCKLIST_URL, BLOCKLIST_SHA256, getArgument('--blocklist')),
  ]);

  const blockedWords = new Set(
    parseWords(blocklistSource).filter((line) => !line.startsWith('#')),
  );

  for (const word of blockedWords) {
    if (!/^[a-z]+$/.test(word)) {
      throw new Error(`Invalid blocked word: "${word}"`);
    }
  }

  const popularWords = new Set(parseWords(popularSource));

  // Tiles are always seven distinct letters, so only isograms can be formed.
  const words = parseWords(enableSource).filter(
    (word) =>
      /^[a-z]{3,7}$/.test(word) &&
      new Set(word).size === word.length &&
      !blockedWords.has(word),
  );

  const wordsByMask = new Map<number, string[]>();

  for (const word of words) {
    const mask = getMask(word);
    const existing = wordsByMask.get(mask);

    if (existing === undefined) {
      wordsByMask.set(mask, [word]);
    } else {
      existing.push(word);
    }
  }

  const candidates: Candidate[] = [];

  for (const [mask, maskWords] of wordsByMask) {
    if (!maskWords.some((word) => word.length === 7)) {
      continue;
    }

    const answers: string[] = [];
    let submask = mask;

    while (submask > 0) {
      const bitCount = getBitCount(submask);

      if (bitCount >= 3) {
        const matchingWords = wordsByMask.get(submask);

        if (matchingWords !== undefined) {
          answers.push(...matchingWords);
        }
      }

      submask = (submask - 1) & mask;
    }

    answers.sort();

    const letterList = Array.from({ length: 26 }, (_, index) =>
      String.fromCharCode(97 + index),
    ).filter((_, index) => ((mask >> index) & 1) === 1);
    const vowelCount = letterList.filter((letter) => VOWELS.has(letter)).length;
    const hasCommonPangram = answers.some(
      (word) => word.length === 7 && popularWords.has(word),
    );

    if (vowelCount < 2 || vowelCount > 4 || !hasCommonPangram) {
      continue;
    }

    candidates.push({
      letters: letterList.join(''),
      mask,
      answers,
      commonCount: answers.filter((word) => popularWords.has(word)).length,
    });
  }

  const selected: Candidate[] = [];

  for (const tier of TIERS) {
    const pool = candidates
      .filter(
        (candidate) =>
          candidate.answers.length >= tier.minAnswers &&
          candidate.answers.length <= tier.maxAnswers &&
          !selected.includes(candidate),
      )
      .sort(compareCandidates);

    let picked = 0;

    for (const candidate of pool) {
      const isDiverse = selected.every(
        (other) =>
          getSharedLetterCount(candidate.mask, other.mask) <=
          MAX_SHARED_LETTERS,
      );

      if (!isDiverse) {
        continue;
      }

      selected.push(candidate);
      picked += 1;

      if (picked === tier.count) {
        break;
      }
    }

    if (picked < tier.count) {
      throw new Error(
        `Only found ${String(picked)}/${String(tier.count)} puzzles for ${tier.difficulty}`,
      );
    }
  }

  const rows = selected.map(
    (candidate, index) =>
      `  puzzle(${String(index + 1)}, '${candidate.letters}', '${candidate.answers.join(' ')}'),`,
  );

  const output = `/* This file is generated by scripts/generate-puzzles.mts. Do not edit by hand. */
import type { Puzzle } from 'src/types/game';

function puzzle(id: number, letters: string, words: string): Puzzle {
  return { id, letters, answers: words.split(' ') };
}

export const PUZZLES: readonly Puzzle[] = [
${rows.join('\n')}
];
`;

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, output);
  process.stdout.write(
    `Generated ${String(selected.length)} puzzles (${String(
      selected.reduce(
        (total, candidate) => total + candidate.answers.length,
        0,
      ),
    )} answers) at ${OUTPUT_PATH}\n`,
  );
}

await main();
