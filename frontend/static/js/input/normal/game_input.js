import { piecePositions } from "../../renderer.js";
import { state } from "../../gameState.js";
import * as api from "../../shared/api.js";
import { getPlacementPosition } from "../../placement.js";

const canvas = document.getElementById("game-board");
export function handleMouseDown(event) {
  if (state.game.isGameOver) return;

  for (const piece of piecePositions) {
    if (
      piece.position[1] < event.offsetX &&
      event.offsetX < piece.position[1] + piece.width &&
      piece.position[0] < event.offsetY &&
      event.offsetY < piece.position[0] + piece.height
    ) {
      state.selectedPieceId = piece.id;
      state.mousePos = [event.offsetX, event.offsetY];
      state.isDragging = true;

      canvas.setPointerCapture(event.pointerId);
      break;
    }
  }
}

export function handleMouseMove(event) {
  if (state.game.isGameOver || !state.isDragging) return;
  state.mousePos = [event.offsetX, event.offsetY];
}

export function handleMouseUp() {
  if (state.game.isGameOver || !state.isDragging) return;

  handlePlacePiece();
  state.isDragging = false;
  state.selectedPieceId = null;
}

const scoreDisplay = document.getElementById("score-display");

async function handlePlacePiece() {
  const pieceId = state.selectedPieceId;
  const [row, col] = getPlacementPosition();
  state.pendingPlacement = { pieceId, startPos: [row, col] };

  try {
    const placed = state.game.placePiece(pieceId, [row, col]);

    if (placed && state.game.score > state.highestScore) {
      submitHighestScore();
    }
    scoreDisplay.classList.toggle("is-highest", state.game.isNewRecord);
  } finally {
    state.pendingPlacement = null;
  }
}

async function submitHighestScore() {
  try {
    const result = await api.updateHighestScore(
      state.game.board.rows,
      state.game.difficultyConfig.id,
      state.game.score,
    );
    state.highestScore = Math.max(state.highestScore, result.highest_score);
  } catch (error) {
    console.error("更新最高分失敗：", error);
    alert("更新最高分失敗，請稍後再試！");
  }
}

export function handleResetGame() {
  state.game.reset();
  state.pendingPlacement = null;
  state.selectedPieceId = null;
  state.isDragging = false;
  state.game.isNewRecord = false;
  state.initialHighestScore = state.highestScore;
  scoreDisplay.classList.remove("is-highest");
}

const gameInfo = document.getElementById("game-info");
const openInfoButton = document.getElementById("open-info");

export function handleCloseInfo() {
  gameInfo.hidden = true;
  openInfoButton.hidden = false;
}

export function handleOpenInfo() {
  gameInfo.hidden = false;
  openInfoButton.hidden = true;
}
