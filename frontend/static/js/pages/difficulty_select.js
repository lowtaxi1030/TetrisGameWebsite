import * as config from "../shared/config.js";
import * as input from "../input/difficulty_select_input.js";

const difficultyCardsPattern = {
  extreme: {
    id: "extreme-card",
    name: "極難",
    description: "極難模式，僅有少數解法，挑戰你的極限！",
  },
  hard: {
    id: "hard-card",
    name: "困難",
    description: "困難模式，解法數量適中，適合有一定經驗的玩家！",
  },
  normal: {
    id: "normal-card",
    name: "普通",
    description: "普通模式，解法數量較多，適合新手玩家！",
  },
  easy: {
    id: "easy-card",
    name: "簡單",
    description: "簡單模式，解法數量豐富，適合所有玩家！",
  },
};

function setCardSelected(card) {
  if (!card) return;
  card.classList.add("selected");
}

function makeDifficultyCards() {
  const difficultyCardsContainer = document.getElementById(
    "difficulty-container",
  );
  for (const [difficulty, pattern] of Object.entries(difficultyCardsPattern)) {
    const difficultyConfig = config.DIFFICULTY_LEVELS.find(
      (level) => level.id === difficulty,
    );
    const card = createDifficultyCard(difficulty, pattern, difficultyConfig);
    difficultyCardsContainer.appendChild(card);
  }
}

const startButton = document.getElementById("start-button");

function createDifficultyCard(difficulty, pattern, difficultyConfig) {
  if (!difficultyConfig) {
    console.log(`找不到 ${difficulty} 難易度的資料`);
    return;
  }

  const card = document.createElement("div");
  const title = document.createElement("h3");
  const hr = document.createElement("hr")
  const description = document.createElement("p");
  const solutionCount = document.createElement("p");

  title.classList.add("difficulty-name");
  hr.classList.add("difficulty-hr");
  description.classList.add("difficulty-description");
  solutionCount.classList.add("solution-count");

  title.textContent = pattern.name;
  description.textContent = pattern.description;
  solutionCount.textContent = `最低解法數量：${difficultyConfig.minSolutions}`;

  card.appendChild(title);
  card.appendChild(hr);
  card.appendChild(description);
  card.appendChild(solutionCount);

  if (pattern.id) {
    card.id = pattern.id;
  }

  card.classList.add("difficulty-card");
  card.dataset.difficulty = difficulty;

  setCardBackgroundColor(card, difficultyConfig);

  card.addEventListener("click", (event) =>
    input.handleDifficultyCardClick(event, startButton),
  );
  return card;
}

function setCardBackgroundColor(card, difficultyConfig) {
  const bgColor = difficultyConfig.backgroundColor;
  card.style.background = `linear-gradient(135deg, ${bgColor[0]}, ${bgColor[1]})`;
}

function main() {
  startButton.addEventListener("click", input.handleStartButtonClick);
  makeDifficultyCards();
}

main();
