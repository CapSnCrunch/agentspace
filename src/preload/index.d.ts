import { ElectronAPI } from '@electron-toolkit/preload'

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

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      github: {
        login: () => Promise<void>
        logout: () => Promise<void>
        isAuthenticated: () => Promise<boolean>
        getUser: () => Promise<GitHubUser>
        getOrgs: () => Promise<GitHubOrg[]>
        getRepos: (options?: { sort?: string; per_page?: number }) => Promise<GitHubRepo[]>
        getOrgRepos: (org: string) => Promise<GitHubRepo[]>
        getRepoPRs: (owner: string, repo: string, state?: string) => Promise<GitHubPullRequest[]>
        getRepoIssues: (owner: string, repo: string, state?: string) => Promise<GitHubIssue[]>
        getUserPRs: () => Promise<GitHubPullRequest[]>
        getUserIssues: () => Promise<GitHubIssue[]>
        onAuthCallback: (
          callback: (result: { success: boolean; user?: GitHubUser; error?: string }) => void
        ) => () => void
      }
      listWorkspaces: () => Promise<unknown[]>
      createWorkspace: (name: string) => Promise<unknown>
      openWorkspace: (id: string) => Promise<void>
      listProjects: (workspaceId: string) => Promise<unknown[]>
      createProject: (workspaceId: string, name: string) => Promise<unknown>
      beadsInit: (projectPath: string) => Promise<void>
      beadsReady: (projectPath: string) => Promise<unknown[]>
      beadsList: (projectPath: string) => Promise<unknown[]>
      beadsCreate: (projectPath: string, title: string) => Promise<unknown>
      terminalCreate: () => Promise<string>
      terminalWrite: (sessionId: string, data: string) => void
      terminalResize: (sessionId: string, cols: number, rows: number) => void
      onTerminalData: (callback: (sessionId: string, data: string) => void) => () => void
    }
  }
}
