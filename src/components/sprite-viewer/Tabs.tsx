import { useState } from 'react'
import { useSpriteSheetStore } from '@/store/sprite-sheet-store'
import styles from './Tabs.module.css'

export default function Tabs() {
  const tabs = useSpriteSheetStore((s) => s.tabs)
  const activeTabId = useSpriteSheetStore((s) => s.activeTabId)
  const setActiveTab = useSpriteSheetStore((s) => s.setActiveTab)
  const addTab = useSpriteSheetStore((s) => s.addTab)
  const removeTab = useSpriteSheetStore((s) => s.removeTab)
  const moveTabToIndex = useSpriteSheetStore((s) => s.moveTabToIndex)

  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id)
    e.dataTransfer.setData('text/plain', id)
    e.dataTransfer.effectAllowed = 'move'
    
    // Add a ghost image delay
    setTimeout(() => {
      const el = e.target as HTMLElement
      el.classList.add(styles.draggingItem)
    }, 0)
  }

  const handleDragEnd = (e: React.DragEvent) => {
    const el = e.target as HTMLElement
    el.classList.remove(styles.draggingItem)
    setDraggedId(null)
    setDragOverIndex(null)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    setDragOverIndex(index)
  }

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    const id = e.dataTransfer.getData('text/plain')
    if (id) {
      moveTabToIndex(id, index)
    }
    setDraggedId(null)
    setDragOverIndex(null)
  }

  return (
    <div className={styles.root}>
      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          className={`${styles.tab} ${tab.id === activeTabId ? styles.active : ''} ${draggedId === tab.id ? styles.draggingItem : ''}`}
          onClick={() => setActiveTab(tab.id)}
          title={tab.imageName || tab.name}
          draggable
          onDragStart={(e) => handleDragStart(e, tab.id)}
          onDragEnd={handleDragEnd}
          onDragOver={(e) => handleDragOver(e, index)}
          onDrop={(e) => handleDrop(e, index)}
        >
          {dragOverIndex === index && draggedId !== tab.id && (
            <div className={styles.dropZone} style={{ left: 0 }} />
          )}

          <span className={styles.tabName}>{tab.name}</span>
          <button
            className={styles.closeBtn}
            onClick={(e) => {
              e.stopPropagation()
              removeTab(tab.id)
            }}
            aria-label="Close tab"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path
                d="M1 1l8 8M9 1L1 9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      ))}

      <button
        className={styles.addBtn}
        onClick={addTab}
        title="New Tab"
        aria-label="Add new tab"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 3v10M3 8h10"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  )
}
