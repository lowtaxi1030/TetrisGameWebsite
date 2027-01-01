export let selectedDifficulty = null;

export function handleDifficultyCardClick(event, startButton) {
  const card = event.currentTarget;
  if (selectedDifficulty) {
    selectedDifficulty.classList.remove("selected");
  }
  card.classList.add("selected");
  selectedDifficulty = card;
  startButton.disabled = false;
  document.body.dataset.difficulty = card.dataset.difficulty;
}

export function handleStartButtonClick() {
  if (selectedDifficulty) {
    const difficulty = selectedDifficulty.dataset.difficulty;
    window.location.href = `/normal/game?difficulty=${difficulty}`;
  }
}
