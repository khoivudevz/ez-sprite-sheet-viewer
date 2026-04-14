import { useEffect, useRef } from 'react'
import { useSpriteSheetStore } from '@/store/sprite-sheet-store'

/**
 * Drives the sprite sheet animation frame counter.
 * Uses setInterval based on the configured fps.
 * Handles loop / stop behaviour automatically.
 */
export function useSpriteAnimation() {
  const activeTabId = useSpriteSheetStore((s) => s.activeTabId)
  const activeTab = useSpriteSheetStore((s) => s.tabs.find((t) => t.id === activeTabId)!)
  const { isPlaying, fps, loop, totalFrames } = activeTab

  const setCurrentFrame = useSpriteSheetStore((s) => s.setCurrentFrame)
  const stop = useSpriteSheetStore((s) => s.stop)
  const currentFrameRef = useRef(activeTab.currentFrame)

  // Keep ref in sync without causing re-renders
  useEffect(() => {
    return useSpriteSheetStore.subscribe((state) => {
      const tab = state.tabs.find((t) => t.id === state.activeTabId)
      if (tab) {
        currentFrameRef.current = tab.currentFrame
      }
    })
  }, [])

  useEffect(() => {
    if (!isPlaying || totalFrames <= 1) return

    const interval = Math.max(16, Math.round(1000 / fps))

    const id = setInterval(() => {
      const next = currentFrameRef.current + 1
      if (next >= totalFrames) {
        if (loop) {
          setCurrentFrame(0)
        } else {
          setCurrentFrame(totalFrames - 1)
          stop()
        }
      } else {
        setCurrentFrame(next)
      }
    }, interval)

    return () => clearInterval(id)
  }, [isPlaying, fps, loop, totalFrames, setCurrentFrame, stop])
}
