import { Plus } from 'lucide-react'

function Header(): React.ReactElement {
  return (
    <header className="h-14 border-b border-border flex items-center px-6 bg-background/80 backdrop-blur-sm">
      {/* Tabs area - placeholder for now */}
      <div className="flex items-center gap-2 no-drag">
        <button className="px-4 py-1.5 bg-card rounded-lg text-sm font-medium text-foreground border border-border">
          Dashboard
        </button>
        <button className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
          <Plus size={16} />
        </button>
      </div>
    </header>
  )
}

export default Header
