const fs = require('fs');
const net = require('net');
const path = require('path');
const { spawn } = require('child_process');

const MYSQL_ROOT = 'C:\\Program Files\\MySQL\\MySQL Server 8.4';
const MYSQL_EXE = path.join(MYSQL_ROOT, 'bin', 'mysqld.exe');
const MYSQL_CONFIG = path.join(__dirname, '..', '.local-mysql', 'my.ini');

function isLocalHost(host) {
  const value = String(host || '127.0.0.1').trim().toLowerCase();
  return value === '127.0.0.1' || value === 'localhost' || value === '::1';
}

function isPortOpen(host, port, timeoutMs = 400) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    const done = (result) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => done(true));
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false));
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function ensureLocalMysql() {
  const host = process.env.MYSQL_HOST || '127.0.0.1';
  const port = Number(process.env.MYSQL_PORT || 3306);

  if (!isLocalHost(host)) return;
  if (await isPortOpen(host, port)) return;

  if (process.platform !== 'win32') return;
  if (!fs.existsSync(MYSQL_EXE) || !fs.existsSync(MYSQL_CONFIG)) return;

  console.log('ℹ️  MySQL is not running. Starting local MySQL 8.4...');
  const child = spawn(MYSQL_EXE, [`--defaults-file=${MYSQL_CONFIG}`], {
    cwd: MYSQL_ROOT,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();

  for (let attempt = 0; attempt < 30; attempt += 1) {
    await wait(500);
    if (await isPortOpen(host, port)) {
      console.log(`✅ Local MySQL started on ${host}:${port}`);
      return;
    }
  }

  throw new Error(`Local MySQL did not start on ${host}:${port}. Check backend/.local-mysql/mysql-error.log.`);
}

module.exports = { ensureLocalMysql };
