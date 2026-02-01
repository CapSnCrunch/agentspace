import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  Bot,
  ListTodo,
  Settings,
  Search,
  PanelLeft,
  LogOut,
  ChevronUp,
  Bell
} from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '../../stores/authStore'
import Tooltip from '../ui/Tooltip'

interface SidebarProps {
  isCollapsed: boolean
  onToggle: () => void
  onOpenCommandPalette: () => void
}

const navItems = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, color: '#e07b4c' },
  { label: 'Workspaces', to: '/workspaces', icon: FolderKanban, color: '#8b5cf6' },
  { label: 'Agents', to: '/agents', icon: Bot, color: '#22c55e' },
  { label: 'Tasks', to: '/tasks', icon: ListTodo, color: '#3b82f6' }
]

function Sidebar({ isCollapsed, onToggle, onOpenCommandPalette }: SidebarProps): React.ReactElement {
  const { user, logout } = useAuthStore()
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)

  const userInitial = user?.name?.charAt(0) || user?.login?.charAt(0) || '?'

  return (
    <aside
      className={`fixed left-0 top-12 h-[calc(100vh-48px)] bg-sidebar flex flex-col border-r border-sidebar-border transition-all duration-300 z-30 ${
        isCollapsed ? 'w-[82px]' : 'w-[250px]'
      }`}
    >
      {/* Action buttons row */}
      <div className="px-4 py-3 flex items-center justify-center">
        {isCollapsed ? (
          <Tooltip text="Expand" position="right" hotkey="[">
            <button
              onClick={onToggle}
              className="p-2 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors cursor-pointer"
            >
              <PanelLeft size={18} />
            </button>
          </Tooltip>
        ) : (
          <div className="flex items-center gap-1">
            <Tooltip text="Search" position="bottom" hotkey="⌘K">
              <button
                onClick={onOpenCommandPalette}
                className="p-2 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors cursor-pointer"
              >
                <Search size={18} />
              </button>
            </Tooltip>
            <Tooltip text="Notifications" position="bottom">
              <button
                className="relative p-2 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors cursor-pointer"
              >
                <Bell size={18} />
              </button>
            </Tooltip>
            <Tooltip text="Collapse" position="bottom" hotkey="[">
              <button
                onClick={onToggle}
                className="p-2 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors cursor-pointer"
              >
                <PanelLeft size={18} />
              </button>
            </Tooltip>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className={`flex-1 px-3 space-y-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
        {navItems.map((item) => {
          const link = (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl transition-all no-drag group ${
                  isActive
                    ? 'font-medium'
                    : 'text-sidebar-foreground/70 hover:text-sidebar-foreground'
                } ${isCollapsed ? 'justify-center' : ''}`
              }
              style={({ isActive }) => ({
                backgroundColor: isActive ? (isCollapsed ? 'var(--sidebar-accent)' : `${item.color}15`) : undefined,
                color: isActive ? (isCollapsed ? 'var(--sidebar-foreground)' : item.color) : undefined
              })}
            >
              <item.icon
                size={22}
                className="flex-shrink-0 transition-colors"
                style={{ color: isCollapsed ? 'var(--sidebar-foreground)' : item.color }}
              />
              {!isCollapsed && <span>{item.label}</span>}
            </NavLink>
          )

          return isCollapsed ? (
            <Tooltip key={item.to} text={item.label} position="right">
              {link}
            </Tooltip>
          ) : (
            link
          )
        })}
      </nav>

      {/* Settings */}
      <div className={`px-3 pb-2 ${isCollapsed ? 'flex justify-center' : ''}`}>
        {isCollapsed ? (
          <Tooltip text="Settings" position="right">
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl transition-all no-drag ${
                  isActive
                    ? 'bg-sidebar-accent font-medium'
                    : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                } justify-center`
              }
            >
              <Settings size={22} className="flex-shrink-0" />
            </NavLink>
          </Tooltip>
        ) : (
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-xl transition-all no-drag ${
                isActive
                  ? 'bg-sidebar-accent font-medium'
                  : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
              }`
            }
          >
            <Settings size={22} className="flex-shrink-0" />
            <span>Settings</span>
          </NavLink>
        )}
      </div>

      {/* User profile */}
      <div className={`relative p-4 border-t border-sidebar-border ${isCollapsed ? 'flex justify-center' : ''}`}>
        {/* Profile menu dropdown */}
        {isProfileMenuOpen && (
          <div
            className={`absolute bottom-full left-3 right-3 mb-2 py-1 rounded-lg shadow-lg border border-border bg-popover ${
              isCollapsed ? 'left-0 right-auto w-48 ml-1' : ''
            }`}
          >
            <button
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
              onClick={() => {
                setIsProfileMenuOpen(false)
                logout()
              }}
            >
              <LogOut size={18} />
              <span>Log out</span>
            </button>
          </div>
        )}

        {isCollapsed ? (
          <Tooltip text={user?.name || user?.login || 'Profile'} position="right">
            <button
              onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              className="no-drag rounded-lg hover:bg-sidebar-accent/50 transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-sidebar-accent flex items-center justify-center text-sidebar-foreground font-medium flex-shrink-0 overflow-hidden">
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.name || user.login}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{userInitial}</span>
                )}
              </div>
            </button>
          </Tooltip>
        ) : (
          <button
            onClick={() => setIsProfileMenuOpen((prev) => !prev)}
            className="no-drag flex items-center gap-3 rounded-lg hover:bg-sidebar-accent/50 transition-colors cursor-pointer w-full p-2 -m-2"
          >
            <div className="w-9 h-9 rounded-full bg-sidebar-accent flex items-center justify-center text-sidebar-foreground font-medium flex-shrink-0 overflow-hidden">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.name || user.login}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{userInitial}</span>
              )}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user?.name || user?.login}
              </p>
              {user?.email && (
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              )}
            </div>
            <ChevronUp
              size={16}
              className={`text-muted-foreground transition-transform duration-200 flex-shrink-0 ${
                !isProfileMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        )}
      </div>
    </aside>
  )
}

export default Sidebar
