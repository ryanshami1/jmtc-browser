const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "JMTC Browser", // Official App Title Name
    icon: path.join(__dirname, 'assets/icon.icns'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webviewTag: true 
    }
  });

  win.webContents.session.setPermissionRequestHandler((webContents, permission, callback) => {
    callback(true);
  });

  win.loadFile('index.html');
  createMacMenu(win);
}

// System Event Receivers for Browser Controls
ipcMain.on('home-search-submit', (event, searchText) => {
  if (win && win.webContents) {
    win.webContents.send('execute-navigation', searchText);
  }
});

ipcMain.on('trigger-add-modal', () => {
  if (win && win.webContents) {
    win.webContents.send('open-add-modal');
  }
});

// Builds the native macOS Menu Bar at the top of the screen next to the Apple logo
function createMacMenu(windowInstance) {
  const template = [
    {
      label: 'JMTC Browser',
      submenu: [
        { label: 'About JMTC Browser', role: 'about' },
        { type: 'separator' },
        { label: 'Hide JMTC Browser', accelerator: 'Command+H', role: 'hide' },
        { label: 'Hide Others', accelerator: 'Command+Shift+H', role: 'hideOthers' },
        { type: 'separator' },
        { label: 'Quit JMTC Browser', accelerator: 'Command+Q', click() { app.quit(); } }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { label: 'Undo', accelerator: 'Command+Z', role: 'undo' },
        { label: 'Redo', accelerator: 'Command+Shift+Z', role: 'redo' },
        { type: 'separator' },
        { label: 'Cut', accelerator: 'Command+X', role: 'cut' },
        { label: 'Copy', accelerator: 'Command+C', role: 'copy' },
        { label: 'Paste', accelerator: 'Command+V', role: 'paste' },
        { label: 'Select All', accelerator: 'Command+A', role: 'selectAll' }
      ]
    },
    {
      label: 'Navigation',
      submenu: [
        {
          label: 'Go to JMTC Wiki',
          accelerator: 'Command+L',
          click() {
            windowInstance.webContents.executeJavaScript(`goTo('https://jmtc-wiki.com')`);
          }
        },
        {
          label: 'Return Home Dashboard',
          accelerator: 'Command+Shift+H',
          click() {
            windowInstance.webContents.executeJavaScript(`document.getElementById('home-btn').click();`);
          }
        },
        { type: 'separator' },
        {
          label: 'Reload Page',
          accelerator: 'Command+R',
          click() {
            windowInstance.webContents.executeJavaScript(`
              const activeTab = getActiveTab();
              if (activeTab) activeTab.webview.reload();
            `);
          }
        }
      ]
    }
  ];
  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

app.on('web-contents-created', (event, contents) => {
  contents.on('will-attach-webview', (javascriptEvent, webPreferences, params) => {
    webPreferences.nodeIntegration = true;
    webPreferences.contextIsolation = false;
  });
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
