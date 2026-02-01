import { BrowserWindow, safeStorage, shell } from 'electron'
import { net } from 'electron'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'

// GitHub OAuth configuration
// You'll need to create an OAuth App at https://github.com/settings/developers
// Set the callback URL to: agentspace://oauth/callback
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID || 'YOUR_CLIENT_ID'
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET || 'YOUR_CLIENT_SECRET'
const GITHUB_REDIRECT_URI = 'agentspace://oauth/callback'
const GITHUB_SCOPES = ['repo', 'read:org', 'read:user', 'user:email']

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

class GitHubService {
  private accessToken: string | null = null
  private tokenPath: string

  constructor() {
    const userDataPath = app.getPath('userData')
    const configDir = join(userDataPath, 'config')
    if (!existsSync(configDir)) {
      mkdirSync(configDir, { recursive: true })
    }
    this.tokenPath = join(configDir, 'github-token')
    this.loadToken()
  }

  private loadToken(): void {
    try {
      if (existsSync(this.tokenPath)) {
        const encrypted = readFileSync(this.tokenPath)
        if (safeStorage.isEncryptionAvailable()) {
          this.accessToken = safeStorage.decryptString(encrypted)
        }
      }
    } catch (error) {
      console.error('Failed to load GitHub token:', error)
      this.accessToken = null
    }
  }

  private saveToken(token: string): void {
    try {
      if (safeStorage.isEncryptionAvailable()) {
        const encrypted = safeStorage.encryptString(token)
        writeFileSync(this.tokenPath, encrypted)
      }
      this.accessToken = token
    } catch (error) {
      console.error('Failed to save GitHub token:', error)
    }
  }

  private clearToken(): void {
    try {
      if (existsSync(this.tokenPath)) {
        writeFileSync(this.tokenPath, '')
      }
      this.accessToken = null
    } catch (error) {
      console.error('Failed to clear GitHub token:', error)
    }
  }

  isAuthenticated(): boolean {
    return this.accessToken !== null
  }

  getAuthUrl(): string {
    const params = new URLSearchParams({
      client_id: GITHUB_CLIENT_ID,
      redirect_uri: GITHUB_REDIRECT_URI,
      scope: GITHUB_SCOPES.join(' '),
      state: Math.random().toString(36).substring(7)
    })
    return `https://github.com/login/oauth/authorize?${params.toString()}`
  }

  async startOAuthFlow(): Promise<void> {
    const authUrl = this.getAuthUrl()
    await shell.openExternal(authUrl)
  }

  async handleOAuthCallback(code: string): Promise<GitHubUser> {
    // Exchange code for access token
    const tokenResponse = await this.fetchJson<{ access_token: string; token_type: string }>(
      'https://github.com/login/oauth/access_token',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          client_id: GITHUB_CLIENT_ID,
          client_secret: GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: GITHUB_REDIRECT_URI
        })
      }
    )

    if (!tokenResponse.access_token) {
      throw new Error('Failed to get access token')
    }

    this.saveToken(tokenResponse.access_token)

    // Fetch user info
    return this.getUser()
  }

  async logout(): Promise<void> {
    this.clearToken()
  }

  private async fetchJson<T>(url: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        ...(this.accessToken && { Authorization: `Bearer ${this.accessToken}` })
      }
    })

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`)
    }

    return response.json()
  }

  async getUser(): Promise<GitHubUser> {
    const user = await this.fetchJson<GitHubUser>('https://api.github.com/user')

    // Fetch primary email if not public
    if (!user.email) {
      try {
        const emails = await this.fetchJson<Array<{ email: string; primary: boolean }>>(
          'https://api.github.com/user/emails'
        )
        const primary = emails.find((e) => e.primary)
        if (primary) {
          user.email = primary.email
        }
      } catch {
        // Email access might not be available
      }
    }

    return user
  }

  async getOrgs(): Promise<GitHubOrg[]> {
    return this.fetchJson<GitHubOrg[]>('https://api.github.com/user/orgs')
  }

  async getRepos(options?: { sort?: 'updated' | 'pushed' | 'full_name'; per_page?: number }): Promise<GitHubRepo[]> {
    const params = new URLSearchParams({
      sort: options?.sort || 'updated',
      per_page: String(options?.per_page || 30)
    })
    return this.fetchJson<GitHubRepo[]>(`https://api.github.com/user/repos?${params}`)
  }

  async getOrgRepos(org: string): Promise<GitHubRepo[]> {
    return this.fetchJson<GitHubRepo[]>(`https://api.github.com/orgs/${org}/repos?sort=updated&per_page=30`)
  }

  async getRepoPullRequests(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'open'): Promise<GitHubPullRequest[]> {
    return this.fetchJson<GitHubPullRequest[]>(
      `https://api.github.com/repos/${owner}/${repo}/pulls?state=${state}&per_page=30`
    )
  }

  async getRepoIssues(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'open'): Promise<GitHubIssue[]> {
    return this.fetchJson<GitHubIssue[]>(
      `https://api.github.com/repos/${owner}/${repo}/issues?state=${state}&per_page=30`
    )
  }

  async getUserPullRequests(): Promise<GitHubPullRequest[]> {
    // Search for PRs authored by the current user
    const user = await this.getUser()
    const response = await this.fetchJson<{ items: GitHubPullRequest[] }>(
      `https://api.github.com/search/issues?q=type:pr+author:${user.login}+is:open&sort=updated&per_page=30`
    )
    return response.items
  }

  async getUserIssues(): Promise<GitHubIssue[]> {
    // Search for issues assigned to the current user
    const user = await this.getUser()
    const response = await this.fetchJson<{ items: GitHubIssue[] }>(
      `https://api.github.com/search/issues?q=type:issue+assignee:${user.login}+is:open&sort=updated&per_page=30`
    )
    return response.items
  }
}

export const githubService = new GitHubService()
