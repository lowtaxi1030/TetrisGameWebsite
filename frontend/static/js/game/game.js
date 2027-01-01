import { Board } from "./board.js";
import { state } from "../gameState.js";
import { PIECES } from "./piecePattern.js";
import {
  PIECE_STYLE as pieceStyleName,
  Piece,
  rotatePattern,
  reversePatternHor,
  reversePatternVer,
} from "./piece.js";
import { pieceStyle } from "../pieceStyle.js";
import * as config from "../shared/config.js";
import * as tool from "../shared/tool.js";
import * as colors from "../shared/colors.js";
import { saveGame } from "./storage.js";
import { FloatingText } from "../floating_text.js";

export class Game {
  constructor(rows, cols, saveData = null) {
    this.rows = rows;
    this.cols = cols;
    this.board = new Board(rows, cols);
    this.score = 0;
    this.pieces = [];

    this.playedTime = 0;

    this.isNewRecord = false;
    this.isGameOver = false;

    this.piecesPerTurn = 3;
    this.maxPieceAttempts = 5; // 單一方塊最多抽選次數
    this.maxSetAttempts = 8; // 整組方塊最多生成次數
    this.maxSolutionCount = 100; // 計算解法數量上限
    this.messages = [];

    this.combo = -1;
    this.roundHasClear = false;

    this.statistics = {
      // 基本數量
      totalClearedRows: 0,
      totalClearedCols: 0,
      totalPiecesPlaced: 0,
      totalClearEvents: 0,

      // 得分統計
      highestPlacementScore: 0,
      averagePlacementScore: 0,

      // 單次消除紀錄
      maxClearedLinesPerPlacement: 0,
      maxClearedRowsPerPlacement: 0,
      maxClearedColsPerPlacement: 0,

      // COMBO 與消除紀錄
      maxCombo: 0,
      maxClearCount: 0,
    };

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
      this.board.rotationGrid = this.saveData.game.board.rotationGrid.map(
        (row) => [...row],
      );

      this.score = this.saveData.game.score;
      this.pieces = this.saveData.game.pieces.map(
        (piece) =>
          new Piece(piece.id, piece.shape, piece.style, piece.imageRotation),
      );
      this.playedTime = this.saveData.game.playedTime ?? 0;

      this.isNewRecord = this.saveData.game.isNewRecord;
      this.isGameOver = this.saveData.game.isGameOver;
      this.combo = this.saveData.game.combo;
      this.roundHasClear = this.saveData.game.roundHasClear;
      this.statistics = this.saveData.game.statistics;
    } else {
      this.generatePieces();
      this.reset();
    }
  }

  update(deltaTime) {
    this.messages.forEach((message) => {
      message.update(deltaTime);
    });
    this.messages.filter((message) => !message.isExpired());
    state.game.isNewRecord = state.game.score > state.initialHighestScore;
    if (!this.isGameOver) {
      this.playedTime += deltaTime;
    }
  }

  addFloatingText(message, x, y, color, size = 24) {
    this.messages.push(
      new FloatingText(message, x, y, color, `${size}px Arial`, 30, 1.0, 3),
    );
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

    const difficultyMultiplier = this.difficultyConfig.multiplier;

    this.board.place(
      startPos,
      currentPiece.shape,
      currentPiece.style,
      currentPiece.imageRotation,
    );
    this.statistics.totalPiecesPlaced++;
    for (let [y, x] of currentPiece.shape) {
      const gridSize = config.getGridSize(state.game.board.grid);
      const actualY = startPos[0] + y;
      const actualX = startPos[1] + x;

      const displayY = (actualY + 0.25) * gridSize;
      const displayX = (actualX + 0.25) * gridSize;

      this.addFloatingText(
        `+${difficultyMultiplier}`,
        displayX,
        displayY,
        colors.white,
      );
    }
    const [clearedRows, clearedCols] = this.board.clearFullLines();

    this.statistics.totalClearedCols += clearedCols.size;
    this.statistics.totalClearedRows += clearedRows.size;

    const clearCount = clearedRows.size + clearedCols.size;

    this.statistics.maxClearedLinesPerPlacement = Math.max(
      clearCount,
      this.statistics.maxClearedLinesPerPlacement,
    );

    this.statistics.maxClearedRowsPerPlacement = Math.max(
      clearedRows.size,
      this.statistics.maxClearedRowsPerPlacement,
    );

    this.statistics.maxClearedColsPerPlacement = Math.max(
      clearedCols.size,
      this.statistics.maxClearedColsPerPlacement,
    );

    if (clearCount > 0) {
      this.roundHasClear = true;
      this.combo++;
      this.statistics.maxCombo = Math.max(this.combo, this.statistics.maxCombo);
      this.statistics.totalClearEvents++;
    }
    let hasShowedCombo = false;

    // 各種倍率計算
    const baseScore = currentPiece.shape.length;
    const multiClearMultiplier = 1 + clearCount * 0.2;
    const clearScore =
      this.board.rows * clearedRows.size + this.board.cols * clearedCols.size;
    const comboMultiplier = 1 + this.combo * 0.2;
    const finalScore = Math.round(
      (baseScore + clearScore * multiClearMultiplier * comboMultiplier) *
        difficultyMultiplier,
    );
    this.score += finalScore;
    this.statistics.highestPlacementScore = Math.max(
      this.statistics.highestPlacementScore,
      finalScore,
    );

    this.statistics.averagePlacementScore =
      this.score / this.statistics.totalPiecesPlaced;

    const gridSize = config.getGridSize(this.board.grid);
    {
      const rowScore = Math.round(
        this.board.rows *
          multiClearMultiplier *
          comboMultiplier *
          difficultyMultiplier,
      );

      const colScore = Math.round(
        this.board.cols *
          multiClearMultiplier *
          comboMultiplier *
          difficultyMultiplier,
      );

      for (const r of clearedRows) {
        const actualY = (r + 0.25) * gridSize;
        state.game.addFloatingText(
          `+${rowScore}`,
          0,
          Math.max(actualY, gridSize),
          colors.gold,
          30,
        );
        console.log(hasShowedCombo);
        if (this.combo > 1 && this.roundHasClear && !hasShowedCombo) {
          hasShowedCombo = true;
          this.addFloatingText(
            `COMBO ${this.combo}  x${comboMultiplier.toFixed(1)}`,
            gridSize,
            Math.max(actualY + gridSize, gridSize * 2),
            colors.cyan,
          );
        }
      }

      for (const c of clearedCols) {
        const actualX = (c + 0.25) * gridSize;
        state.game.addFloatingText(
          `+${colScore}`,
          actualX,
          config.BOARD_WIDTH,
          colors.gold,
          30,
        );
        if (this.combo >= 1 && this.roundHasClear && !hasShowedCombo) {
          hasShowedCombo = true;
          this.addFloatingText(
            `COMBO ${this.combo}  x${comboMultiplier.toFixed(1)}`,
            actualX + gridSize,
            config.BOARD_WIDTH + gridSize,
            colors.cyan,
          );
        }
      }
    }

    /*存檔做好後再加上 *this.difficultyId["multiplier"]*/
    this.pieces = this.pieces.filter((piece) => piece !== currentPiece);

    if (this.pieces.length === 0) {
      if (!this.roundHasClear) {
        this.combo = -1;
      }
      this.roundHasClear = false;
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
      let finalShape, imageRotation;
      const weights = availablePieces.map((piece) => piece.weight);
      let selected, style;
      while (attempts < this.maxPieceAttempts) {
        selected = tool.randomChoices(availablePieces, weights, 1)[0];
        finalShape = selected.allowRotation
          ? selected.shape
          : rotatePattern(selected.shape, Math.floor(Math.random() * 4));

        if (selected.allowFlip) {
          finalShape =
            Math.floor(Math.random() * 2) === 1
              ? finalShape
              : reversePatternHor(finalShape);

          finalShape =
            Math.floor(Math.random() * 2) === 1
              ? finalShape
              : reversePatternVer(finalShape);
        }

        style =
          pieceStyleName[Math.floor(Math.random() * pieceStyleName.length)] ??
          null;
        imageRotation = pieceStyle[style]?.image
          ? Math.floor(Math.random() * 4) * 90
          : 0;
        // console.log(imageRotation)

        if (!this.canPlacePiece(finalShape)) {
          attempts++;
          continue;
        }

        break;
      }

      return new Piece(id, finalShape, style, imageRotation);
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
    this.combo = -1;
    this.roundHasClear = false;
    this.generatePieces();
    saveGame(this);

    this.resetStatistics();
  }
  resetStatistics() {
    this.statistics = {
      // 基本數量
      totalClearedRows: 0,
      totalClearedCols: 0,
      totalPiecesPlaced: 0,
      totalClearEvents: 0,

      // 得分統計
      highestPlacementScore: 0,
      averagePlacementScore: 0,

      // 單次消除紀錄
      maxClearedLinesPerPlacement: 0,
      maxClearedRowsPerPlacement: 0,
      maxClearedColsPerPlacement: 0,

      // COMBO 與消除紀錄
      maxCombo: 0,
      maxClearCount: 0,
    };
  }
}
