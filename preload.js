/**
 * Kanso V5 — Preload Script
 * Context bridge for secure IPC communication.
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    windowControl: (action) => ipcRenderer.send('window-control', action),
    onBackendReady: (callback) => ipcRenderer.on('backend-ready', callback),
});
