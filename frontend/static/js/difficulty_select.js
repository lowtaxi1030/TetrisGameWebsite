import * as config from "./config.js";
import * as input from "./input/difficulty_select_input.js";

function main() {
  const difficultyCards = document.getElementsByClassName("difficulty-card");
  const startButton = document.getElementById("start-button");
  for (let card of difficultyCards) {
    card.addEventListener("click", (event) => {
      input.handleDifficultyCardClick(event, startButton);
    });
  }

  startButton.addEventListener("click", input.handleStartButtonClick);
  setCardBackgroundColor();
  setCardSelected();
}

function setCardBackgroundColor() {
  const difficultyCards = document.getElementsByClassName("difficulty-card");

  for (let card of difficultyCards) {
    const difficultyConfig = config.DIFFICULTY_LEVELS.find(
      (level) => level.id === card.dataset.difficulty,
    );

    if (!difficultyConfig) {
      console.log(`找不到${card.dataset.difficulty}難易度的資料`);
      continue;
    }
    const bgColor = difficultyConfig.backgroundColor;
    card.style.background = `linear-gradient(135deg, ${bgColor[0]}, ${bgColor[1]})`;
  }
}

function setCardSelected(card) {
  card.classList.add("selected");
}

main();
