/**
 * Frames for the hidden `marla` console easter egg.
 *
 * Built programmatically on a fixed grid rather than hand-drawn, so every
 * frame is exactly the same height and no line can exceed the console width.
 * ASCII only: box-drawing glyphs have inconsistent advance widths in common
 * monospace fonts, which is what broke the terminal banner once already.
 *
 * The kingdom moves: the crown bobs, its gems cycle, the pennants wave,
 * a window flickers, and the gate opens and closes.
 */
const W = 48;
const H = 12;

const blank = (): string[][] => Array.from({ length: H }, () => Array(W).fill(" "));

const put = (grid: string[][], row: number, col: number, text: string) => {
  if (row < 0 || row >= H) return;
  [...text].forEach((ch, i) => {
    const x = col + i;
    if (x >= 0 && x < W) grid[row][x] = ch;
  });
};

const trim = (grid: string[][]): string[] => grid.map((r) => r.join("").replace(/\s+$/, ""));

const BOB = [0, 0, 1, 1, 0, 0, 1, 0];
const GEM = ["o", "O", "*", "O", "o", "*", "O", "o"];
const WAVE = ["/", "|", "\\", "|", "/", "\\", "|", "/"];
const GATE = ["||", "||", "| ", "  ", "  ", "| ", "||", "||"];
const WIN = ["*", "o", "*", "o", "*", "o", "*", "o"];

export const marlaFrames: string[][] = Array.from({ length: BOB.length }, (_, f) => {
  const g = blank();
  const bob = BOB[f];
  const gem = GEM[f];
  const wave = WAVE[f];
  const mirror = wave === "/" ? "\\" : wave === "\\" ? "/" : wave;
  const gate = GATE[f];
  const win = WIN[f];

  // Crown, bobbing one row and settling back.
  put(g, bob, 18, " /\\  /\\  /\\ ");
  put(g, 1 + bob, 18, "/  \\/  \\/  \\");
  put(g, 2 + bob, 18, `|  ${gem}  ${gem}  ${gem} |`);
  put(g, 3 + bob, 18, " \\_______/ ");

  // Pennants flanking the battlements, waving outward.
  put(g, 5, 11, `${wave}==`);
  put(g, 6, 10, `${wave}===`);
  put(g, 5, 37, `==${mirror}`);
  put(g, 6, 37, `===${mirror}`);

  // Castle: crenellations, wall with a flickering window, gate, base.
  put(g, 5, 14, "|_|_|_|_|_|_|_|_|_|_|");
  put(g, 6, 14, "|                   |");
  put(g, 6, 19, win);
  put(g, 6, 31, win);
  put(g, 7, 14, `|        ${gate}          |`);
  put(g, 8, 14, `|        ${gate}          |`);
  put(g, 9, 14, "|___________________|");

  // Banner.
  put(g, 10, 7, "~ K I N G D O M   O F   M A R L A ~");
  put(g, 11, 9, "southern reach / northern gate");

  return trim(g);
});

/** The settled frame, printed once under reduced motion or after playback. */
export const marlaFinalFrame = marlaFrames[marlaFrames.length - 1];
