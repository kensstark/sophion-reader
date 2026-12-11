'use strict';
// Electron main process: the only code in Sophion that runs with Node.js powers.
// It opens one window and loads the built web app from disk. Nothing else.
const { app, BrowserWindow, session } = require('electron');
const path = require('node:path');

// The Vite build output. `npm run build` must have run first.
const INDEX_HTML = path.join(__dirname, '..', 'dist', 'index.html');

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 640,
    minHeight: 480,
    title: 'Sophion',
    backgroundColor: '#050505', // matches the app, so there is no white flash on start
    show: false, // shown on 'ready-to-show' below
    autoHideMenuBar: true,
    webPreferences: {
      // The page is just a website. It gets no Node.js and no Electron APIs.
      contextIsolation: true,
      nodeIntegration: false,
      // Chromium's OS-level renderer sandbox. The snap starts Electron with --no-sandbox
      // (see snap/snapcraft.yaml), which switches this off for every process, so inside
      // the snap this line has no effect and snap confinement is the outer wall instead.
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
      // No preload script on purpose: the app needs nothing from the main process.
    },
  });

  win.once('ready-to-show', () => win.show());

  // Never open extra windows, and never navigate away from the app's own page.
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault();
  });

  win.loadFile(INDEX_HTML);
}

app.whenReady().then(() => {
  const ses = session.defaultSession;

  // No remote content: Sophion is fully offline, so refuse every network request.
  // (Local files are not matched by these patterns.) If something still tries to
  // reach the internet, it is a bug, and this makes it visible instead of silent.
  ses.webRequest.onBeforeRequest(
    { urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] },
    (_details, callback) => callback({ cancel: true }),
  );

  // Deny camera, microphone, geolocation, notifications... Sophion needs none.
  ses.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));

  createWindow();

  // macOS: clicking the dock icon with no window open should open one again.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Quit when the window closes, except on macOS where apps stay alive without windows.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
