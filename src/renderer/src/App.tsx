import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import HomePage from './pages/HomePage'
import DashboardPage from './pages/DashboardPage'
import WorkspacesPage from './pages/WorkspacesPage'
import AgentsPage from './pages/AgentsPage'
import TasksPage from './pages/TasksPage'
import SettingsPage from './pages/SettingsPage'
import AppLayout from './components/layout/AppLayout'

function App(): React.ReactElement {
  const { isAuthenticated, checkAuth, setupAuthCallback } = useAuthStore()

  useEffect(() => {
    // Check if already authenticated on mount
    checkAuth()

    // Set up listener for OAuth callback
    const unsubscribe = setupAuthCallback()
    return () => unsubscribe()
  }, [checkAuth, setupAuthCallback])

  return (
    <Routes>
      {!isAuthenticated ? (
        <Route path="*" element={<HomePage />} />
      ) : (
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="workspaces" element={<WorkspacesPage />} />
          <Route path="agents" element={<AgentsPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      )}
    </Routes>
  )
}

export default App
