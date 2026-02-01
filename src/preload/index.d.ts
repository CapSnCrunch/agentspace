import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      loginWithGithub: () => Promise<void>
      logout: () => Promise<void>
      getUser: () => Promise<unknown>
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
