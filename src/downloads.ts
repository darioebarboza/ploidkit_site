import fs from 'node:fs';
import path from 'node:path';

// The downloads the release CI put in public/downloads, read at build time.
export interface Download {
  file: string;
  sha256: string;
  size: number;
  os: string;
  arch: string;
  label: string;
}

export interface Release {
  version: string;
  files: Download[];
}

const root = path.join(process.cwd(), 'public', 'downloads');

const systems: Record<string, string> = { linux: 'Linux', darwin: 'macOS', windows: 'Windows' };
const processors: Record<string, Record<string, string>> = {
  darwin: { arm64: 'Apple silicon', amd64: 'Intel' },
  default: { amd64: 'x86-64', arm64: 'ARM64' },
};

function versionKey(v: string): number[] {
  return v.replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
}

export function latestVersion(): string | undefined {
  try {
    return fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim() || undefined;
  } catch {
    return undefined;
  }
}

// The releases, newest first; plugin names the plugin-only zip.
export function releases(plugin = 'Plugin only (zip)'): Release[] {
  if (!fs.existsSync(root)) return [];
  const versions = fs
    .readdirSync(root)
    .filter((d) => /^v\d+\.\d+\.\d+$/.test(d))
    .sort((a, b) => {
      const [x, y] = [versionKey(a), versionKey(b)];
      return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
    });
  return versions.map((version) => {
    const dir = path.join(root, version);
    let sums: [string, string][] = [];
    try {
      sums = fs
        .readFileSync(path.join(dir, 'SHA256SUMS'), 'utf8')
        .split('\n')
        .map((line) => line.trim().split(/\s+\*?/) as [string, string])
        .filter((parts) => parts.length === 2 && parts[1]);
    } catch {}
    const files = sums
      .filter(([, file]) => fs.existsSync(path.join(dir, file)))
      .map(([sha256, file]) => {
        const size = fs.statSync(path.join(dir, file)).size;
        const m = file.match(/^ploid_v[\d.]+_([a-z]+)_([a-z0-9]+)\.(tar\.gz|zip)$/);
        if (m) {
          const [, os, arch] = m;
          const label = `${systems[os] ?? os} · ${(processors[os] ?? processors.default)[arch] ?? arch}`;
          return { file, sha256, size, os, arch, label };
        }
        return { file, sha256, size, os: 'plugin', arch: '', label: plugin };
      });
    const order = ['darwin', 'linux', 'windows', 'plugin'];
    files.sort((a, b) => order.indexOf(a.os) - order.indexOf(b.os) || b.arch.localeCompare(a.arch));
    return { version, files };
  });
}

export function size(bytes: number): string {
  return bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1e3)} kB`;
}
