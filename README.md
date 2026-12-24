# Terminal Playground

A collection of interactive visual experiments built with JavaScript and Node.js, exploring how mathematics, algorithms and terminal rendering can create surprisingly complex visual experiences.

## Experiments

| Experiment | Description | Core concepts |
|---|---|---|
| [ASCII Portrait](ascii-portrait/) | Transform images into animated monochrome or colour ASCII art | RGB, image processing, brightness mapping, ANSI colours |
| [Rotating Donut](rotating-donut/) | Render a rotating torus in real time | Trigonometry, 3D rotation, perspective, lighting, depth buffers |
| [Falling Sand](falling-sand/) | Simulate falling particles interacting with obstacles | Grid-based simulation, cellular rules, collision detection |
| [3D Maze](raycasting-game/) | Explore a first-person maze rendered entirely in the terminal | Raycasting, projection, collision detection, interactive input |

## Getting Started

Node.js 24 and a terminal supporting ANSI escape sequences are recommended.

```bash
git clone https://github.com/Ashish863/terminal-playground.git
cd terminal-playground
npm ci
```

### 1. ASCII Portrait

Convert a local photograph into ASCII characters with a progressive reveal.

```bash
node ascii-portrait/ascii.js path/to/image.jpg
node ascii-portrait/ascii.js path/to/image.jpg --color
```

Uses Sharp to decode and resize images, then maps pixel brightness to character density. Colour mode uses 24-bit ANSI foreground colours. Personal photographs are excluded from the repository.

### 2. Rotating Donut

```bash
node rotating-donut/donut.js
```

A mathematical torus is sampled into 3D points, rotated, projected onto a 2D character buffer and shaded using surface normals. A depth buffer handles overlapping points. Press Ctrl+C to exit.

### 3. Falling Sand

```bash
node falling-sand/sand.js
```

Each particle follows simple local movement rules. Piles and patterns emerge from their interactions with gravity and obstacles.

| Key | Action |
|---|---|
| Left / Right | Move dispenser |
| Space | Toggle sand pouring |
| C | Clear simulation |
| Q | Quit |

### 4. First-Person 3D Maze

```bash
node raycasting-game/game.js
```

Navigate a 2D maze through a first-person perspective. Rays measure wall distances, which determine the projected height and shading of each screen column. Find the green exit to win.

| Key | Action |
|---|---|
| W / S | Move forward / backward |
| A / D | Strafe left / right |
| Left / Right | Rotate camera |
| M | Toggle minimap |
| Q | Quit |

## What I Learned

- Working with raw RGB pixel buffers and typed arrays
- Rendering graphics using ANSI escape sequences
- Transforming 3D geometry into 2D projections
- Implementing depth buffers and basic lighting
- Simulating emergent behaviour through local particle rules
- Handling real-time keyboard input in raw terminal mode
- Building simple rendering loops without a graphics framework

## Technology

- JavaScript and Node.js
- Sharp for image processing
- Node.js built-in terminal and timing APIs

The donut, sand simulator and maze use no external graphics or physics libraries.

## Author

[Ashish Shukla](https://github.com/Ashish863)