export const BOARD_WIDTH = 350;
export const CANVAS_WIDTH = 520;
export const CANVAS_HEIGHT = 580;

export function getOffsetX() {
  return Math.floor((CANVAS_WIDTH - BOARD_WIDTH) / 2);
}

export function getGridSize(grid) {
  return Math.floor(BOARD_WIDTH / grid[0].length);
}

export function getPiecesCenterY(grid) {
  const gridSize = getGridSize(grid);
  const boardHeight = grid.length * gridSize;

  // 計算棋盤下方可用空間的中心
  const leftSpace = CANVAS_HEIGHT - boardHeight;
  return boardHeight + leftSpace / 2;
}

export function getPieceSize(piece, gridSize) {
  const pieceWidth =
    (Math.max(...piece.shape.map((pos) => pos[1])) + 1) * gridSize;
  const pieceHeight =
    Math.max(...piece.shape.map((pos) => pos[0] + 1)) * gridSize;
  return [pieceWidth, pieceHeight];
}

export function arrayToRGB(color) {
  return `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
}

export const DIFFICULTY_LEVELS = [
  {
    id: "master",
    name: "大師",
    minSolutions: 1,
    maxSolutions: 30,
    multiplier: 1.8,
    backgroundColor: ["#410687", "#b3a700"],
    description: "極難模式，僅有少數解法，挑戰你的極限！",
  },
  {
    id: "extreme",
    name: "極難",
    minSolutions: 5,
    maxSolutions: 60,
    multiplier: 1.5,
    backgroundColor: ["#a50000", "#73015e"],
    description: "極難模式，僅有少數解法，挑戰你的極限！",
  },
  {
    id: "hard",
    name: "困難",
    minSolutions: 20,
    maxSolutions: 99,
    multiplier: 1.2,
    backgroundColor: ["#fe7119", "#be8c00"],
    description: "困難模式，解法數量適中，適合有一定經驗的玩家！",
  },
  {
    id: "normal",
    name: "普通",
    minSolutions: 40,
    maxSolutions: null,
    multiplier: 1.0,
    backgroundColor: ["#005ca7", "#040a82"],
    description: "普通模式，解法數量較多，適合新手玩家！",
  },
  {
    id: "easy",
    name: "簡單",
    minSolutions: 70,
    maxSolutions: null,
    multiplier: 0.8,
    backgroundColor: ["#0fbf15", "#055a08"],
    description: "簡單模式，解法數量豐富，適合所有玩家！",
  },
];

export const DIFFICULTY_RANK = {
  easy: 1,
  normal: 2,
  hard: 3,
  extreme: 4,
  master: 5,
};

export const PIECE_IMAGES_PATH = {
  stripes: "/static/assets/images/block_imgs/stripes.png",
  x: "/static/assets/images/block_imgs/x.png",
  eyes: "/static/assets/images/block_imgs/eyes.png",

  redSpiral: "/static/assets/images/block_imgs/red_spiral.png",
  orangeSpiral: "/static/assets/images/block_imgs/orange_spiral.png",
  yellowSpiral: "/static/assets/images/block_imgs/yellow_spiral.png",
  lightGreenSpiral: "/static/assets/images/block_imgs/light_green_spiral.png",
  cyanSpiral: "/static/assets/images/block_imgs/cyan_spiral.png",
  blueSpiral: "/static/assets/images/block_imgs/blue_spiral.png",
  purpleSpiral: "/static/assets/images/block_imgs/purple_spiral.png",
  pinkSpiral: "/static/assets/images/block_imgs/pink_spiral.png",
  rainbow: "/static/assets/images/block_imgs/rainbow.png",
};
