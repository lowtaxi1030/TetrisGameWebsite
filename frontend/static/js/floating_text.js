import * as config from "./shared/config.js"

/**
 * @param {string} message
 * @param {number} startX
 * @param {number} startY
 * @param {string} color
 * @param {string} fontStyle
 * @param {number} [speed=50]
 * @param {number} [opacity=1.0]
 * @param {number} [duration=1]
 * Ex.
 *  設定值	                      效果
 *  """16px Arial"""	            一般文字
 *  """bold 24px Arial"""	        粗體文字
 *  """italic 20px Arial"""	      斜體文字
 *  """bold italic 32px Arial"""	粗斜體文字
 */
export class FloatingText {
  constructor(
    message,
    startX,
    startY,
    color,
    fontStyle,
    speed = 20, // px
    opacity = 1.0,
    duration = 1,
  ) {
    this.text = message;
    this.x = startX;
    this.y = startY;
    this.color = color;
    this.fontStyle = fontStyle;
    this.speed = speed;
    this.opacity = opacity;
    this.duration = duration;
    this.elapsed = 0;
  }

  update(deltaTime) {
    this.y -= this.speed * deltaTime;
    this.elapsed += deltaTime;
    this.opacity = Math.max(0, 1 - this.elapsed / this.duration);
  }

  /**
   * 繪製往上(下)飄的文字
   * @param {CanvasRenderingContext2D} ctx - Canvas 的 2D 繪圖環境
   */
  draw(ctx) {
    ctx.save();
    // ctx.textAlign = "center";
    // ctx.textBaseline = "middle";
    ctx.font = this.fontStyle;
    ctx.fillStyle = config.arrayToRGB(this.color);
    ctx.globalAlpha = this.opacity;
    ctx.fillText(this.text, this.x + config.getOffsetX(), this.y);
    ctx.restore();
  }

  isExpired() {
    return this.elapsed >= this.duration;
  }
}
