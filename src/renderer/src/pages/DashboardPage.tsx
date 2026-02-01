function DashboardPage(): React.ReactElement {
  return (
    <div className="flex-1 p-6">
      <h1 className="text-2xl font-semibold text-foreground mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Workspaces card */}
        <div className="p-6 bg-card rounded-xl border border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Workspaces</h3>
          <p className="text-3xl font-bold text-foreground">0</p>
        </div>

        {/* Active agents card */}
        <div className="p-6 bg-card rounded-xl border border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Active Agents</h3>
          <p className="text-3xl font-bold text-foreground">0</p>
        </div>

        {/* Ready tasks card */}
        <div className="p-6 bg-card rounded-xl border border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Ready Tasks</h3>
          <p className="text-3xl font-bold text-foreground">0</p>
        </div>
      </div>

      {/* Empty state */}
      <div className="mt-12 flex flex-col items-center justify-center text-center py-12">
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
          <svg
            className="w-6 h-6 text-muted-foreground"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">No workspaces yet</h3>
        <p className="text-muted-foreground max-w-sm">
          Create a workspace to start organizing your projects and agents.
        </p>
      </div>
    </div>
  )
}

export default DashboardPage
