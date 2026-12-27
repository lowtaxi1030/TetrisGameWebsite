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

// let frameCount = 0;

// const timings = {
//   drawBoard: 0,
//   drawPendingPlacement: 0,
//   drawPlacementHint: 0,
//   drawPieces: 0,
//   drawPreview: 0,
//   total: 0,
// };

// let previousFrameTime = null;
// let frameIntervalTotal = 0;
// let frameIntervalCount = 0;

export function draw() {
  // const currentFrameTime = performance.now();

  // if (previousFrameTime !== null) {
  //   frameIntervalTotal += currentFrameTime - previousFrameTime;
  //   frameIntervalCount++;
  // }

  // previousFrameTime = currentFrameTime;

  // const frameStart = performance.now();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  displayHighestScore();
  displayScore();

  // let start = performance.now();
  drawBoard(state.game.board.grid, config.getGridSize(state.game.board.grid));
  // timings.drawBoard += performance.now() - start;

  // start = performance.now();
  drawPendingPlacement();
  // timings.drawPendingPlacement += performance.now() - start;

  // start = performance.now();
  drawPlacementHint();
  // timings.drawPlacementHint += performance.now() - start;

  // start = performance.now();
  drawPieces(state.game.pieces);
  // timings.drawPieces += performance.now() - start;

  // start = performance.now();
  drawPreview(state.game.pieces);
  // timings.drawPreview += performance.now() - start;

  drawGameOver();

  // timings.total += performance.now() - frameStart;
  // frameCount++;

  // if (frameCount >= 60) {
  //   console.table({
  //     "平均耗時 (ms)": Object.fromEntries(
  //       Object.entries(timings).map(([key, value]) => [
  //         key,
  //         (value / frameCount).toFixed(3),
  //       ]),
  //     ),
  //   });

  //   console.log("平均 FPS:", (1000 / (timings.total / frameCount)).toFixed(2));

  //   frameCount = 0;
  //   Object.keys(timings).forEach((key) => {
  //     timings[key] = 0;
  //   });

  //   console.log(
  //     "實際平均 FPS：",
  //     (1000 / (frameIntervalTotal / frameIntervalCount)).toFixed(2),
  //   );

  //   frameIntervalTotal = 0;
  //   frameIntervalCount = 0;
  // }

  requestAnimationFrame(draw);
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
 * @param {(Array<number[] | null>)[]} grid - 棋盤的二維陣列
 * @param {number} gridSize - 單一格子的大小，單位 px
 */
function drawBoard(grid, gridSize) {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      let y = r * gridSize;
      let x = c * gridSize + config.getOffsetX();
      const style = pieceStyle[grid[r][c]] ?? pieceStyle.empty;
      const image = images[style.image] ?? null;
      drawCell([y, x], gridSize, style.color, style.borderColor, 1.0, image);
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
) {
  ctx.globalAlpha = alpha;

  const rect = [startPos[1], startPos[0], gridSize, gridSize];
  if (image && image.complete && image.naturalWidth > 0) {
    ctx.drawImage(image, ...rect);
  } else {
    ctx.fillStyle = config.arrayToRGB(gridColor);
    ctx.fillRect(...rect);
  }

  if (borderColor !== null) {
    ctx.strokeStyle = config.arrayToRGB(borderColor);
    ctx.strokeRect(...rect);
  }
  ctx.globalAlpha = 1.0;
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
