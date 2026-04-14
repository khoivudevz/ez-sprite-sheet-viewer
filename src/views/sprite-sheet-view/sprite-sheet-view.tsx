import {useSpriteSheetStore} from '@/store/sprite-sheet-store'
import {useSpriteAnimation} from '@/hooks/use-sprite-animation'
import {useHotkeys} from '@/hooks/use-hotkeys'
import AnimationCanvas from '@/components/sprite-viewer/AnimationCanvas'
import DropZone from '@/components/sprite-viewer/DropZone'
import FrameGallery from '@/components/sprite-viewer/FrameGallery'
import PlaybackControls from '@/components/sprite-viewer/PlaybackControls'
import Sidebar from '@/components/sprite-viewer/Sidebar'
import Tabs from '@/components/sprite-viewer/Tabs'
import styles from './sprite-sheet-view.module.css'

export default function SpriteSheetView() {
	// Start the animation loop
	useSpriteAnimation()
	// Register global hotkeys (Space = play/pause, L = loop)
	useHotkeys()

	const activeTab = useSpriteSheetStore((s) => s.tabs.find((t) => t.id === s.activeTabId)!)
	const imageUrl = activeTab.imageUrl

	return (
		<div className={styles.root}>
			{/* ── Top Header ── */}
			<header className={styles.header}>
				<div className={styles.headerLogo}>
					<svg width='20' height='20' viewBox='0 0 20 20' fill='none'>
						<rect
							x='1'
							y='1'
							width='8'
							height='8'
							rx='1.5'
							fill='currentColor'
							opacity='0.9'
						/>
						<rect
							x='11'
							y='1'
							width='8'
							height='8'
							rx='1.5'
							fill='currentColor'
							opacity='0.6'
						/>
						<rect
							x='1'
							y='11'
							width='8'
							height='8'
							rx='1.5'
							fill='currentColor'
							opacity='0.6'
						/>
						<rect
							x='11'
							y='11'
							width='8'
							height='8'
							rx='1.5'
							fill='currentColor'
							opacity='0.3'
						/>
					</svg>
					<span className={styles.headerTitle}>EZ Sprite Sheet Viewer</span>
				</div>
				<a
					href='https://github.com/khoivudevz/ez-sprite-sheet-viewer'
					target='_blank'
					className={styles.headerMeta}
				>
					<span className={styles.headerTag}>
						Give it a start!{' '}
						<img
							src='https://cdn-icons-png.flaticon.com/512/25/25231.png'
							alt='github'
							className='size-5 rounded-full'
						/>
					</span>
				</a>
			</header>
			<Tabs />

			{/* ── Three-column layout ── */}
			<div className={styles.workspace}>
				{/* Left — Settings Sidebar */}
				<Sidebar />

				{/* Center — Canvas stage + playback bar */}
				<main className={styles.stage}>
					<div className={styles.canvas}>
						{imageUrl ? <AnimationCanvas /> : <DropZone />}
					</div>
					<PlaybackControls />
				</main>

				{/* Right — Frame Gallery */}
				<FrameGallery />
			</div>
		</div>
	)
}
