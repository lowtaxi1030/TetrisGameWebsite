import * as colors from "./shared/colors.js";

export const pieceStyle = {
  // 純色
  red: {
    color: colors.red,
    borderColor: colors.purple,
    image: null,
  },
  orange: {
    color: colors.orange,
    borderColor: colors.green,
    image: null,
  },
  yellow: {
    color: colors.yellow,
    borderColor: colors.gray,
    image: null,
  },
  lightGreen: {
    color: colors.lightGreen,
    borderColor: colors.black,
    image: null,
  },
  cyan: { color: colors.cyan, borderColor: colors.darkPurple, image: null },
  blue: { color: [41, 121, 255], borderColor: [144, 202, 249], image: null },
  purple: { color: colors.violet, borderColor: colors.lavender, image: null },
  teal: { color: colors.teal, borderColor: colors.lightTeal, image: null },
  coral: { color: colors.coral, borderColor: colors.lightCoral, image: null },
  indigo: {
    color: colors.indigo,
    borderColor: colors.lightIndigo,
    image: null,
  },
  pink: { color: [173, 20, 87], borderColor: colors.lightRose, image: null },
  gold: { color: [255, 160, 0], borderColor: [255, 224, 130], image: null },

  // 圖片
  stripes: { color: colors.black, borderColor: colors.white, image: "stripes" },
  x: {color: colors.black, borderColor: colors.gray, image: "x" },

  redSpiral: {
    color: colors.red,
    borderColor: colors.darkRed,
    image: "redSpiral",
  },
  orangeSpiral: {
    color: colors.orange,
    borderColor: colors.darkBrown,
    image: "orangeSpiral",
  },
  yellowSpiral: {
    color: colors.yellow,
    borderColor: colors.brown,
    image: "yellowSpiral",
  },
  lightGreenSpiral: {
    color: colors.lightGreen,
    borderColor: colors.darkGreen,
    image: "lightGreenSpiral",
  },
  cyanSpiral: {
    color: colors.cyan,
    borderColor: colors.coral,
    image: "cyanSpiral",
  },
  blueSpiral: {
    color: colors.blue,
    borderColor: colors.red,
    image: "blueSpiral",
  },
  purpleSpiral: {
    color: colors.purple,
    borderColor: colors.indigo,
    image: "purpleSpiral",
  },
  pinkSpiral: {
    color: colors.pink,
    borderColor: colors.cyan,
    image: "pinkSpiral",
  },

  // 預設
  default: {
    color: colors.white,
    borderColor: colors.gold,
    image: null,
  },

  // 空
  empty: {
    color: [20, 0, 50],
    borderColor: colors.white,
    image: null,
  },
};
