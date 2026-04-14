# EZ Sprite Sheet Viewer 🚀

A professional, high-performance web tool designed for developers and artists to preview, inspect, and test sprite sheet animations with precision. Built with a Cursor-inspired minimalist warm dark aesthetic.

![EZ Sprite Sheet Viewer](https://raw.githubusercontent.com/khoivudevz/ez-sprite-sheet-viewer/main/public/rocket.svg)

## ✨ Features

- 🖼️ **Smart Import**: Drag and drop any image to start.
- 🔍 **Auto-Detection**: Intelligently guesses frame dimensions, rows, and columns using power-of-two heuristics.
- 🕹️ **Animation Controls**: 
    - Real-time preview on a checkered background.
    - Adjustable Speed (FPS).
    - Loop toggle.
    - Play/Stop functionality.
- 🖱️ **Interactive Stage**:
    - **Scroll to Zoom**: Smoothly zoom in/out (25% to 800%) to inspect pixel details.
    - **Fullscreen Mode**: Immerse yourself in the animation.
    - **Double-click Reset**: Instantly reset zoom and position.
- 📋 **Frame Gallery**: Inspect every single frame individually in the right-hand sidebar.
- ⌨️ **Keyboard Shortcuts**: Designed for a fast workflow.
- 🌙 **Warm Dark UI**: A premium, minimalist interface that's easy on the eyes.

## ⌨️ Hotkeys

| Key | Action |
| --- | --- |
| `Space` | Play / Pause animation |
| `L` | Toggle Loop |
| `Scroll` | Zoom In / Out on preview stage |
| `Double Click` | Reset Zoom |

## 🛠️ Technical Stack

| Technology | Version | Description |
| --- | --- | --- |
| **React** | 19.2.x | UI library with React Compiler support |
| **TypeScript** | 5.9.x | Type-safe development |
| **Vite** | 7.x | Fast development server and bundling |
| **TailwindCSS** | 4.x | Styling and design system |
| **Zustand** | 5.x | Fast, lightweight state management |
| **Canvas API** | - | High-performance frame rendering |

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (Recommended) or Node.js (v18+)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/khoivudevz/ez-sprite-sheet-viewer
   cd ez-sprite-sheet-viewer
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Start the development server:
   ```bash
   bun run dev
   ```
   The app will be available at `http://localhost:8000`.

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   └── sprite-viewer/   # Core viewer components (Canvas, Sidebar, etc.)
├── hooks/               # Custom hooks (Animation logic, Hotkeys)
├── store/               # Zustand state management
├── styles/              # Design system tokens and global CSS
├── utils/               # Sprite detection and processing logic
└── views/               # Page-level view compositions
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
