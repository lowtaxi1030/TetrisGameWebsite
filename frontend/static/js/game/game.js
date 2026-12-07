import { Board } from "./board.js";
import { PIECES } from "./piecePattern.js";
import { PIECE_STYLE, Piece, rotatePattern } from "./piece.js";
import * as config from "../config.js";
import * as tool from "../tool.js";

export class Game {
  constructor(rows, cols) {
    this.rows = rows;
    this.cols = cols;
    this.board = new Board(rows, cols);
    this.score = 0;
    this.pieces = [];
    this.isGameOver = false;
    this.piecesPerTurn = 3;
    this.maxPieceAttempts = 5; // 單一方塊最多抽選次數
    this.maxSetAttempts = 5; // 整組方塊最多生成次數
    this.maxSolutionCount = 100;

    const params = new URLSearchParams(window.location.search);
    this.difficultyConfig = config.DIFFICULTY_LEVELS.find(
      (level) => level.id === params.get("difficulty"),
    );

    this.generatePieces();
  }

  placePiece(pieceId, startPos) {
    if (this.isGameOver) return false;

    const currentPiece = this.pieces.find((piece) => piece.id === pieceId);
    if (!currentPiece) {
      throw new Error(`can't find a piece that id is ${pieceId}`);
    }

    if (!this.board.canPlace(startPos, currentPiece.shape)) {
      this.isGameOver = this.checkGameOver();
      return false;
    }

    this.board.place(startPos, currentPiece.shape, currentPiece.style);
    const [clearedRows, clearedCols] = this.board.clearFullLines();
    this.score +=
      currentPiece.shape.length +
      this.board.rows * clearedRows +
      this.board.cols * clearedCols;
    /*存檔做好後再加上 *this.difficultyId["multiplier"]*/
    this.pieces = this.pieces.filter((piece) => piece !== currentPiece);

    if (this.pieces.length === 0) {
      this.generatePieces();
    } else {
      this.isGameOver = this.checkGameOver();
    }
    return true;
  }

  generatePieces() {
    if (this.isGameOver) return;

    let attempts = 0;
    this.generatePieceSet();
    let solutionCount = this.countPossibleSolutions(
      this.board,
      this.pieces.map((piece) => piece.shape),
    );
    console.log(
      `初始方塊集可放置解數量：${solutionCount == 100 ? `(超過)${solutionCount}` : solutionCount}`,
    );
    while (
      solutionCount < this.difficultyConfig.minSolutions &&
      attempts < this.maxSetAttempts - 1
    ) {
      attempts++;
      this.generatePieceSet();
      solutionCount = this.countPossibleSolutions(
        this.board,
        this.pieces.map((piece) => piece.shape),
      );
      console.log(
        `第 ${attempts} 次重抽，可放置解數量：${solutionCount == 100 ? `(超過)${solutionCount}` : solutionCount}`,
      );
      console.log("最低解答數量：", this.difficultyConfig.minSolutions);
      console.log("目前解答數量：", solutionCount);
    }
    console.log(`方塊集放得下，總重抽次數：${attempts}`);
    this.isGameOver = this.checkGameOver();
    console.log("--------生成方塊集完成--------");
  }

  generatePieceSet() {
    const availablePieces = PIECES.filter(
      (piece) => this.board.rows >= piece.min_grid_size,
    );

    this.pieces = Array.from({ length: this.piecesPerTurn }, (_, id) => {
      let attempts = 0;
      let rotatedShape;
      const weights = availablePieces.map((piece) => piece.weight);
      while (attempts < this.maxPieceAttempts) {
        let selected = tool.randomChoices(availablePieces, weights, 1)[0];
        rotatedShape = rotatePattern(
          selected.shape,
          Math.floor(Math.random() * 4),
        );

        if (!this.canPlacePiece(rotatedShape)) {
          attempts++;
          console.log(`第 ${attempts} 次重抽：方塊無法放置`);
          continue;
        }

        break;
      }

      console.log(`方塊可以放置，總重抽次數：${attempts}`);
      console.log("-------------------------------------");

      return new Piece(
        id,
        rotatedShape,
        PIECE_STYLE[Math.floor(Math.random() * PIECE_STYLE.length)],
      );
    });
  }

  countPossibleSolutions(board, remainingShapes, solutionCount = { count: 0 }) {
    if (solutionCount.count >= this.difficultyConfig.maxSolutions) {
      return solutionCount.count;
    }
    if (remainingShapes.length === 0) {
      solutionCount.count++;
      return solutionCount.count;
    }
    for (let [i, shape] of remainingShapes.entries()) {
      for (let row = 0; row < board.rows; row++) {
        for (let col = 0; col < board.cols; col++) {
          const newBoard = board.simulatePlace([row, col], shape, "default");

          if (newBoard !== null) {
            // 模擬成功
            const nextRemainingShapes = remainingShapes.filter(
              (_, index) => index !== i,
            );

            this.countPossibleSolutions(
              newBoard,
              nextRemainingShapes,
              solutionCount,
            );
          }
        }
      }
    }
    return solutionCount.count;
  }

  canPlacePiece(piece) {
    return this.board.grid.some((row, rowIndex) =>
      row.some((_, colIndex) =>
        this.board.canPlace([rowIndex, colIndex], piece),
      ),
    );
  }

  checkGameOver() {
    return this.pieces.every((piece) => !this.canPlacePiece(piece.shape));
  }

  reset() {
    this.board.reset();
    this.score = 0;
    this.isGameOver = false;
    this.generatePieces();
  }
}
