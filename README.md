# Agentspace

An Electron-based IDE for managing AI agents with [Beads](https://steveyegge.github.io/beads/), a git-backed issue tracking system designed for AI-supervised coding workflows.

## Overview

Agentspace provides a desktop application for orchestrating AI coding agents across multiple workspaces and projects. It integrates with the Beads issue tracking system to manage tasks, dependencies, and work coordination between concurrent agents.

## Features

### Workspace Management
- **Multiple workspaces** - Organize projects into logical workspaces
- **Project tabs** - Quick navigation between active projects
- **Git integration** - Full git tracking for all agent work via Beads

### Agent Orchestration
- **Local agent execution** - Run agents like Claude Code locally
- **Task coordination** - Beads-based dependency tracking prevents conflicts
- **Concurrent agents** - Hash-based IDs enable safe parallel work
- **Terminal integration** - Embedded terminals for agent interaction

### Beads Integration
- **Issue tracking** - Git-backed JSONL issue storage
- **Dependency graphs** - Visualize blocking relationships
- **Ready work queue** - See unblocked tasks at a glance
- **Molecules** - Parent-child work hierarchies
- **Gates** - Async coordination primitives (human, timer, GitHub)

### UI Features
- **Collapsible sidebar** - Maximize workspace when needed
- **Command palette** - Quick access to all actions (Cmd+K)
- **Dark/light themes** - Comfortable viewing in any environment
- **Notifications** - Stay informed of agent activity
- **GitHub authentication** - Secure login and repo access

## Architecture

```
agentspace/
├── src/
│   ├── main/           # Electron main process
│   │   ├── index.ts    # App entry point
│   │   ├── ipc/        # IPC handlers
│   │   └── services/   # Agent, git, beads services
│   ├── preload/        # Context bridge
│   └── renderer/       # React UI
│       ├── components/ # UI components
│       ├── pages/      # Route pages
│       ├── stores/     # Zustand state
│       └── hooks/      # Custom hooks
├── electron.vite.config.ts
└── package.json
```

## Tech Stack

- **Electron** - Cross-platform desktop app
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Fast bundling
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **xterm.js** - Terminal emulation

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- Git
- Beads CLI (`npm install -g @beads/bd`)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/agentspace.git
cd agentspace

# Install dependencies
npm install

# Start development
npm run dev
```

### Building

```bash
# Build for current platform
npm run build

# Package for distribution
npm run package
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Cmd+K` | Open command palette |
| `[` | Toggle sidebar |
| `Cmd+N` | New project |
| `Cmd+T` | New tab |
| `Cmd+W` | Close tab |
| `Cmd+1-9` | Switch to tab |

## License

MIT
