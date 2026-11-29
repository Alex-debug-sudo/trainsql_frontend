const { app, BrowserWindow } = require('electron');
const { spawn } = require('child_process');

const path = require('path');

const frontendPath = path.join(__dirname, '../../trainsql_frontend');
const backendPath = path.join(__dirname, '../../../TrainSQL_backend');

const createWindow = () => {
  const window = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 650,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  window.loadURL('http://localhost:3001');
};

app.whenReady().then(() => {
  spawn('pnpm', ['run', 'start:dev'], {
    cwd: backendPath,
    shell: false,
    stdio: 'inherit',
  });

  spawn('pnpm', ['run', 'dev'], {
    cwd: frontendPath,
    shell: false,
    stdio: 'inherit',
  });

  createWindow();
});
