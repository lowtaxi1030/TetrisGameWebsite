import * as config from "../shared/config.js";
import * as colors from "../shared/colors.js";
import * as input from "../input/grid_size_select_input.js";
// import * as api from "../shared/api.js";

const gridSizeList = document.getElementById("grid-size-list");

const sizes = [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 22, 24, 25, 26, 27, 28, 30];

function makeCard(size) {
  const card = document.createElement("div");
  card.className = "grid-size-card";
  card.innerHTML = `
	<h3>${size} × ${size} </h3>
	<canvas></canvas>
	<button data-grid-size="${size}" class="select-button button2">選擇</button>
	`;
  const canvas = card.querySelector("canvas");
  drawGridPreview(canvas, size);

  const selectButton = card.querySelector("button");
  selectButton.addEventListener("click", input.handleSelectCard);

  return card;
}

function drawGridPreview(canvas, size) {
  // 繪製棋盤
  const ctx = canvas.getContext("2d");
  const canvasHeight = 150;
  const canvasWidth = 150;
  canvas.height = canvasHeight;
  canvas.width = canvasWidth;
  const rowCellSize = canvasHeight / size;
  const columnCellSize = canvasWidth / size;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      ctx.save();
      ctx.strokeStyle = config.arrayToRGB(colors.white);
      const y = r * rowCellSize;
      const x = c * columnCellSize;
      ctx.strokeRect(x, y, columnCellSize, rowCellSize);
      ctx.restore();
    }
  }
}

async function makeCardList() {
  gridSizeList.innerHTML = "";
  for (const size of sizes) {
    gridSizeList.appendChild(makeCard(size));
  }
}

makeCardList();
