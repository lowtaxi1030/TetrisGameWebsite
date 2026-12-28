import { pieceStyle } from "../pieceStyle.js";
// import * as tool from "../shared/tool.js"

export const PIECE_STYLE = Object.keys(pieceStyle).filter(
  (key) => key !== "empty",
);

export function rotatePattern(pattern, turns = 1) {
  let rotated = [...pattern];

  for (let turn = 0; turn < turns % 4; turn++) {
    rotated = rotated.map(([row, col]) => [col, -row]);

    rotated = normalizePattern(rotated);
  }

  return rotated;
}

export function reversePatternHor(pattern) {
  let result = pattern.map(([row, col]) => [row, -col]);

  result = normalizePattern(result);

  return result;
}

export function reversePatternVer(pattern) {
  let result = pattern.map(([row, col]) => [-row, col]);

  result = normalizePattern(result);

  return result;
}

function normalizePattern(pattern) {
  const minRow = Math.min(...pattern.map(([row]) => row));
  const minCol = Math.min(...pattern.map(([, col]) => col));

  return pattern.map(([row, col]) => [row - minRow, col - minCol]);
}

/**
 * @property {string} style
 */
export class Piece {
  constructor(id, shape, style, imageRotation = 0) {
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
