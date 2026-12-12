/**
 * The hidden cipher. A game, not security: the answers live in the page's
 * source on purpose, nothing is sent anywhere and nothing is stored.
 */
export type CipherStage = {
  id: string;
  title: string;
  /** The puzzle as shown. */
  puzzle: string;
  /** Read aloud instead of the raw puzzle string. */
  puzzleLabel: string;
  answer: string;
  hint: string;
  explain: string;
};

export const stages: CipherStage[] = [
  {
    id: "numbers",
    title: "Numbers that are letters",
    puzzle: "16 · 1 · 20 · 20 · 5 · 18 · 14",
    puzzleLabel: "16, 1, 20, 20, 5, 18, 14",
    answer: "PATTERN",
    hint: "There are 26 letters in the English alphabet.",
    explain: "A1Z26: A is 1, B is 2, and so on to Z, which is 26.",
  },
  {
    id: "shift",
    title: "Letters that moved",
    puzzle: "F X U L R V L W B",
    puzzleLabel: "F, X, U, L, R, V, L, W, B",
    answer: "CURIOSITY",
    hint: "Every letter took three steps forward. Walk each one back.",
    explain: "A Caesar shift of three: F goes back to C, X to U, and so on.",
  },
];

export const REVEAL = "Observe what others overlook. Connect what seems unrelated. Create what makes a difference.";

/** Trimmed, case-insensitive, ignoring spaces and punctuation. */
export function normalize(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isCorrect(stage: CipherStage, input: string): boolean {
  return normalize(input) === normalize(stage.answer);
}

/** A1Z26 decode: "16 · 1" → "PA". Non-numbers are ignored. */
export function a1z26(text: string): string {
  return (text.match(/\d+/g) ?? []).map((n) => String.fromCharCode(64 + Number(n))).join("");
}

/** Shift letters by `by` places around the alphabet (negative goes back). */
export function caesar(text: string, by: number): string {
  return text.replace(/[A-Z]/gi, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(((((ch.charCodeAt(0) - base + by) % 26) + 26) % 26) + base);
  });
}
