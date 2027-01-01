import * as input from "../input/main_input.js";
import * as api from "../shared/api.js";

const startButton = document.getElementById("start-button");
const upgradeModeButton = document.getElementById("upgrade-mode-button");
const settingsButton = document.getElementById("settings-button");
const highestScoreList = document.getElementById("score-list");

function setupInput() {
  startButton.addEventListener("click", input.handleStart);
  upgradeModeButton.addEventListener("click", input.handleUpgrade);
  settingsButton.addEventListener("click", input.handleSettings);
}

setupInput();

async function updateHighestScore() {
  highestScoreList.innerHTML = "";
  const scores = await api.fetchHighestScores();
  console.log("API 回傳資料：", scores);
  /*
  {
    scores: [
      {
        grid_size: 10,
        difficulties: {
          easy: 100,
          normal: 200,
          hard: 300
        }
      }
    ]
  }
   */
  for (const item of scores.scores) {
    const gridSizeElement = document.createElement("h3");
    gridSizeElement.textContent = `${item.grid_size} × ${item.grid_size}`;
    highestScoreList.appendChild(gridSizeElement);
    for (const [difficulty, score] of Object.entries(item.difficulties)) {
      const scoreElement = document.createElement("p");
      scoreElement.className = "highest-score";
      console.log("難度與分數：", difficulty, score);
      scoreElement.textContent = `${difficulty}: ${score} 分`;
      highestScoreList.appendChild(scoreElement);
    }
  }
}

async function main() {
  await updateHighestScore();
}

main();
