import { packager } from '@electron/packager';
import fs from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd(), runtime = path.join(root, 'native', 'llama');
const platform = process.platform, arch = process.arch;
if (!['win32-x64', 'darwin-x64', 'darwin-arm64', 'linux-x64', 'linux-arm64'].includes(platform + '-' + arch)) throw new Error('Unsupported packaging platform.');
await fs.access(path.join(runtime, platform === 'win32' ? 'llama-server.exe' : 'llama-server')).catch(() => { throw new Error('Run npm run runtime:install before packaging.'); });
const metadata = JSON.parse(await fs.readFile(path.join(runtime, 'airlobot-runtime.json'), 'utf8'));
if (metadata.platform !== platform + '-' + arch) throw new Error('Runtime platform mismatch. Run npm run runtime:install again.');
const result = await packager({ dir: root, name: 'AirloBot', platform, arch, out: 'release/standalone', overwrite: true, asar: true,
  ...(platform === 'win32' ? { icon: path.join(root, 'assets', 'airlobot.ico') } : {}), extraResource: [runtime],
  ignore: /^\/(release|data|test|scripts|src|test-results|docs|native|\.github|\.githooks)(\/|$)/ });
console.log('Standalone package:', result.join(', '));
