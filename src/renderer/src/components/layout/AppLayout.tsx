import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

function AppLayout(): React.ReactElement {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      // Don't handle if typing in input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement).isContentEditable
      ) {
        return
      }

      // Cmd+K for command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsCommandPaletteOpen((prev) => !prev)
        return
      }

      // [ to toggle sidebar
      if (e.key === '[' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
        e.preventDefault()
        setIsSidebarCollapsed((prev) => !prev)
        return
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="flex flex-col min-h-screen bg-background transition-colors">
      {/* Top bar with centered title */}
      <div className="h-12 flex items-center justify-center border-b border-border bg-sidebar drag-region relative">
        <span className="text-sm font-medium text-sidebar-foreground select-none">Agentspace</span>
      </div>

      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed((prev) => !prev)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        />

        {/* Main content area */}
        <div
          className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
            isSidebarCollapsed ? 'ml-[82px]' : 'ml-[250px]'
          }`}
        >
          {/* Header */}
          <Header />

          {/* Page content */}
          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Command palette placeholder */}
      {isCommandPaletteOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-24"
          onClick={() => setIsCommandPaletteOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-card rounded-xl shadow-2xl border border-border p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              autoFocus
              type="text"
              placeholder="Search commands..."
              className="w-full bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground text-lg"
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsCommandPaletteOpen(false)
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default AppLayout
