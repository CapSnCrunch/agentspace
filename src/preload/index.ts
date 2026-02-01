import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

export interface GitHubUser {
  id: number
  login: string
  name: string | null
  email: string | null
  avatar_url: string
}

export interface GitHubOrg {
  id: number
  login: string
  avatar_url: string
  description: string | null
}

export interface GitHubRepo {
  id: number
  name: string
  full_name: string
  private: boolean
  description: string | null
  html_url: string
  clone_url: string
  ssh_url: string
  default_branch: string
  owner: {
    login: string
    avatar_url: string
  }
}

export interface GitHubPullRequest {
  id: number
  number: number
  title: string
  state: 'open' | 'closed'
  html_url: string
  user: {
    login: string
    avatar_url: string
  }
  created_at: string
  updated_at: string
}

export interface GitHubIssue {
  id: number
  number: number
  title: string
  state: 'open' | 'closed'
  html_url: string
  user: {
    login: string
    avatar_url: string
  }
  labels: Array<{ name: string; color: string }>
  created_at: string
  updated_at: string
}

const api = {
  // GitHub Auth
  github: {
    login: (): Promise<void> => ipcRenderer.invoke('github:login'),
    logout: (): Promise<void> => ipcRenderer.invoke('github:logout'),
    isAuthenticated: (): Promise<boolean> => ipcRenderer.invoke('github:is-authenticated'),
    getUser: (): Promise<GitHubUser> => ipcRenderer.invoke('github:get-user'),

    // GitHub Data
    getOrgs: (): Promise<GitHubOrg[]> => ipcRenderer.invoke('github:get-orgs'),
    getRepos: (options?: { sort?: string; per_page?: number }): Promise<GitHubRepo[]> =>
      ipcRenderer.invoke('github:get-repos', options),
    getOrgRepos: (org: string): Promise<GitHubRepo[]> => ipcRenderer.invoke('github:get-org-repos', org),
    getRepoPRs: (owner: string, repo: string, state?: string): Promise<GitHubPullRequest[]> =>
      ipcRenderer.invoke('github:get-repo-prs', owner, repo, state),
    getRepoIssues: (owner: string, repo: string, state?: string): Promise<GitHubIssue[]> =>
      ipcRenderer.invoke('github:get-repo-issues', owner, repo, state),
    getUserPRs: (): Promise<GitHubPullRequest[]> => ipcRenderer.invoke('github:get-user-prs'),
    getUserIssues: (): Promise<GitHubIssue[]> => ipcRenderer.invoke('github:get-user-issues'),

    // OAuth callback listener
    onAuthCallback: (
      callback: (result: { success: boolean; user?: GitHubUser; error?: string }) => void
    ): (() => void) => {
      const handler = (
        _event: Electron.IpcRendererEvent,
        result: { success: boolean; user?: GitHubUser; error?: string }
      ): void => {
        callback(result)
      }
      ipcRenderer.on('auth:github-callback', handler)
      return () => ipcRenderer.removeListener('auth:github-callback', handler)
    }
  },

  // Workspaces (placeholder)
  listWorkspaces: (): Promise<unknown[]> => ipcRenderer.invoke('workspace:list'),
  createWorkspace: (name: string): Promise<unknown> => ipcRenderer.invoke('workspace:create', name),
  openWorkspace: (id: string): Promise<void> => ipcRenderer.invoke('workspace:open', id),

  // Projects (placeholder)
  listProjects: (workspaceId: string): Promise<unknown[]> =>
    ipcRenderer.invoke('project:list', workspaceId),
  createProject: (workspaceId: string, name: string): Promise<unknown> =>
    ipcRenderer.invoke('project:create', workspaceId, name),

  // Beads (placeholder)
  beadsInit: (projectPath: string): Promise<void> => ipcRenderer.invoke('beads:init', projectPath),
  beadsReady: (projectPath: string): Promise<unknown[]> =>
    ipcRenderer.invoke('beads:ready', projectPath),
  beadsList: (projectPath: string): Promise<unknown[]> =>
    ipcRenderer.invoke('beads:list', projectPath),
  beadsCreate: (projectPath: string, title: string): Promise<unknown> =>
    ipcRenderer.invoke('beads:create', projectPath, title),

  // Terminal (placeholder)
  terminalCreate: (): Promise<string> => ipcRenderer.invoke('terminal:create'),
  terminalWrite: (sessionId: string, data: string): void =>
    ipcRenderer.send('terminal:write', sessionId, data),
  terminalResize: (sessionId: string, cols: number, rows: number): void =>
    ipcRenderer.send('terminal:resize', sessionId, cols, rows),
  onTerminalData: (callback: (sessionId: string, data: string) => void): (() => void) => {
    const handler = (_: unknown, sessionId: string, data: string): void => callback(sessionId, data)
    ipcRenderer.on('terminal:data', handler)
    return () => ipcRenderer.removeListener('terminal:data', handler)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
