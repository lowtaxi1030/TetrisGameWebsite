import * as api from "../../shared/api.js";
import { state } from "../../gameState.js";
import { draw } from "../../renderer.js";
import * as input from "../../input/normal/game_input.js";
import { Game } from "../../game/game.js";
import { loadGame } from "../../game/storage.js";

const canvas = document.getElementById("game-board");
const resetButton = document.getElementById("reset-button");
const closeInfoButton = document.getElementById("close-info");
const openInfoButton = document.getElementById("open-info");
const savedGridSize = Number(localStorage.getItem("grid_size"));
const gridSize =
  Number.isInteger(savedGridSize) && savedGridSize > 0 ? savedGridSize : 15;

function setupInputs() {
  //電腦
  canvas.addEventListener("pointerdown", input.handleMouseDown);
  canvas.addEventListener("pointermove", input.handleMouseMove);
  canvas.addEventListener("pointerup", input.handleMouseUp);
  // canvas.addEventListener("pointercancel", input.handleMouseUp);

  resetButton.addEventListener("click", input.handleResetGame);
  closeInfoButton.addEventListener("click", input.handleCloseInfo);
  openInfoButton.addEventListener("click", input.handleOpenInfo);
}

async function init() {
  const saveData = loadGame();
  setupInputs();
  state.game = new Game(gridSize, gridSize, saveData);
  document.body.dataset.difficulty = state.game.difficultyConfig.id;
  try {
    const result = await api.fetchHighestScores();
    const gridData = result.scores.find((item) => item.grid_size === gridSize);
    const difficultyScore =
      gridData?.difficulties?.[state.game.difficultyConfig.id] ?? 0;
    state.highestScore = Math.max(state.highestScore, difficultyScore ?? 0);
    state.initialHighestScore = state.highestScore;
  } catch (error) {
    console.error("取得最高分失敗：", error);
    alert("取得最高分失敗，請稍後再試！");
  }
}

let previousTime = null;
let deltaTime = 0;

function gameLoop(time) {
  if (previousTime !== null) {
    deltaTime = (time - previousTime) / 1000;
  }
  previousTime = time;
  state.game.update(deltaTime);
  draw();
  requestAnimationFrame(gameLoop);
}

init();
requestAnimationFrame(gameLoop);
