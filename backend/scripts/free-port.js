const { execSync } = require('child_process');

const targetPort = process.env.PORT || '5000';

function killPortOnWindows(port) {
  try {
    const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    const pids = [...new Set(
      output
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => line.split(/\s+/).pop())
        .filter((value) => /^\d+$/.test(value))
    )];

    if (pids.length === 0) {
      return;
    }

    for (const pid of pids) {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
        console.log(`Freed port ${port} by stopping PID ${pid}`);
      } catch (error) {
        console.warn(`Could not stop PID ${pid} on port ${port}`);
      }
    }
  } catch (error) {
    // No listener found or netstat unavailable.
  }
}

if (process.platform === 'win32') {
  killPortOnWindows(targetPort);
} else {
  console.log(`Skipping automatic port cleanup on ${process.platform}; start a single backend instance manually if port ${targetPort} is already in use.`);
}
