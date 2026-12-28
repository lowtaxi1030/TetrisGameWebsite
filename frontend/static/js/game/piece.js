import { pieceStyle } from "../pieceStyle.js";

export const PIECE_STYLE = Object.keys(pieceStyle).filter(
  (key) => key !== "empty",
);

export function rotatePattern(pattern, turns = 1) {
  let rotated = [...pattern];

  for (let turn = 0; turn < turns % 4; turn++) {
    rotated = rotated.map(([row, col]) => [col, -row]);

    const minRow = Math.min(...rotated.map(([row]) => row));
    const minCol = Math.min(...rotated.map(([, col]) => col));

    rotated = rotated.map(([row, col]) => [row - minRow, col - minCol]);
  }

  return rotated;
}
/**
 * @property {string} style
 */
export class Piece {
  constructor(id, shape, style, imageRotation=0) {
    this.id = id;
    this.shape = shape;
    this.style = style;
    this.imageRotation = imageRotation;
  }

  toDict() {
    return {
      id: this.id,
      shape: this.shape,
      style: this.style,
      imageRotation: this.imageRotation,
    };
  }
}
