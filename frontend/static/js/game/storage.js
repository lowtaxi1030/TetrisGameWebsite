// import * as config from "../shared/config.js";

export function saveGame(game) {
  // 可能需要在game外面再包一層grid_size
  const saveData = {
    version: 1,

    game: {
      board: {
        rows: game.board.rows,
        cols: game.board.cols,
        grid: game.board.grid,
        rotationGrid: game.board.rotationGrid,
      },
      score: game.score,
      pieces: game.pieces,
      isNewRecord: game.isNewRecord,
      isGameOver: game.isGameOver,
      combo: game.combo,
      roundHasClear: game.roundHasClear,
      playedTime: game.playedTime,
      statistics: game.statistics,
    },

    settings: {
      difficulty: game.difficultyConfig.id,
    },
  };

  localStorage.setItem("tetrisGame", JSON.stringify(saveData));
}

export function loadGame() {
  const saveData = JSON.parse(localStorage.getItem("tetrisGame"));

  return saveData ?? null;
}
