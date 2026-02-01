import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  // GitHub Auth
  loginWithGithub: (): Promise<void> => ipcRenderer.invoke('auth:github-login'),
  logout: (): Promise<void> => ipcRenderer.invoke('auth:logout'),
  getUser: (): Promise<unknown> => ipcRenderer.invoke('auth:get-user'),

  // Workspaces
  listWorkspaces: (): Promise<unknown[]> => ipcRenderer.invoke('workspace:list'),
  createWorkspace: (name: string): Promise<unknown> => ipcRenderer.invoke('workspace:create', name),
  openWorkspace: (id: string): Promise<void> => ipcRenderer.invoke('workspace:open', id),

  // Projects
  listProjects: (workspaceId: string): Promise<unknown[]> =>
    ipcRenderer.invoke('project:list', workspaceId),
  createProject: (workspaceId: string, name: string): Promise<unknown> =>
    ipcRenderer.invoke('project:create', workspaceId, name),

  // Beads
  beadsInit: (projectPath: string): Promise<void> => ipcRenderer.invoke('beads:init', projectPath),
  beadsReady: (projectPath: string): Promise<unknown[]> =>
    ipcRenderer.invoke('beads:ready', projectPath),
  beadsList: (projectPath: string): Promise<unknown[]> =>
    ipcRenderer.invoke('beads:list', projectPath),
  beadsCreate: (projectPath: string, title: string): Promise<unknown> =>
    ipcRenderer.invoke('beads:create', projectPath, title),

  // Terminal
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
