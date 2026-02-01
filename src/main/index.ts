import { app, shell, BrowserWindow, ipcMain, protocol } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { githubService } from './services/github'

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    backgroundColor: '#faf8f5',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// Register custom protocol for OAuth callback
if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient('agentspace', process.execPath, [process.argv[1]])
  }
} else {
  app.setAsDefaultProtocolClient('agentspace')
}

// Handle protocol on macOS
app.on('open-url', async (event, url) => {
  event.preventDefault()
  await handleProtocolUrl(url)
})

// Handle protocol on Windows/Linux (single instance)
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', async (_event, commandLine) => {
    // Someone tried to run a second instance, focus our window
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
    // Handle the protocol URL (Windows/Linux)
    const url = commandLine.find((arg) => arg.startsWith('agentspace://'))
    if (url) {
      await handleProtocolUrl(url)
    }
  })
}

async function handleProtocolUrl(url: string): Promise<void> {
  try {
    const urlObj = new URL(url)

    // Handle OAuth callback
    if (urlObj.host === 'oauth' && urlObj.pathname === '/callback') {
      const code = urlObj.searchParams.get('code')
      if (code) {
        const user = await githubService.handleOAuthCallback(code)
        // Notify renderer of successful auth
        mainWindow?.webContents.send('auth:github-callback', { success: true, user })
      } else {
        const error = urlObj.searchParams.get('error_description') || 'OAuth failed'
        mainWindow?.webContents.send('auth:github-callback', { success: false, error })
      }
    }
  } catch (error) {
    console.error('Failed to handle protocol URL:', error)
    mainWindow?.webContents.send('auth:github-callback', {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}

// Setup IPC handlers
function setupIpcHandlers(): void {
  // GitHub Auth
  ipcMain.handle('github:login', async () => {
    await githubService.startOAuthFlow()
  })

  ipcMain.handle('github:logout', async () => {
    await githubService.logout()
  })

  ipcMain.handle('github:is-authenticated', () => {
    return githubService.isAuthenticated()
  })

  ipcMain.handle('github:get-user', async () => {
    return githubService.getUser()
  })

  // GitHub Data
  ipcMain.handle('github:get-orgs', async () => {
    return githubService.getOrgs()
  })

  ipcMain.handle('github:get-repos', async (_event, options) => {
    return githubService.getRepos(options)
  })

  ipcMain.handle('github:get-org-repos', async (_event, org: string) => {
    return githubService.getOrgRepos(org)
  })

  ipcMain.handle('github:get-repo-prs', async (_event, owner: string, repo: string, state?: string) => {
    return githubService.getRepoPullRequests(owner, repo, state as 'open' | 'closed' | 'all')
  })

  ipcMain.handle('github:get-repo-issues', async (_event, owner: string, repo: string, state?: string) => {
    return githubService.getRepoIssues(owner, repo, state as 'open' | 'closed' | 'all')
  })

  ipcMain.handle('github:get-user-prs', async () => {
    return githubService.getUserPullRequests()
  })

  ipcMain.handle('github:get-user-issues', async () => {
    return githubService.getUserIssues()
  })
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.agentspace')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  setupIpcHandlers()
  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
