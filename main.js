const { app, BrowserWindow, Menu, shell, Tray, nativeImage } = require('electron');
const path = require('path');

// ---- Safety notes ----
// This wrapper does NOT inject any JavaScript into the WhatsApp Web page.
// It only loads https://web.whatsapp.com in a Chromium window with a normal
// browser user agent. contextIsolation is ON and nodeIntegration is OFF,
// so the loaded page has no access to Node/Electron internals.
// Your chats stay exactly as end-to-end encrypted as they are in a browser.

const WA_URL = 'https://web.whatsapp.com/';

// WhatsApp Web checks the user agent; use a current Chrome UA so it doesn't
// show an "unsupported browser" screen.
const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

let mainWindow = null;
let tray = null;
let isQuitting = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 800,
    minWidth: 700,
    minHeight: 500,
    icon: path.join(__dirname, 'build', 'icon.png'),
    title: 'WhatsApp',
    backgroundColor: '#111b21',
    webPreferences: {
      // Security: the page cannot touch Node or Electron APIs.
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      spellcheck: true,
    },
  });

  mainWindow.loadURL(WA_URL, { userAgent: USER_AGENT });

  // Open external links (shared links, media) in the system browser
  // instead of inside the WhatsApp window.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://web.whatsapp.com')) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Keep in-app navigation on WhatsApp only; send anything else to the browser.
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('https://web.whatsapp.com')) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  // Minimize to tray instead of quitting when the window is closed.
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  const iconPath = path.join(__dirname, 'build', 'icon.png');
  const image = nativeImage.createFromPath(iconPath);
  tray = new Tray(image.isEmpty() ? nativeImage.createEmpty() : image);
  tray.setToolTip('WhatsApp');

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Open WhatsApp', click: () => mainWindow.show() },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(contextMenu);
  tray.on('click', () => {
    mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
  });
}

// A trimmed application menu (keeps copy/paste, reload, zoom, devtools).
function createAppMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        { label: 'Reload', accelerator: 'CmdOrCtrl+R', click: () => mainWindow.reload() },
        { type: 'separator' },
        {
          label: 'Quit',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            isQuitting = true;
            app.quit();
          },
        },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { role: 'toggleDevTools' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// Single-instance lock: focus the existing window instead of opening a second.
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    createWindow();
    createAppMenu();
    createTray();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('before-quit', () => {
    isQuitting = true;
  });

  // Keep running in the tray on Linux even when all windows are closed.
  app.on('window-all-closed', () => {
    // Intentionally do nothing so the tray stays alive.
  });
}
