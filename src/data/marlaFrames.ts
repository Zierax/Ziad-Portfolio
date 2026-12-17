/**
 * Frames for the hidden `marla` console easter egg.
 *
 * Built programmatically on a fixed grid rather than hand-drawn, so every
 * frame is exactly the same height and no line can exceed the console width.
 * ASCII only: box-drawing glyphs have inconsistent advance widths in common
 * monospace fonts, which is what broke the terminal banner once already.
 *
 * The kingdom is a little scene, and it moves in several independent ways
 * at once: stars twinkle, the crown bobs and its gems cycle, the pennants
 * wave, the windows flicker, the gate doors slide open around a lantern
 * and close again, and a small procession marches along the road in front
 * of the walls with alternating legs and a banner pole.
 */
const W = 64;
const H = 20;
const FRAMES = 16;

const blank = (): string[][] => Array.from({ length: H }, () => Array(W).fill(" "));

const put = (grid: string[][], row: number, col: number, text: string) => {
  if (row < 0 || row >= H) return;
  [...text].forEach((ch, i) => {
    const x = col + i;
    if (x >= 0 && x < W) grid[row][x] = ch;
  });
};

const trim = (grid: string[][]): string[] => grid.map((r) => r.join("").replace(/\s+$/, ""));

const BOB = [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0];
const GEM = ["o", "O", "*"];
const WAVE = ["/", "|", "\\"];
/** Gate opening in door-steps: shut, slides open, holds, closes. */
const GATE_OPEN = [0, 1, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0];
const STARS: Array<[number, number]> = [
  [0, 4], [1, 11], [0, 20], [2, 7], [1, 33], [0, 44], [2, 51], [3, 15], [1, 54], [3, 47],
];

const marcher = (g: string[][], row: number, col: number, frame: number) => {
  const plume = frame % 2 === 0 ? "*" : "^";
  put(g, row - 1, col + 2, plume);
  put(g, row, col + 1, "o");
  put(g, row + 1, col, "/|\\");
  put(g, row + 2, col, frame % 2 === 0 ? "/ \\" : "\\ /");
};

export const marlaFrames: string[][] = Array.from({ length: FRAMES }, (_, f) => {
  const g = blank();
  const bob = BOB[f % BOB.length];
  const gem = GEM[f % GEM.length];
  const wave = WAVE[f % WAVE.length];
  const mirror = wave === "/" ? "\\" : wave === "\\" ? "/" : wave;
  const open = GATE_OPEN[f];
  const flame = ["^", "*", "'"][f % 3];
  // A small flock crosses the empty sky left of the keep.
  const flock = 2 + ((f * 4) % 18);
  const win = f % 2 === 0 ? "*" : "o";

  // Sky: twinkling stars and a small moon.
  STARS.forEach(([r, c], i) => put(g, r, c, ["*", ".", " "][(f + i) % 3]));
  put(g, 0, 58, " _ ");
  put(g, 1, 57, "/ \\");
  put(g, 2, 57, "\\_/");
  put(g, 3, 58, "."); // moon glow
  put(g, 2, flock, "~");
  put(g, 2, flock + 4, "~");

  // Crown over the keep, bobbing and cycling its gems.
  put(g, bob, 26, " /\\  /\\  /\\ ");
  put(g, 1 + bob, 26, "/  \\/  \\/  \\");
  put(g, 2 + bob, 26, `|  ${gem}  ${gem}  ${gem} |`);
  put(g, 3 + bob, 26, " \\_______/ ");

  // Corner poles and pennants waving outward from the battlements.
  put(g, 4, 16, "|");
  put(g, 5, 16, "|");
  put(g, 6, 16, "|");
  put(g, 4, 47, "|");
  put(g, 5, 47, "|");
  put(g, 6, 47, "|");
  put(g, 4, 13, `${wave}==`);
  put(g, 5, 12, `${wave}===`);
  put(g, 4, 48, `==${mirror}`);
  put(g, 5, 48, `===${mirror}`);

  // Keep: crenellations, walls, flickering windows, sliding gate, base.
  put(g, 5, 18, "|_|_|_|_|_|_|_|_|_|_|_|_|_|");
  put(g, 6, 18, "|                          |");
  put(g, 7, 18, "|                          |");
  put(g, 8, 18, "|                          |");
  put(g, 9, 18, "|                          |");
  put(g, 10, 18, "|                          |");
  put(g, 11, 18, "|                          |");
  put(g, 12, 18, "|__________________________|");
  put(g, 7, 22, win);
  put(g, 8, 22, win);
  put(g, 7, 41, win);
  put(g, 8, 41, win);
  for (const r of [9, 10, 11]) {
    put(g, r, 30 - open, "||");
    put(g, r, 33 + open, "||");
  }
  if (open >= 2) put(g, 10, 32, "*"); // lantern inside the open gate
  // Gate torches, flickering independently of the gate.
  put(g, 9, 24, "|");
  put(g, 8, 24, flame);
  put(g, 9, 39, "|");
  put(g, 8, 39, flame);

  // Procession crosses the road in front of the walls, left to right,
  // with a banner borne between the second and third marchers.
  const base = 2 + f * 2;
  marcher(g, 14, base, f);
  marcher(g, 14, base + 10, f);
  marcher(g, 14, base + 20, f);
  put(g, 13, base + 15, "*");
  put(g, 14, base + 15, "|");
  put(g, 15, base + 15, "|=");
  put(g, 16, base + 15, "|");
  put(g, 17, 2, "_".repeat(60));

  // Banner.
  put(g, 18, 14, "~ K I N G D O M   O F   M A R L A ~");
  put(g, 19, 16, "southern reach / northern gate");

  return trim(g);
});

/** The settled frame, printed once under reduced motion or after playback. */
export const marlaFinalFrame = marlaFrames[marlaFrames.length - 1];
