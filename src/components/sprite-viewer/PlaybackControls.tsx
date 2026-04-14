import { useSpriteSheetStore } from '@/store/sprite-sheet-store'
import styles from './PlaybackControls.module.css'

export default function PlaybackControls() {
  const isPlaying = useSpriteSheetStore((s) => s.isPlaying)
  const loop = useSpriteSheetStore((s) => s.loop)
  const fps = useSpriteSheetStore((s) => s.fps)
  const currentFrame = useSpriteSheetStore((s) => s.currentFrame)
  const totalFrames = useSpriteSheetStore((s) => s.totalFrames)
  const imageUrl = useSpriteSheetStore((s) => s.imageUrl)
  const play = useSpriteSheetStore((s) => s.play)
  const stop = useSpriteSheetStore((s) => s.stop)
  const toggleLoop = useSpriteSheetStore((s) => s.toggleLoop)
  const setFps = useSpriteSheetStore((s) => s.setFps)
  const setCurrentFrame = useSpriteSheetStore((s) => s.setCurrentFrame)

  const disabled = !imageUrl

  return (
    <div className={styles.bar}>
      {/* Play / Stop */}
      <button
        id="play-stop-btn"
        className={`btn ${styles.playBtn} ${isPlaying ? styles.playing : ''}`}
        onClick={isPlaying ? stop : play}
        disabled={disabled}
        title={isPlaying ? 'Stop' : 'Play'}
        aria-label={isPlaying ? 'Stop animation' : 'Play animation'}
      >
        {isPlaying ? (
          // Stop icon
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <rect x="3" y="3" width="4" height="10" rx="1" />
            <rect x="9" y="3" width="4" height="10" rx="1" />
          </svg>
        ) : (
          // Play icon
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M4 3l10 5-10 5V3z" />
          </svg>
        )}
        {isPlaying ? 'Stop' : 'Play'}
        <kbd className={styles.kbd}>Space</kbd>
      </button>

      <div className={styles.separator} />

      {/* Frame scrubber */}
      <div className={styles.scrubber}>
        <input
          type="range"
          id="frame-scrubber"
          className={styles.range}
          min={0}
          max={Math.max(0, totalFrames - 1)}
          value={currentFrame}
          disabled={disabled || isPlaying}
          onChange={(e) => setCurrentFrame(Number(e.target.value))}
          aria-label="Frame position"
        />
        <span className={styles.frameLabel}>
          <span className={styles.frameNum}>{currentFrame}</span>
          <span className={styles.frameSep}>/</span>
          <span>{Math.max(0, totalFrames - 1)}</span>
        </span>
      </div>

      <div className={styles.separator} />

      {/* Speed */}
      <div className={styles.control}>
        <label htmlFor="fps-input" className={styles.controlLabel}>FPS</label>
        <input
          id="fps-input"
          type="number"
          className={`input ${styles.fpsInput}`}
          value={fps}
          min={1}
          max={60}
          disabled={disabled}
          onChange={(e) => {
            const v = parseInt(e.target.value, 10)
            if (!isNaN(v)) setFps(v)
          }}
        />
      </div>

      <div className={styles.separator} />

      {/* Loop toggle */}
      <div className={styles.control}>
        <span className={styles.controlLabel}>Loop <kbd className={styles.kbd}>L</kbd></span>
        <button
          id="loop-toggle-btn"
          className={`${styles.toggle} ${loop ? styles.toggleOn : ''}`}
          onClick={toggleLoop}
          disabled={disabled}
          role="switch"
          aria-checked={loop}
          aria-label="Toggle loop"
        >
          <span className={styles.toggleThumb} />
        </button>
      </div>
    </div>
  )
}
