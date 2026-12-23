export type PixelContext = Pick<CanvasRenderingContext2D, "fillStyle" | "globalAlpha" | "clearRect" | "fillRect">;

type Palette = Readonly<Record<string, string>>;
type Pixel = { x: number; y: number; color: string };

// Draw only whole pixels. Mirroring the artwork keeps the outlines sharp
// even on the smallest globe.
export function sprite(rows: string[], palette: Palette) {
  const pixels: Pixel[] = [];
  const centerX = Math.floor(rows[0].length / 2);
  const centerY = Math.floor(rows.length / 2);
  rows.forEach((row, y) => {
    [...row].forEach((key, x) => {
      if (key !== ".") pixels.push({ x: x - centerX, y: y - centerY, color: palette[key] });
    });
  });

  return function draw(context: PixelContext, x: number, y: number, flipX = 1, flipY = 1) {
    for (const pixel of pixels) {
      context.fillStyle = pixel.color;
      context.fillRect(x + pixel.x * flipX, y + pixel.y * flipY, 1, 1);
    }
  };
}

export const skyline = sprite([
  "...a...",
  "..nn...",
  "..wna..",
  ".bnnbb.",
  "nwbbwn.",
  "nnbnnbn",
  ".nnnnn.",
], { a: "#ffa853", b: "#476281", n: "#16324a", w: "#fff08a" });

export const ship = sprite([
  "..w....",
  "..ww.n.",
  "nrrrnnn",
  ".nnnnn.",
], { n: "#153452", w: "#fff6d6", r: "#ff8646" });

const aircraft = { w: "#fff9db", n: "#213c60", a: "#ff7053", b: "#b9e0ea" };

export const jet = sprite([
  "...a.....",
  "...wn....",
  "a..bwn...",
  "wwwwwwww.",
  ".nnbwwbnn",
  "...wnn...",
  "...an....",
], aircraft);

export const climbingJet = sprite([
  "......ww.",
  ".....wwn.",
  ".a..wwn..",
  "..wwwn...",
  "..nwwwn..",
  "..wwn.wa.",
  "awwn..nn.",
  ".wan.....",
  "..nn.....",
], aircraft);

export const satellite = sprite([
  ".....w..a....",
  ".....bnw.....",
  ".nnn.nwn.....",
  "ncpcnwwb.nnn.",
  "npccnwgwncpcn",
  ".nnn.nbbnpccn",
  "......nn.nnn.",
], { n: "#102547", w: "#fffbe0", g: "#ffb452", a: "#ff8151", b: "#97b6c5", c: "#5397d6", p: "#28519a" });
