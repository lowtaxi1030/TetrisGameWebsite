import { Board } from "./board.js";
import { PIECES } from "./piecePattern.js";
import { PIECE_STYLE, Piece, rotatePattern } from "./piece.js";
import * as config from "../shared/config.js";
import * as tool from "../shared/tool.js";
import { saveGame } from "./storage.js";

export class Game {
  constructor(rows, cols, saveData = null) {
    this.rows = rows;
    this.cols = cols;
    this.board = new Board(rows, cols);
    this.score = 0;
    this.pieces = [];
    this.isNewRecord = false;
    this.isGameOver = false;
    this.piecesPerTurn = 3;
    this.maxPieceAttempts = 5; // 單一方塊最多抽選次數
    this.maxSetAttempts = 8; // 整組方塊最多生成次數
    this.maxSolutionCount = 100; // 計算解法數量上限

    const params = new URLSearchParams(window.location.search);

    this.difficultyConfig = config.DIFFICULTY_LEVELS.find(
      (level) => level.id === params.get("difficulty"),
    );

    this.saveData = saveData;
    if (
      this.saveData &&
      this.board.rows === this.saveData.game.board.rows &&
      this.board.cols === this.saveData.game.board.cols &&
      this.difficultyConfig.id === this.saveData.settings.difficulty
    ) {
      this.board = new Board(
        this.saveData.game.board.rows,
        this.saveData.game.board.cols,
      );
      this.board.grid = this.saveData.game.board.grid.map((row) => [...row]);
      this.score = this.saveData.game.score;
      this.pieces = this.saveData.game.pieces.map(
        (piece) => new Piece(piece.id, piece.shape, piece.style),
      );
      this.isNewRecord = this.saveData.game.isNewRecord;
      this.isGameOver = this.saveData.game.isGameOver;
    } else {
      this.generatePieces();
      this.reset();
    }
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
    saveGame(this);
    return true;
  }

  generatePieces() {
    // console.log("生成方塊時的難度：", this.difficultyConfig.id);
    if (this.isGameOver) return;

    this.generatePieceSet();
    let solutionCount = this.countPossibleSolutions(
      this.board,
      this.pieces.map((piece) => piece.shape),
    );
    console.log(
      `===== 方塊生成開始 =====\n
      難度：${this.difficultyConfig.name}\n
      目標解答數量：${this.difficultyConfig.minSolutions}~${this.difficultyConfig.maxSolutions}\n
      第 0 組：找到 ${solutionCount} 個解答\n\n`,
    );
    let attempts = 0;
    while (
      (solutionCount < this.difficultyConfig.minSolutions ||
        (this.difficultyConfig.maxSolutions !== null &&
          solutionCount > this.difficultyConfig.maxSolutions)) &&
      attempts < this.maxSetAttempts - 1
    ) {
      this.generatePieceSet();
      solutionCount = this.countPossibleSolutions(
        this.board,
        this.pieces.map((piece) => piece.shape),
      );
      let reason =
        solutionCount < this.difficultyConfig.minSolutions
          ? "原因：解答數量不足"
          : solutionCount > this.difficultyConfig.maxSolutions
            ? "原因：解答數量過多"
            : null;
      if (solutionCount !== 0) {
        attempts++;
      } else {
        reason = "原因：一個解答都沒有，重新生成方塊集(不算次數)";
      }

      console.log(
        `第 ${attempts} 次重抽：找到 ${solutionCount} 個解答`,
        reason ?? "結果：符合難度",
      );
    }
    this.isGameOver = this.checkGameOver();
    console.log("--------生成方塊集完成--------");
  }

  getAvailablePieces() {
    return PIECES.filter((piece) => {
      // 棋盤大小
      const fitsBoard =
        this.board.rows >= piece.min_grid_size &&
        this.board.cols >= piece.min_grid_size;

      // 是否啟用
      const isEnabled = piece.enabled;

      // 遊戲難度是否符合
      const meetsDifficulty =
        config.DIFFICULTY_RANK[this.difficultyConfig.id] >=
        piece.minGameDifficulty;

      return fitsBoard && isEnabled && meetsDifficulty;
    });
  }

  generatePieceSet() {
    const availablePieces = this.getAvailablePieces();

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
          continue;
        }

        break;
      }

      return new Piece(
        id,
        rotatedShape,
        PIECE_STYLE[Math.floor(Math.random() * PIECE_STYLE.length)],
      );
    });
  }

  countPossibleSolutions(board, remainingShapes, solutionCount = { count: 0 }) {
    if (solutionCount.count >= this.maxSolutionCount) {
      return solutionCount.count;
    }
    if (remainingShapes.length === 0) {
      solutionCount.count++;
      return solutionCount.count;
    }
    for (let [i, shape] of remainingShapes.entries()) {
      if (solutionCount.count >= this.maxSolutionCount) {
        return solutionCount.count;
      }
      for (let row = 0; row < board.rows; row++) {
        if (solutionCount.count >= this.maxSolutionCount) {
          return solutionCount.count;
        }
        for (let col = 0; col < board.cols; col++) {
          if (solutionCount.count >= this.maxSolutionCount) {
            return solutionCount.count;
          }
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
    this.isNewRecord = false;
    this.isGameOver = false;
    this.generatePieces();
    saveGame(this);
  }
}
