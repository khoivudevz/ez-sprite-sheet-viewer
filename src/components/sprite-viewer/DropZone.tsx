import { useCallback, useRef, useState } from 'react'
import { useSpriteSheetStore } from '@/store/sprite-sheet-store'
import { detectSpriteConfig, getImageDimensions } from '@/utils/sprite-detect'
import styles from './DropZone.module.css'

export default function DropZone() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const setImage = useSpriteSheetStore((s) => s.setImage)
  const setFrameConfig = useSpriteSheetStore((s) => s.setFrameConfig)

  const processFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) return
      const url = URL.createObjectURL(file)
      const { width, height } = await getImageDimensions(url)
      setImage(url, file.name, width, height)
      const detected = detectSpriteConfig(width, height)
      setFrameConfig({ ...detected, autoDetected: true })
    },
    [setImage, setFrameConfig],
  )

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
    // Reset so the same file can be re-imported
    e.target.value = ''
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(true)
  }
  const handleDragLeave = () => setDragging(false)
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }

  return (
    <div
      className={`${styles.dropzone} ${dragging ? styles.dragging : ''}`}
      onClick={() => fileInputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
      aria-label="Import sprite sheet image"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className={styles.fileInput}
        onChange={handleFileChange}
        tabIndex={-1}
        aria-hidden
      />

      <div className={styles.icon}>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <rect
            x="6"
            y="6"
            width="36"
            height="36"
            rx="6"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="5 3"
          />
          <path
            d="M24 30V18M24 18L19 23M24 18L29 23"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 34H34"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.4"
          />
        </svg>
      </div>

      <div className={styles.title}>Import Sprite Sheet</div>
      <div className={styles.subtitle}>
        Drop an image here, or click to browse
        <br />
        <span className={styles.hint}>PNG, JPG, WebP, GIF supported</span>
      </div>

      <div className={styles.badge}>Auto-detects frame size</div>
    </div>
  )
}
