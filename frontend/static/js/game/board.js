// import { state } from "../gameState.js";
// import * as config from "../shared/config.js";
// import * as colors from "../shared/colors.js";

export class Board {
  constructor(rows, cols) {
    this.rows = rows;
    this.cols = cols;
    this.grid = [];
    this.rotationGrid = [];
    this.reset();
  }

  checkBounds(row, col, throwOnError = true) {
    const inBounds = row >= 0 && row < this.rows && col >= 0 && col < this.cols;
    if (!inBounds && throwOnError) {
      throw new RangeError("Cell position out of range");
    }
    return inBounds;
  }

  getCell(row, col) {
    this.checkBounds(row, col);
    return this.grid[row][col];
  }

  setCell(row, col, styleValue, rotationValue) {
    this.checkBounds(row, col);
    this.grid[row][col] = styleValue;
    this.rotationGrid[row][col] = rotationValue;
  }

  canPlace([startRow, startCol], shape) {
    return shape.every(([row, col]) => {
      const targetRow = startRow + row;
      const targetCol = startCol + col;
      return (
        this.checkBounds(targetRow, targetCol, false) &&
        this.grid[targetRow][targetCol] === null
      );
    });
  }

  place(startPos, shape, styleName, imageRotation) {
    if (!this.canPlace(startPos, shape)) {
      throw new Error("Cannot place shape at the specified position");
    }

    for (const [row, col] of shape) {
      this.setCell(startPos[0] + row, startPos[1] + col, styleName, imageRotation);
    }
  }

  clearFullLines() {
    const fullRows = new Set(
      this.grid.flatMap((row, index) =>
        row.every((cell) => cell !== null) ? [index] : [],
      ),
    );
    const fullCols = new Set(
      Array.from({ length: this.cols }, (_, col) => col).filter((col) =>
        this.grid.every((row) => row[col] !== null),
      ),
    );

    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        if (fullRows.has(row) || fullCols.has(col)) {
          this.setCell(row, col, null, 0);
        }
      }
    }

    return [fullRows, fullCols];
  }

  isFull() {
    return this.grid.every((row) => row.every((cell) => cell !== null));
  }

  reset() {
    this.grid = Array.from({ length: this.rows }, () =>
      Array(this.cols).fill(null),
    );
    this.rotationGrid = Array.from({ length: this.rows }, () =>
      Array(this.cols).fill(0),
    );
  }

  clone() {
    const newBoard = new Board(this.rows, this.cols);
    newBoard.grid = this.grid.map((row) => [...row]);
    newBoard.rotationGrid = this.rotationGrid.map((row) => [...row]);
    return newBoard;
  }

  simulatePlace(startPos, shape, styleName) {
    const newBoard = this.clone();
    if (!newBoard.canPlace(startPos, shape)) {
      return null;
    }

    newBoard.place(startPos, shape, styleName);
    newBoard.clearFullLines();
    return newBoard;
  }
}
