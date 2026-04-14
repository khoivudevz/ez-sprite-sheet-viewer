import { create } from 'zustand'

export interface Tab {
  id: string
  name: string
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

export interface SpriteSheetState {
  tabs: Tab[]
  activeTabId: string
}

export interface SpriteSheetActions {
  // Tab Management
  addTab: () => void
  removeTab: (id: string) => void
  setActiveTab: (id: string) => void
  renameTab: (id: string, name: string) => void
  moveTabToIndex: (id: string, targetIndex: number) => void

  // Active Tab Actions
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
  resetActiveTab: () => void
}

const createDefaultTab = (id: string, name: string): Tab => ({
  id,
  name,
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
})

const INITIAL_TAB_ID = crypto.randomUUID()

export const useSpriteSheetStore = create<SpriteSheetState & SpriteSheetActions>(
  (set, get) => ({
    tabs: [createDefaultTab(INITIAL_TAB_ID, 'Tab 1')],
    activeTabId: INITIAL_TAB_ID,

    // ── Tab Management ──
    addTab: () => {
      const id = crypto.randomUUID()
      const newTab = createDefaultTab(id, `Tab ${get().tabs.length + 1}`)
      set((s) => ({
        tabs: [...s.tabs, newTab],
        activeTabId: id,
      }))
    },

    removeTab: (id) => {
      const { tabs, activeTabId } = get()
      if (tabs.length <= 1) {
        // Just reset the last tab instead of removing
        const newId = crypto.randomUUID()
        set({
          tabs: [createDefaultTab(newId, 'Tab 1')],
          activeTabId: newId,
        })
        return
      }

      const newTabs = tabs.filter((t) => t.id !== id)
      let nextActiveId = activeTabId
      if (activeTabId === id) {
        const index = tabs.findIndex((t) => t.id === id)
        nextActiveId = newTabs[Math.max(0, index - 1)].id
      }

      set({ tabs: newTabs, activeTabId: nextActiveId })
    },

    setActiveTab: (id) => set({ activeTabId: id }),

    renameTab: (id, name) =>
      set((s) => ({
        tabs: s.tabs.map((t) => (t.id === id ? { ...t, name } : t)),
      })),

    moveTabToIndex: (id, targetIndex) => {
      const { tabs } = get()
      const index = tabs.findIndex((t) => t.id === id)
      if (index === -1) return

      const newTabs = [...tabs]
      const [removed] = newTabs.splice(index, 1)
      newTabs.splice(targetIndex, 0, removed)

      set({ tabs: newTabs })
    },

    // ── Active Tab Actions ──
    setImage: (url, name, width, height) => {
      const { activeTabId } = get()
      set((s) => ({
        tabs: s.tabs.map((t) =>
          t.id === activeTabId
            ? {
                ...t,
                imageUrl: url,
                imageName: name,
                imageWidth: width,
                imageHeight: height,
                name: name.split('.')[0] || t.name,
                currentFrame: 0,
                selectedFrame: null,
                isPlaying: false,
              }
            : t,
        ),
      }))
    },

    setFrameConfig: (config) => {
      const { activeTabId, tabs } = get()
      set({
        tabs: tabs.map((t) => {
          if (t.id !== activeTabId) return t
          const next = {
            frameWidth: config.frameWidth ?? t.frameWidth,
            frameHeight: config.frameHeight ?? t.frameHeight,
            rows: config.rows ?? t.rows,
            cols: config.cols ?? t.cols,
            autoDetected: config.autoDetected ?? t.autoDetected,
          }
          const totalFrames = Math.max(1, next.rows * next.cols)
          return {
            ...t,
            ...next,
            totalFrames,
            currentFrame: Math.min(t.currentFrame, totalFrames - 1),
            selectedFrame: null,
          }
        }),
      })
    },

    setFps: (fps) => {
      const { activeTabId } = get()
      set((s) => ({
        tabs: s.tabs.map((t) =>
          t.id === activeTabId ? { ...t, fps: Math.max(1, Math.min(60, fps)) } : t,
        ),
      }))
    },

    toggleLoop: () => {
      const { activeTabId } = get()
      set((s) => ({
        tabs: s.tabs.map((t) => (t.id === activeTabId ? { ...t, loop: !t.loop } : t)),
      }))
    },

    play: () => {
      const { activeTabId } = get()
      set((s) => ({
        tabs: s.tabs.map((t) =>
          t.id === activeTabId
            ? {
                ...t,
                isPlaying: true,
                currentFrame: !t.loop && t.currentFrame >= t.totalFrames - 1 ? 0 : t.currentFrame,
                selectedFrame: null,
              }
            : t,
        ),
      }))
    },

    stop: () => {
      const { activeTabId } = get()
      set((s) => ({
        tabs: s.tabs.map((t) => (t.id === activeTabId ? { ...t, isPlaying: false } : t)),
      }))
    },

    setCurrentFrame: (frame) => {
      const { activeTabId } = get()
      set((s) => ({
        tabs: s.tabs.map((t) => {
          if (t.id !== activeTabId) return t
          return { ...t, currentFrame: Math.max(0, Math.min(frame, t.totalFrames - 1)) }
        }),
      }))
    },

    selectFrame: (frame) => {
      const { activeTabId } = get()
      set((s) => ({
        tabs: s.tabs.map((t) =>
          t.id === activeTabId
            ? { ...t, selectedFrame: frame, currentFrame: frame ?? t.currentFrame, isPlaying: false }
            : t,
        ),
      }))
    },

    resetActiveTab: () => {
      const { activeTabId } = get()
      set((s) => ({
        tabs: s.tabs.map((t) => (t.id === activeTabId ? createDefaultTab(t.id, t.name) : t)),
      }))
    },
  }),
)
