const net = require('node:net');
const { execFileSync, spawn } = require('node:child_process');

const port = Number(process.env.PORT || 3001);
const host = '127.0.0.1';

function getProcessOnPort() {
  if (process.platform !== 'win32') return null;
  try {
    const output = execFileSync('powershell.exe', ['-NoProfile', '-Command', `(Get-NetTCPConnection -State Listen -LocalPort ${port} -ErrorAction SilentlyContinue).OwningProcess`], { encoding: 'utf8' }).trim();
    const pid = Number(output.split(/\s+/).filter(Boolean)[0]);
    return Number.isInteger(pid) && pid > 0 ? pid : null;
  } catch {
    return null;
  }
}

function isPortInUse() {
  return new Promise(resolve => {
    const socket = net.createConnection({ host, port });
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('error', () => { socket.destroy(); resolve(false); });
  });
}

(async () => {
  if (await isPortInUse()) {
    const pid = getProcessOnPort();
    if (pid && pid !== process.pid) {
      console.log(`Restarting the existing CHILLNET backend on port ${port}...`);
      try { execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* The process may exit between lookup and termination. */ }
    }

    const deadline = Date.now() + 5000;
    while (await isPortInUse() && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 100));
    if (await isPortInUse()) {
      console.error(`Port ${port} is still in use. Stop the existing process and run npm run dev again.`);
      process.exit(1);
    }
  }

  const nodemonEntry = require.resolve('nodemon/bin/nodemon.js');
  const child = spawn(process.execPath, [nodemonEntry, '--exec', 'ts-node', 'src/index.ts'], {
    cwd: __dirname + '/..',
    stdio: 'inherit',
    env: process.env,
  });

  child.on('exit', code => process.exit(code ?? 0));
  child.on('error', error => {
    console.error(`Unable to start CHILLNET backend: ${error.message}`);
    process.exit(1);
  });
})();
