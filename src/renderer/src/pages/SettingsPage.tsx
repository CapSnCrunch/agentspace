import { Settings } from 'lucide-react'

function SettingsPage(): React.ReactElement {
  return (
    <div className="flex-1 p-6">
      <h1 className="text-2xl font-semibold text-foreground mb-6">Settings</h1>

      <div className="max-w-2xl space-y-6">
        {/* Appearance */}
        <div className="p-6 bg-card rounded-xl border border-border">
          <h3 className="text-lg font-medium text-foreground mb-4">Appearance</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-foreground">Theme</p>
              <p className="text-sm text-muted-foreground">Choose light or dark mode</p>
            </div>
            <select className="px-3 py-2 bg-background border border-border rounded-lg text-foreground">
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </div>
        </div>

        {/* Account */}
        <div className="p-6 bg-card rounded-xl border border-border">
          <h3 className="text-lg font-medium text-foreground mb-4">Account</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-foreground">GitHub Connection</p>
              <p className="text-sm text-muted-foreground">Connected as demo-user</p>
            </div>
            <button className="px-4 py-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors">
              Disconnect
            </button>
          </div>
        </div>

        {/* Beads */}
        <div className="p-6 bg-card rounded-xl border border-border">
          <h3 className="text-lg font-medium text-foreground mb-4">Beads</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-foreground">Beads CLI</p>
              <p className="text-sm text-muted-foreground">Git-backed issue tracking for agents</p>
            </div>
            <span className="px-3 py-1 bg-muted text-muted-foreground text-sm rounded-full">
              Not installed
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
