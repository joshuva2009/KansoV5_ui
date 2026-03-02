/**
 * Kanso V5 — Electron Main Process
 * Frameless window, auto-spawns Python backend, IPC for window controls.
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const http = require('http');

process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';

let mainWindow = null;
let pythonProcess = null;

// ── Spawn Python Backend ──────────────────────────────────────────────────
function startBackend() {
    const backendDir = path.join(__dirname, 'backend');
    const serverScript = path.join(backendDir, 'server.py');

    pythonProcess = spawn('python', [serverScript], {
        cwd: backendDir,
        stdio: ['pipe', 'pipe', 'pipe'],
        env: { ...process.env, PYTHONUNBUFFERED: '1' }
    });

    pythonProcess.stdout.on('data', (data) => {
        console.log(`[Backend] ${data.toString().trim()}`);
    });

    pythonProcess.stderr.on('data', (data) => {
        console.log(`[Backend] ${data.toString().trim()}`);
    });

    pythonProcess.on('error', (err) => {
        console.error('[Backend] Failed to start:', err.message);
    });

    pythonProcess.on('exit', (code) => {
        console.log(`[Backend] Exited with code ${code}`);
        pythonProcess = null;
    });
}

// ── Wait for Backend Ready ────────────────────────────────────────────────
function waitForBackend(maxWaitMs = 60000) {
    return new Promise((resolve) => {
        const start = Date.now();
        const check = () => {
            if (Date.now() - start > maxWaitMs) {
                console.log('[Backend] Timeout — loading UI anyway (demo mode)');
                resolve(false);
                return;
            }
            const req = http.get('http://127.0.0.1:8000/', (res) => {
                if (res.statusCode === 200) {
                    resolve(true);
                } else {
                    setTimeout(check, 500);
                }
            });
            req.on('error', () => setTimeout(check, 500));
            req.setTimeout(2000, () => {
                req.destroy();
                setTimeout(check, 500);
            });
        };
        check();
    });
}

// ── Create Window ─────────────────────────────────────────────────────────
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 1000,
        minHeight: 700,
        frame: false,
        icon: path.join(__dirname, 'assets', 'icon.png'),
        titleBarStyle: 'hidden',
        backgroundColor: '#D6CEBC',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
        show: false,
    });

    mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// ── IPC Handlers ──────────────────────────────────────────────────────────
ipcMain.on('window-control', (event, action) => {
    if (!mainWindow) return;
    switch (action) {
        case 'minimize': mainWindow.minimize(); break;
        case 'maximize':
            mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
            break;
        case 'close': mainWindow.close(); break;
    }
});

// ── App Lifecycle ─────────────────────────────────────────────────────────
app.whenReady().then(async () => {
    startBackend();
    createWindow();

    // Wait for backend in the background (UI will show demo mode until ready)
    const backendReady = await waitForBackend();
    if (backendReady && mainWindow) {
        mainWindow.webContents.send('backend-ready');
    }
});

app.on('window-all-closed', () => {
    if (pythonProcess) {
        pythonProcess.kill();
        pythonProcess = null;
    }
    app.quit();
});

app.on('before-quit', () => {
    if (pythonProcess) {
        pythonProcess.kill();
        pythonProcess = null;
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
