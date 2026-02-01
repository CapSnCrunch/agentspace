import { FolderKanban, Plus } from 'lucide-react'

function WorkspacesPage(): React.ReactElement {
  return (
    <div className="flex-1 p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Workspaces</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
          <Plus size={18} />
          <span>New Workspace</span>
        </button>
      </div>

      {/* Empty state */}
      <div className="flex flex-col items-center justify-center text-center py-24">
        <div className="w-12 h-12 rounded-xl bg-[#8b5cf6]/10 flex items-center justify-center mb-4">
          <FolderKanban className="w-6 h-6 text-[#8b5cf6]" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">No workspaces yet</h3>
        <p className="text-muted-foreground max-w-sm">
          Create a workspace to organize your projects and agents.
        </p>
      </div>
    </div>
  )
}

export default WorkspacesPage
