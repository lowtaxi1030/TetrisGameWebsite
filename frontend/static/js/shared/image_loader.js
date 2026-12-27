import { PIECE_IMAGES_PATH } from "./config.js";

export const images = {};
for (const [name, path] of Object.entries(PIECE_IMAGES_PATH)) {
  let img = new Image(80, 80);
  img.src = path;
  images[name] = img;
}
