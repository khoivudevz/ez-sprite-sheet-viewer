import { create } from 'zustand'

export interface SpriteSheetState {
  // Image
  imageUrl: string | null
  imageName: string | null
  imageWidth: number
  imageHeight: number

  // Frame config
  frameWidth: number
  frameHeight: number
  rows: number
  cols: number
  autoDetected: boolean

  // Playback
  fps: number
  loop: boolean
  isPlaying: boolean
  currentFrame: number
  totalFrames: number

  // Gallery selection
  selectedFrame: number | null
}

export interface SpriteSheetActions {
  setImage: (url: string, name: string, width: number, height: number) => void
  setFrameConfig: (config: {
    frameWidth?: number
    frameHeight?: number
    rows?: number
    cols?: number
    autoDetected?: boolean
  }) => void
  setFps: (fps: number) => void
  toggleLoop: () => void
  play: () => void
  stop: () => void
  setCurrentFrame: (frame: number) => void
  selectFrame: (frame: number | null) => void
  reset: () => void
}

const DEFAULT_STATE: SpriteSheetState = {
  imageUrl: null,
  imageName: null,
  imageWidth: 0,
  imageHeight: 0,
  frameWidth: 64,
  frameHeight: 64,
  rows: 1,
  cols: 1,
  autoDetected: false,
  fps: 12,
  loop: true,
  isPlaying: false,
  currentFrame: 0,
  totalFrames: 1,
  selectedFrame: null,
}

export const useSpriteSheetStore = create<SpriteSheetState & SpriteSheetActions>(
  (set, get) => ({
    ...DEFAULT_STATE,

    setImage: (url, name, width, height) =>
      set({
        imageUrl: url,
        imageName: name,
        imageWidth: width,
        imageHeight: height,
        currentFrame: 0,
        selectedFrame: null,
        isPlaying: false,
      }),

    setFrameConfig: (config) => {
      const state = get()
      const next = {
        frameWidth: config.frameWidth ?? state.frameWidth,
        frameHeight: config.frameHeight ?? state.frameHeight,
        rows: config.rows ?? state.rows,
        cols: config.cols ?? state.cols,
        autoDetected: config.autoDetected ?? state.autoDetected,
      }
      const totalFrames = Math.max(1, next.rows * next.cols)
      set({
        ...next,
        totalFrames,
        currentFrame: Math.min(state.currentFrame, totalFrames - 1),
        selectedFrame: null,
      })
    },

    setFps: (fps) => set({ fps: Math.max(1, Math.min(60, fps)) }),

    toggleLoop: () => set((s) => ({ loop: !s.loop })),

    play: () =>
      set((s) => ({
        isPlaying: true,
        // If we were at the last frame and not looping, restart
        currentFrame:
          !s.loop && s.currentFrame >= s.totalFrames - 1 ? 0 : s.currentFrame,
        selectedFrame: null,
      })),

    stop: () => set({ isPlaying: false }),

    setCurrentFrame: (frame) => {
      const { totalFrames } = get()
      set({ currentFrame: Math.max(0, Math.min(frame, totalFrames - 1)) })
    },

    selectFrame: (frame) =>
      set({ selectedFrame: frame, currentFrame: frame ?? get().currentFrame, isPlaying: false }),

    reset: () => set(DEFAULT_STATE),
  }),
)
