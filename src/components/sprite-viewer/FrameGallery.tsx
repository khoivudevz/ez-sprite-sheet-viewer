import { useEffect, useRef } from 'react'
import { useSpriteSheetStore } from '@/store/sprite-sheet-store'
import styles from './FrameGallery.module.css'

const THUMB_SIZE = 64

interface FrameThumbProps {
  index: number
  imageUrl: string
  frameWidth: number
  frameHeight: number
  cols: number
  isActive: boolean
  isSelected: boolean
  onClick: () => void
}

function FrameThumb({
  index,
  imageUrl,
  frameWidth,
  frameHeight,
  cols,
  isActive,
  isSelected,
  onClick,
}: FrameThumbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !frameWidth || !frameHeight) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      const scale = Math.min(THUMB_SIZE / frameWidth, THUMB_SIZE / frameHeight)
      const dw = Math.round(frameWidth * scale)
      const dh = Math.round(frameHeight * scale)

      canvas.width = THUMB_SIZE
      canvas.height = THUMB_SIZE

      // Checkerboard
      const s = 4
      for (let y = 0; y < THUMB_SIZE; y += s) {
        for (let x = 0; x < THUMB_SIZE; x += s) {
          ctx.fillStyle = (x / s + y / s) % 2 === 0 ? '#2a2927' : '#1c1b18'
          ctx.fillRect(x, y, s, s)
        }
      }

      const col = index % Math.max(1, cols)
      const row = Math.floor(index / Math.max(1, cols))
      const sx = col * frameWidth
      const sy = row * frameHeight
      const ox = Math.round((THUMB_SIZE - dw) / 2)
      const oy = Math.round((THUMB_SIZE - dh) / 2)

      ctx.imageSmoothingEnabled = false
      ctx.drawImage(img, sx, sy, frameWidth, frameHeight, ox, oy, dw, dh)
    }
    img.src = imageUrl
  }, [imageUrl, frameWidth, frameHeight, cols, index])

  return (
    <button
      className={`${styles.thumb} ${isActive ? styles.active : ''} ${isSelected ? styles.selected : ''}`}
      onClick={onClick}
      title={`Frame ${index}`}
      aria-label={`Frame ${index}`}
    >
      <canvas ref={canvasRef} width={THUMB_SIZE} height={THUMB_SIZE} className={styles.thumbCanvas} />
      <span className={styles.thumbIndex}>{index}</span>
    </button>
  )
}

export default function FrameGallery() {
  const imageUrl = useSpriteSheetStore((s) => s.imageUrl)
  const frameWidth = useSpriteSheetStore((s) => s.frameWidth)
  const frameHeight = useSpriteSheetStore((s) => s.frameHeight)
  const rows = useSpriteSheetStore((s) => s.rows)
  const cols = useSpriteSheetStore((s) => s.cols)
  const totalFrames = useSpriteSheetStore((s) => s.totalFrames)
  const currentFrame = useSpriteSheetStore((s) => s.currentFrame)
  const selectedFrame = useSpriteSheetStore((s) => s.selectedFrame)
  const selectFrame = useSpriteSheetStore((s) => s.selectFrame)

  if (!imageUrl) {
    return (
      <div className={styles.gallery}>
        <div className={styles.galleryHeader}>Frames</div>
        <div className={styles.empty}>
          <span>Import an image<br />to see frames</span>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.galleryHeader}>
        <span>Frames</span>
        <span className={styles.frameCount}>{totalFrames}</span>
      </div>
      <div className={styles.grid}>
        {Array.from({ length: rows * cols }, (_, i) => (
          <FrameThumb
            key={`${imageUrl}-${frameWidth}-${frameHeight}-${cols}-${i}`}
            index={i}
            imageUrl={imageUrl}
            frameWidth={frameWidth}
            frameHeight={frameHeight}
            cols={cols}
            isActive={currentFrame === i}
            isSelected={selectedFrame === i}
            onClick={() => selectFrame(i)}
          />
        ))}
      </div>
    </div>
  )
}
