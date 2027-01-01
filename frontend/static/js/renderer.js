import * as config from "./shared/config.js";
import { state } from "./gameState.js";
import { isValidPlacement } from "./placement.js";
import { getPlacementPosition } from "./placement.js";
import { pieceStyle } from "./pieceStyle.js";
import * as tool from "./shared/tool.js";
import { images } from "./shared/image_loader.js";

const canvas = document.getElementById("game-board");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

// px
canvas.width = config.CANVAS_WIDTH;
canvas.height = config.CANVAS_HEIGHT;

function convertPos(pos, origin) {
  return [pos[0] - origin[0], pos[1] - origin[1]];
}

function convertPoses(poses, origin) {
  let newPoses = [];
  for (let i = 0; i < poses.length; i++) {
    newPoses.push(convertPos(poses[i], origin));
  }
  return newPoses;
}

function rotateRect(x, y, width, height, angle) {
  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  ctx.rotate(angle);
  ctx.fillRect(-width / 2, -height / 2, width, height);
  ctx.restore();
}

function rotateShape(startPos, poses, angle) {
  ctx.save();
  ctx.translate(startPos[0], startPos[1]);
  ctx.rotate(angle);
  drawShape([0, 0], convertPoses(poses, startPos));
  // ctx.fillRect(-width / 2, -height / 2, width, height);
  ctx.restore();
}

function drawShape(startPos, poses) {
  ctx.beginPath();
  ctx.moveTo(startPos[0], startPos[1]);
  for (let i = 0; i < poses.length; i++) {
    let thisPos = poses[i];
    ctx.lineTo(thisPos[0], thisPos[1]);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
}

export function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  displayHighestScore();
  displayScore();
  drawBoard(state.game.board, config.getGridSize(state.game.board.grid));
  drawPendingPlacement();
  drawPlacementHint();
  drawBottomPanel();
  drawPieces(state.game.pieces);
  drawPreview(state.game.pieces);

  drawGameOver();

  drawGameInfo();

  state.game.messages.forEach((message) => {
    message.draw(ctx);
  });
}

const highestScoreDisplay = document.getElementById("highest-score");
let lastHighestScore = null;
function displayHighestScore() {
  if (state.highestScore !== lastHighestScore) {
    highestScoreDisplay.textContent = `最高分數：${state.highestScore}`;
    lastHighestScore = state.highestScore;
  }
}

const scoreDisplay = document.getElementById("score-display");
let lastScore = null;
function displayScore() {
  if (state.game.score !== lastScore) {
    scoreDisplay.textContent = `分數：${state.game.score}`;
    lastScore = state.game.score;
  }
}

/**
 * 繪製整個遊戲棋盤。
 *
 * @param {Board} board - Board類別
 * @param {number} gridSize - 單一格子的大小，單位 px
 */
function drawBoard(board, gridSize) {
  for (let r = 0; r < board.grid.length; r++) {
    for (let c = 0; c < board.grid[r].length; c++) {
      let y = r * gridSize;
      let x = c * gridSize + config.getOffsetX();
      const style = pieceStyle[board.grid[r][c]] ?? pieceStyle.empty;
      const image = images[style.image] ?? null;
      const rotation = board.rotationGrid[r][c];
      drawCell(
        [y, x],
        gridSize,
        style.color,
        style.borderColor,
        1.0,
        image,
        rotation,
      );
    }
  }
}

/**
 * 繪製單一格子。
 *
 * @param {number[]} startPos - [y, x]，網頁座標，單位 px
 * @param {number} gridSize - 格子的寬度與高度，單位 px
 * @param {number[]} gridColor - [R, G, B]，每個值為 0～255
 */
function drawCell(
  startPos,
  gridSize,
  gridColor,
  borderColor = null,
  alpha = 1.0,
  image = null,
  imageRotation = 0,
  overlayColor = null,
) {
  // console.log("圖片旋轉角度：", imageRotation);
  ctx.save();
  ctx.globalAlpha = alpha;

  const rect = [startPos[1], startPos[0], gridSize, gridSize];
  if (image && image.complete && image.naturalWidth > 0) {
    ctx.translate(startPos[1] + gridSize / 2, startPos[0] + gridSize / 2);
    ctx.rotate((Math.PI / 180) * imageRotation);

    ctx.drawImage(image, -(gridSize / 2), -(gridSize / 2), gridSize, gridSize);
    // 顏色覆蓋
    if (overlayColor !== null) {
      ctx.fillStyle = config.arrayToRGB(overlayColor);
      ctx.globalAlpha = alpha * 0.7;
      ctx.fillRect(-gridSize / 2, -gridSize / 2, gridSize, gridSize);
    }
  } else {
    ctx.fillStyle = config.arrayToRGB(gridColor);
    ctx.fillRect(...rect);
  }

  if (borderColor !== null) {
    ctx.strokeStyle = config.arrayToRGB(borderColor);
    if (image && image.complete && image.naturalWidth > 0) {
      ctx.strokeRect(-(gridSize / 2), -(gridSize / 2), gridSize, gridSize);
    } else {
      ctx.strokeRect(...rect);
    }
  }
  ctx.restore();
}

function drawPendingPlacement() {
  if (!state.pendingPlacement) return;

  const { pieceId, startPos } = state.pendingPlacement;

  const piece = state.game.pieces.find((p) => p.id === pieceId);
  if (!piece) return;

  drawPiece(
    piece,
    [
      startPos[0] * config.getGridSize(state.game.board.grid),
      config.getOffsetX() +
        startPos[1] * config.getGridSize(state.game.board.grid),
    ],
    config.getGridSize(state.game.board.grid),
    0.5,
  );
}

function drawPlacementHint() {
  let placementHint = null;
  if (!state.isDragging) {
    return;
  }

  const pieceData = state.game.pieces.find(
    (p) => p.id === state.selectedPieceId,
  );
  const [y, x] = getPlacementPosition();
  placementHint = {
    position: [y, x + config.getOffsetX()],
    isValid: isValidPlacement(state.game.board.grid, pieceData, [y, x]),
  };

  const hintColor = placementHint.isValid ? [0, 255, 0] : [255, 0, 0];
  const gridSize = config.getGridSize(state.game.board.grid);
  drawPiece(
    pieceData,
    [y * gridSize, x * gridSize + config.getOffsetX()],
    gridSize,
    0.4,
    hintColor,
  );
}

function drawBottomPanel() {
  ctx.save();
  ctx.beginPath();

  const x = 0;
  const y = config.CANVAS_HEIGHT - 220;
  const width = config.CANVAS_WIDTH;
  const height = 210;

  ctx.roundRect(x, y, width, height, 20);

  let gradient = ctx.createLinearGradient(x, y, x + width, y);
  gradient.addColorStop(0, "rgba(25, 5, 55, 0.9)");
  gradient.addColorStop(1, "rgba(65, 15, 85, 0.9)");
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.strokeStyle = "#7048a8";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

export let piecePositions = [];

function drawPieces(pieces) {
  piecePositions = [];
  let pieceSize = tool.clamp(
    15,
    35,
    config.getGridSize(state.game.board.grid) * 0.8,
  );
  const areaWidth = canvas.width / pieces.length;
  for (let i = 0; i < pieces.length; i++) {
    let isBeingDrag =
      state.isDragging && pieces[i].id === state.selectedPieceId;
    const [pieceWidth, pieceHeight] = config.getPieceSize(pieces[i], pieceSize);
    let y = config.getPiecesCenterY(state.game.board.grid) - pieceHeight / 2;
    let x = i * areaWidth + (areaWidth - pieceWidth) / 2;
    let startPos = [y, x];
    piecePositions.push({
      id: pieces[i].id,
      position: startPos,
      width: pieceWidth,
      height: pieceHeight,
    });
    drawPiece(pieces[i], startPos, pieceSize, isBeingDrag ? 0.4 : 1.0);
  }
}

function drawPiece(
  piece,
  startPos,
  gridSize,
  alpha = 1.0,
  gridColor = null,
  borderColor = null,
) {
  const style = pieceStyle[piece.style] ?? pieceStyle.default;
  const image = images[style.image] ?? null;
  for (let i = 0; i < piece.shape.length; i++) {
    let pos = piece.shape[i];
    const y = startPos[0] + pos[0] * gridSize;
    const x = startPos[1] + pos[1] * gridSize;
    drawCell(
      [y, x],
      gridSize,
      gridColor ?? style.color,
      borderColor ?? style.borderColor,
      alpha,
      image,
      piece.imageRotation,
      gridColor,
    );
  }
}

function drawPreview(pieces) {
  if (state.isDragging) {
    const pieceData = pieces.find((p) => p.id === state.selectedPieceId);

    const piecePosition = piecePositions.find(
      (p) => p.id === state.selectedPieceId,
    );
    const [pieceWidth, pieceHeight] = [
      piecePosition.width,
      piecePosition.height,
    ];
    drawPiece(
      pieceData,
      [state.mousePos[1] - pieceHeight / 2, state.mousePos[0] - pieceWidth / 2],
      config.getGridSize(state.game.board.grid),
    );
  }
}

const gameOverElement = document.getElementById("game-over");
function drawGameOver() {
  gameOverElement.style.display = state.game.isGameOver ? "flex" : "none";
}

const infoCanvas = document.getElementById("info-board");
const infoCtx = infoCanvas.getContext("2d");
function drawGameInfo() {
  infoCtx.save();
  // 畫背景
  {
    infoCanvas.width = 350;
    infoCanvas.height = 795;

    infoCtx.beginPath();
    let gradient = infoCtx.createLinearGradient(
      0,
      0,
      infoCanvas.width,
      infoCanvas.height,
    );
    gradient.addColorStop(0, "rgba(25, 5, 55, 0.9)");
    gradient.addColorStop(1, "rgba(65, 15, 85, 0.9)");
    infoCtx.fillStyle = gradient;

    infoCtx.roundRect(0, 0, infoCanvas.width, infoCanvas.height, 20);
    infoCtx.fill();
  }

  infoCtx.fillStyle = "#ffffff";
  infoCtx.textAlign = "center";
  infoCtx.textBaseline = "middle";
  tool.showTextWithCtx(
    infoCtx,
    [
      { text: "本次遊玩數據", font: "bold 38px Arial", lineGap: 30 },
      "", // 相當於多換一行
      { text: "遊戲資訊", font: "30px Arial" },
      {
        textes: [
          `難度: ${state.game.difficultyConfig.id}`,
          `遊玩時間: ${Math.floor(state.game.playedTime / 60)}:${String(Math.floor(state.game.playedTime % 60)).padStart(2, "0")}`,
          `目前${state.game.isNewRecord ? "已破紀錄" : "未破紀錄"}`,
          "",
        ],
        font: "24px Arial",
      },
      {
        text: "COMBO 紀錄",
        font: "30px Arial",
      },
      {
        textes: [
          `目前 COMBO 次數: ${state.game.combo === -1 ? "No combo" : state.game.combo}`,
          `最高 COMBO 次數: ${state.game.statistics.maxCombo}`,
          "",
        ],
        font: "24px Arial",
      },
      {
        text: "消除統計",
        font: "30px Arial",
      },
      {
        textes: [
          `總放置方塊量: ${state.game.statistics.totalPiecesPlaced}`,
          `總消除橫排量: ${state.game.statistics.totalClearedRows}`,
          `總消除直排量: ${state.game.statistics.totalClearedCols}`,
          "",
          `一次放置最高消除排數: ${state.game.statistics.maxClearedLinesPerPlacement}`,
          `一次放置最高消除橫排量: ${state.game.statistics.maxClearedRowsPerPlacement}`,
          `一次放置最高消除直排量: ${state.game.statistics.maxClearedColsPerPlacement}`,
          "",
          `單次放置最高分數: ${state.game.statistics.highestPlacementScore}`,
          `單次放置平均分數: ${Math.round(state.game.statistics.averagePlacementScore * 100) / 100}`,
        ],
        font: "24px Arial",
      },
    ],
    infoCanvas.width / 2,
    40,
  );
  infoCtx.restore();
}
