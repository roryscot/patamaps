#!/usr/bin/env node
// Assemble one already-built native target into an offline npm tarball.
import { copyFileSync, constants, lstatSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const [nativeArg, outputArg, ...extra] = process.argv.slice(2);
if (!nativeArg || !outputArg || extra.length) {
  console.error('Usage: node scripts/pack-local.mjs <built-native-dir> <new-output-dir>');
  process.exit(2);
}
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const native = resolve(nativeArg);
const output = resolve(outputArg);
const binaries = readdirSync(native).filter(name => /^patamaps-node\.[a-z0-9-]+\.node$/.test(name));
if (binaries.length !== 1) throw new Error('Expected exactly one platform-specific Patamaps binary');
for (const name of ['index.js', binaries[0]]) {
  if (!lstatSync(join(native, name)).isFile()) throw new Error(`Expected a regular build output: ${name}`);
}
// The output must be new; never overwrite or clean up an existing directory.
mkdirSync(output);
const stage = join(output, 'package');
const artifacts = join(output, 'artifacts');
const cache = join(output, 'npm-cache');
mkdirSync(stage);
mkdirSync(join(stage, 'native'));
mkdirSync(artifacts);
mkdirSync(cache);
for (const name of ['package.json', 'index.mjs', 'index.d.ts', 'README.md']) {
  copyFileSync(join(root, name), join(stage, name), constants.COPYFILE_EXCL);
}
copyFileSync(join(root, 'native', 'package.json'), join(stage, 'native', 'package.json'), constants.COPYFILE_EXCL);
for (const name of ['index.js', binaries[0]]) {
  copyFileSync(join(native, name), join(stage, 'native', name), constants.COPYFILE_EXCL);
}
const result = spawnSync('npm', ['pack', stage, '--offline', '--ignore-scripts', '--no-audit', '--no-fund', '--pack-destination', artifacts, '--cache', cache, '--json'], {
  encoding: 'utf8', env: {...process.env, npm_config_update_notifier: 'false'}
});
if (result.error) throw result.error;
if (result.status !== 0) {
  process.stderr.write(result.stderr);
  process.exit(result.status ?? 1);
}
const packed = JSON.parse(result.stdout);
if (packed.length !== 1 || !packed[0].filename) throw new Error('Unexpected npm pack result');
console.log(join(artifacts, packed[0].filename));
