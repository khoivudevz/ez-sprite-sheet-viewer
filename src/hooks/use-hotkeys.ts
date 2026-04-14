import { useEffect } from 'react'
import { useSpriteSheetStore } from '@/store/sprite-sheet-store'

/**
 * Global hotkeys:
 *   Space → play / pause
 *   L     → toggle loop
 */
export function useHotkeys() {
  const imageUrl = useSpriteSheetStore((s) => s.imageUrl)
  const isPlaying = useSpriteSheetStore((s) => s.isPlaying)
  const play = useSpriteSheetStore((s) => s.play)
  const stop = useSpriteSheetStore((s) => s.stop)
  const toggleLoop = useSpriteSheetStore((s) => s.toggleLoop)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ignore when typing in an input / textarea
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (e.code === 'Space') {
        e.preventDefault()
        if (!imageUrl) return
        isPlaying ? stop() : play()
      }

      if (e.code === 'KeyL') {
        e.preventDefault()
        toggleLoop()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [imageUrl, isPlaying, play, stop, toggleLoop])
}
