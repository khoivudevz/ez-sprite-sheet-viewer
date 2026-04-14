import { useCallback, useRef } from 'react'
import { useSpriteSheetStore } from '@/store/sprite-sheet-store'
import { detectSpriteConfig, getImageDimensions } from '@/utils/sprite-detect'
import styles from './Sidebar.module.css'

interface NumberInputProps {
  id: string
  label: string
  value: number
  min?: number
  max?: number
  onChange: (v: number) => void
  badge?: string
}

function NumberInput({ id, label, value, min = 1, max, onChange, badge }: NumberInputProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {badge && <span className={styles.autoBadge}>{badge}</span>}
      </label>
      <input
        id={id}
        type="number"
        className={`input ${styles.numberInput}`}
        value={value}
        min={min}
        max={max}
        onChange={(e) => {
          const v = parseInt(e.target.value, 10)
          if (!isNaN(v)) onChange(v)
        }}
      />
    </div>
  )
}

export default function Sidebar() {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const imageUrl = useSpriteSheetStore((s) => s.imageUrl)
  const imageName = useSpriteSheetStore((s) => s.imageName)
  const imageWidth = useSpriteSheetStore((s) => s.imageWidth)
  const imageHeight = useSpriteSheetStore((s) => s.imageHeight)
  const frameWidth = useSpriteSheetStore((s) => s.frameWidth)
  const frameHeight = useSpriteSheetStore((s) => s.frameHeight)
  const rows = useSpriteSheetStore((s) => s.rows)
  const cols = useSpriteSheetStore((s) => s.cols)
  const autoDetected = useSpriteSheetStore((s) => s.autoDetected)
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
    e.target.value = ''
  }

  const autoBadge = autoDetected ? 'auto' : undefined

  return (
    <aside className={styles.sidebar}>
      {/* Header */}
      <div className={styles.sidebarHeader}>
        <span className={styles.sidebarTitle}>Settings</span>
      </div>

      {/* ── Image Section ── */}
      <section className={styles.section}>
        <div className={styles.sectionLabel}>Image</div>

        <button
          className={`btn btn-primary ${styles.importBtn}`}
          onClick={() => fileInputRef.current?.click()}
          id="sidebar-import-btn"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v8M7 9l-3-3M7 9l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M2 11h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          {imageUrl ? 'Replace Image' : 'Import Image'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        {imageUrl && (
          <div className={styles.imageInfo}>
            <div className={styles.imageInfoRow}>
              <span className={styles.infoLabel}>File</span>
              <span className={styles.infoValue} title={imageName ?? ''}>
                {imageName && imageName.length > 18
                  ? imageName.slice(0, 15) + '…'
                  : imageName}
              </span>
            </div>
            <div className={styles.imageInfoRow}>
              <span className={styles.infoLabel}>Size</span>
              <span className={styles.infoValue}>
                {imageWidth} × {imageHeight}px
              </span>
            </div>
          </div>
        )}
      </section>

      <div className={styles.divider} />

      {/* ── Frame Settings Section ── */}
      <section className={styles.section}>
        <div className={styles.sectionLabel}>
          Frame Settings
          {autoDetected && (
            <span className={styles.detectedPill}>✦ auto-detected</span>
          )}
        </div>

        <div className={styles.fieldGrid}>
          <NumberInput
            id="frame-width"
            label="Frame W"
            value={frameWidth}
            min={1}
            max={imageWidth || 4096}
            badge={autoBadge}
            onChange={(v) => setFrameConfig({ frameWidth: v, autoDetected: false })}
          />
          <NumberInput
            id="frame-height"
            label="Frame H"
            value={frameHeight}
            min={1}
            max={imageHeight || 4096}
            badge={autoBadge}
            onChange={(v) => setFrameConfig({ frameHeight: v, autoDetected: false })}
          />
          <NumberInput
            id="cols"
            label="Columns"
            value={cols}
            min={1}
            max={512}
            badge={autoBadge}
            onChange={(v) => setFrameConfig({ cols: v, autoDetected: false })}
          />
          <NumberInput
            id="rows"
            label="Rows"
            value={rows}
            min={1}
            max={512}
            badge={autoBadge}
            onChange={(v) => setFrameConfig({ rows: v, autoDetected: false })}
          />
        </div>

        <div className={styles.totalFrames}>
          <span className={styles.infoLabel}>Total Frames</span>
          <span className={styles.totalBadge}>{rows * cols}</span>
        </div>
      </section>
    </aside>
  )
}
