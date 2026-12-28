import * as config from "../shared/config.js";
import * as input from "../input/difficulty_select_input.js";
import * as api from "../shared/api.js";

const difficultyCardsPattern = {
  master: {
    id: "master-card",
    name: "大師",
    description: "大師模式，解法比極難更少，挑戰你的極限！",
  },
  extreme: {
    id: "extreme-card",
    name: "極難",
    description: "極難模式，僅有少數解法，非常具有挑戰性！",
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

function makeDifficultyCards(highestScores) {
  const difficultyCardsContainer = document.getElementById(
    "difficulty-container",
  );
  difficultyCardsContainer.innerHTML = ""; // 清空容器內容
  for (const [difficulty, pattern] of Object.entries(difficultyCardsPattern)) {
    const difficultyConfig = config.DIFFICULTY_LEVELS.find(
      (level) => level.id === difficulty,
    );
    const card = createDifficultyCard(
      difficulty,
      pattern,
      difficultyConfig,
      highestScores,
    );
    difficultyCardsContainer.appendChild(card);
  }
}

const startButton = document.getElementById("start-button");

function createDifficultyCard(
  difficulty,
  pattern,
  difficultyConfig,
  highestScores,
) {
  if (!difficultyConfig) {
    console.log(`找不到 ${difficulty} 難易度的資料`);
    return;
  }

  const card = document.createElement("div");
  const title = document.createElement("h3");
  const hr = document.createElement("hr");
  const description = document.createElement("p");
  const solutionCount = document.createElement("p");
  const highestScoreDisplay = document.createElement("p");

  title.classList.add("difficulty-name");
  hr.classList.add("difficulty-hr");
  description.classList.add("difficulty-description");
  solutionCount.classList.add("solution-count");
  highestScoreDisplay.classList.add("highest-score");

  const selectedGridSize = Number(localStorage.getItem("grid_size"));
  const gridHighestScores = highestScores.scores.find(
    (data) => data.grid_size === selectedGridSize,
  );
  const highestScore = gridHighestScores?.difficulties?.[difficulty] ?? 0;

  title.textContent = pattern.name;
  description.textContent = pattern.description;
  solutionCount.textContent = `最低解法數量：${difficultyConfig.minSolutions}`;
  highestScoreDisplay.textContent = `最高分數：${highestScore}`;

  card.appendChild(title);
  card.appendChild(hr);
  card.appendChild(description);
  card.appendChild(solutionCount);
  card.appendChild(highestScoreDisplay);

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

async function main() {
  const highestScore = await api.fetchHighestScores();
  console.log(highestScore);
  startButton.addEventListener("click", input.handleStartButtonClick);
  makeDifficultyCards(highestScore);
}

main();
