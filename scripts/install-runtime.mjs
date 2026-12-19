// Explicit developer/build step. The installed app never downloads executable code.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const platform = process.platform + '-' + process.arch;
let lock = JSON.parse(await fs.readFile(new URL('./runtime-lock.json', import.meta.url), 'utf8'));
if (platform !== lock.platform) {
  const unix = JSON.parse(await fs.readFile(new URL('./runtime-unix-lock.json', import.meta.url), 'utf8'));
  const asset = unix.assets[platform];
  if (!asset) throw new Error('Unsupported runtime platform: ' + platform);
  lock = { engine: unix.engine, release: unix.release, license: unix.license, platform, ...asset,
    url: 'https://github.com/ggml-org/llama.cpp/releases/download/' + unix.release + '/' + asset.asset };
}
const staging = path.join(root, 'native'), destination = path.join(staging, 'llama'), zip = path.join(staging, lock.asset);
await fs.mkdir(staging, { recursive: true });
const response = await fetch(lock.url);
if (!response.ok) throw new Error(`Runtime download failed (${response.status}).`);
const bytes = Buffer.from(await response.arrayBuffer());
if (createHash('sha256').update(bytes).digest('hex') !== lock.sha256) throw new Error('Runtime checksum mismatch. Nothing was installed.');
await fs.writeFile(zip, bytes);
// Arguments travel in the environment, never interpolated into shell code.
if (process.platform === 'win32') {
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Expand-Archive -LiteralPath $env:AIRLO_RUNTIME_ZIP -DestinationPath $env:AIRLO_RUNTIME_TARGET -Force'], { windowsHide: true, env: { ...process.env, AIRLO_RUNTIME_ZIP: zip, AIRLO_RUNTIME_TARGET: destination } });
} else {
  const unpack = await fs.mkdtemp(path.join(staging, 'unpack-'));
  try {
    execFileSync('tar', ['-xzf', zip, '-C', unpack]);
    async function findServer(dir) {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      if (entries.some(e => e.isFile() && e.name === 'llama-server')) return dir;
      for (const e of entries.filter(e => e.isDirectory())) {
        const found = await findServer(path.join(dir, e.name));
        if (found) return found;
      }
    }
    const source = await findServer(unpack);
    if (!source) throw new Error('Runtime archive does not contain llama-server.');
    await fs.cp(source, destination, { recursive: true, force: true, verbatimSymlinks: true });
    await fs.chmod(path.join(destination, 'llama-server'), 0o755);
  } finally { await fs.rm(unpack, { recursive: true, force: true }); }
}
const license = await fetch(lock.license); if (!license.ok) throw new Error('Could not obtain the engine license.');
await fs.writeFile(path.join(destination, 'LICENSE-llama.cpp.txt'), await license.text());
await fs.writeFile(path.join(destination, 'airlobot-runtime.json'), JSON.stringify(lock, null, 2));
await fs.unlink(zip);
console.log(`Installed checksum-verified ${lock.engine} ${lock.release} (${lock.platform}).`);
