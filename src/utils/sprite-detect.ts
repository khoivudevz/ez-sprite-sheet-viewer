export interface SpriteDetectResult {
  frameWidth: number
  frameHeight: number
  rows: number
  cols: number
}

// Common power-of-two frame sizes used in sprite sheets
const COMMON_SIZES = [8, 16, 24, 32, 48, 64, 80, 96, 128, 192, 256, 512]

/**
 * Find the largest power-of-two (or common) divisor that divides `dimension`
 * and results in a reasonable number of frames (between 1 and 64).
 */
function guessFrameSize(dimension: number): number {
  // Try from largest to smallest preferred size
  for (let i = COMMON_SIZES.length - 1; i >= 0; i--) {
    const size = COMMON_SIZES[i]
    if (dimension % size === 0) {
      const count = dimension / size
      if (count >= 1 && count <= 64) {
        return size
      }
    }
  }
  // Fallback: try smaller divisors
  for (let size = Math.floor(dimension / 2); size >= 8; size--) {
    if (dimension % size === 0) {
      const count = dimension / size
      if (count >= 2 && count <= 64) {
        return size
      }
    }
  }
  return dimension // 1 frame
}

/**
 * Auto-detect sprite sheet frame configuration from image dimensions.
 * Uses heuristics based on common sprite sheet patterns:
 * - Power-of-two frame sizes (8, 16, 32, 64, 128, 256)
 * - Common non-power-of-two sizes (24, 48, 96, 192)
 * - Prefers square frames when possible
 */
export function detectSpriteConfig(
  imageWidth: number,
  imageHeight: number,
): SpriteDetectResult {
  if (!imageWidth || !imageHeight) {
    return { frameWidth: 64, frameHeight: 64, rows: 1, cols: 1 }
  }

  const guessedW = guessFrameSize(imageWidth)
  const guessedH = guessFrameSize(imageHeight)

  const cols = Math.round(imageWidth / guessedW)
  const rows = Math.round(imageHeight / guessedH)

  return {
    frameWidth: guessedW,
    frameHeight: guessedH,
    cols: Math.max(1, cols),
    rows: Math.max(1, rows),
  }
}

/**
 * Load an image from a URL and return its natural dimensions.
 */
export function getImageDimensions(
  url: string,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = reject
    img.src = url
  })
}
