import { useCallback, useEffect, useRef, useState } from 'react'
import { useSpriteSheetStore } from '@/store/sprite-sheet-store'
import styles from './AnimationCanvas.module.css'

const BASE_DISPLAY = 480
const MIN_ZOOM = 0.25
const MAX_ZOOM = 8
const ZOOM_STEP = 0.12

export default function AnimationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)

  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const imageUrl = useSpriteSheetStore((s) => s.imageUrl)
  const frameWidth = useSpriteSheetStore((s) => s.frameWidth)
  const frameHeight = useSpriteSheetStore((s) => s.frameHeight)
  const cols = useSpriteSheetStore((s) => s.cols)
  const currentFrame = useSpriteSheetStore((s) => s.currentFrame)

  // ── Draw ───────────────────────────────────────────────────
  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img || !frameWidth || !frameHeight) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const scale = Math.min(1, BASE_DISPLAY / Math.max(frameWidth, frameHeight))
    const displayW = Math.round(frameWidth * scale)
    const displayH = Math.round(frameHeight * scale)

    canvas.width = displayW
    canvas.height = displayH

    const col = currentFrame % Math.max(1, cols)
    const row = Math.floor(currentFrame / Math.max(1, cols))
    const sx = col * frameWidth
    const sy = row * frameHeight

    ctx.clearRect(0, 0, displayW, displayH)
    drawCheckerboard(ctx, displayW, displayH)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(img, sx, sy, frameWidth, frameHeight, 0, 0, displayW, displayH)
  }, [currentFrame, frameWidth, frameHeight, cols])

  // ── Load image ─────────────────────────────────────────────
  useEffect(() => {
    if (!imageUrl) {
      imgRef.current = null
      return
    }
    const img = new Image()
    img.onload = () => {
      imgRef.current = img
      drawFrame()
    }
    img.src = imageUrl
  }, [imageUrl, drawFrame])

  useEffect(() => {
    drawFrame()
  }, [drawFrame])

  // ── Scroll to zoom ─────────────────────────────────────────
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault()
    setZoom((z) => {
      const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP
      return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z + delta))
    })
  }, [])

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [handleWheel])

  // Reset zoom on double-click
  const handleDoubleClick = () => setZoom(1)

  // ── Fullscreen ─────────────────────────────────────────────
  const toggleFullscreen = useCallback(async () => {
    const el = wrapperRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      await el.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
  }, [])

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  // ── Zoom label ─────────────────────────────────────────────
  const zoomLabel = `${Math.round(zoom * 100)}%`

  return (
    <div
      ref={wrapperRef}
      className={`${styles.wrapper} ${isFullscreen ? styles.fullscreen : ''}`}
      onDoubleClick={handleDoubleClick}
      title="Scroll to zoom · Double-click to reset"
    >
      {/* Canvas */}
      <div
        className={styles.canvasInner}
        style={{ transform: `scale(${zoom})` }}
      >
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>

      {/* Zoom badge */}
      {zoom !== 1 && (
        <div className={styles.zoomBadge}>{zoomLabel}</div>
      )}

      {/* Top-right toolbar */}
      <div className={styles.toolbar}>
        {/* Zoom out */}
        <button
          className={`btn ${styles.toolBtn}`}
          onClick={(e) => { e.stopPropagation(); setZoom((z) => Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2))) }}
          title="Zoom out (scroll)"
          aria-label="Zoom out"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M4 6h4M11 11l-2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>

        {/* Zoom badge / reset */}
        <button
          className={`btn ${styles.zoomReset}`}
          onClick={(e) => { e.stopPropagation(); setZoom(1) }}
          title="Reset zoom (double-click canvas)"
        >
          {zoomLabel}
        </button>

        {/* Zoom in */}
        <button
          className={`btn ${styles.toolBtn}`}
          onClick={(e) => { e.stopPropagation(); setZoom((z) => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2))) }}
          title="Zoom in (scroll)"
          aria-label="Zoom in"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M6 4v4M4 6h4M11 11l-2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>

        <div className={styles.toolSep} />

        {/* Fullscreen */}
        <button
          id="fullscreen-btn"
          className={`btn ${styles.toolBtn}`}
          onClick={(e) => { e.stopPropagation(); toggleFullscreen() }}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5 2v3H2M9 2v3h3M5 12v-3H2M9 12v-3h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 5V2h3M9 2h3v3M12 9v3H9M5 12H2V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>
      </div>

      {/* Hint */}
      <div className={styles.hint}>
        scroll to zoom · double-click to reset
      </div>
    </div>
  )
}

function drawCheckerboard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const size = 8
  for (let y = 0; y < h; y += size) {
    for (let x = 0; x < w; x += size) {
      ctx.fillStyle = (x / size + y / size) % 2 === 0 ? '#2a2927' : '#1c1b18'
      ctx.fillRect(x, y, size, size)
    }
  }
}
