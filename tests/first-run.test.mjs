// First-run provisioning: a clean profile must end up with the YouMeOS plugins.
// Runs against compiled output (see the "test" script). Never touches the network,
// a real profile, or pkexec: downloads come from a local server and getcap is stubbed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const AdmZip = require('adm-zip');
const { DEFAULT_PLUGINS } = require('../dist/main/engine/plugin-updater.js');
const { setupEmbeddedEnvironment } = require('../dist/main/engine/embedded-setup.js');
const { setupDockerEnvironment } = require('../dist/main/engine/docker-setup.js');
const { classifyEngineError } = require('../dist/main/engine/error-classifier.js');

const REQUIRED = [
  ['xophz-compass', 'xophz-compass.php'],
  ['xophz-compass-event-horizon', 'xophz-compass-event-horizon.php']
];

function pluginZip(slug, mainFile) {
  const zip = new AdmZip();
  zip.addFile(`${slug}-main/${mainFile}`, Buffer.from('<?php\n/* Version: 9.9.9 */\n'));
  zip.addFile(`${slug}-main/public/app.js`, Buffer.from('ok'));
  return zip.toBuffer();
}

// A profile where everything except the YouMeOS plugins is already in place,
// which is what the published build produced.
function makeProfile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'microverse-test-'));
  const write = (rel, body = '') => {
    const file = path.join(dir, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, body);
  };
  write(`data/bin/${process.platform === 'win32' ? 'frankenphp.exe' : 'frankenphp'}`);
  write('data/embedded/wp-core/wp-includes/version.php', '<?php');
  write('data/embedded/wp-core/wp-content/index.php', '<?php');
  write('wp-content/plugins/sqlite-database-integration/db.copy', '<?php');
  write('docker/nginx/certs/cert.pem');
  write('docker/nginx/certs/key.pem');
  return dir;
}

async function withServer(t, handler) {
  const requests = [];
  const server = http.createServer((req, res) => {
    requests.push(req.url);
    handler(req, res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  const originals = DEFAULT_PLUGINS.map((p) => p.url);
  for (const p of DEFAULT_PLUGINS) p.url = `http://127.0.0.1:${server.address().port}/${p.slug}`;

  const stubBin = fs.mkdtempSync(path.join(os.tmpdir(), 'microverse-bin-'));
  fs.writeFileSync(path.join(stubBin, 'getcap'), '#!/bin/sh\necho cap_net_bind_service=ep\n', { mode: 0o755 });
  const originalPath = process.env.PATH;
  process.env.PATH = `${stubBin}${path.delimiter}${originalPath}`;

  t.after(() => {
    server.closeAllConnections();
    server.close();
    DEFAULT_PLUGINS.forEach((p, i) => { p.url = originals[i]; });
    process.env.PATH = originalPath;
    fs.rmSync(stubBin, { recursive: true, force: true });
  });
  return requests;
}

const serveZips = (req, res) => {
  const slug = req.url.slice(1);
  res.end(pluginZip(slug, `${slug}.php`));
};

const engines = [
  ['embedded', setupEmbeddedEnvironment],
  ['docker', setupDockerEnvironment]
];

for (const [name, setup] of engines) {
  test(`${name}: a clean profile gets the YouMeOS plugins`, async (t) => {
    const requests = await withServer(t, serveZips);
    const dir = makeProfile();
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

    await setup(dir, () => {});

    for (const [slug, main] of REQUIRED) {
      const pluginDir = path.join(dir, 'wp-content/plugins', slug);
      assert.ok(fs.existsSync(path.join(pluginDir, main)), `${slug} is installed`);
      assert.ok(fs.existsSync(path.join(pluginDir, 'public/app.js')), `${slug} is complete`);
    }
    assert.equal(requests.length, 2);

    await setup(dir, () => {});
    assert.equal(requests.length, 2, 'a second start downloads nothing');
  });

  test(`${name}: a failed download stops the start with a retryable error`, async (t) => {
    let calls = 0;
    await withServer(t, (req, res) => {
      calls += 1;
      if (calls === 1) return serveZips(req, res);
      // Connection drops halfway through the second plugin.
      res.write('partial');
      setTimeout(() => res.destroy(), 20);
    });
    const dir = makeProfile();
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

    const error = await setup(dir, () => {}).then(() => null, (e) => e);
    assert.ok(error, 'setup rejects instead of starting plain WordPress');
    const info = classifyEngineError({ rawError: error.message, activePort: 80 });
    assert.equal(info.code, 'DOWNLOAD_FAILED');
    assert.equal(info.actionType, 'retry');

    const second = path.join(dir, 'wp-content/plugins', REQUIRED[1][0]);
    assert.ok(!fs.existsSync(second), 'no half-installed plugin is left behind');
  });
}

test('an installed plugin is never replaced on start', async (t) => {
  const requests = await withServer(t, serveZips);
  const dir = makeProfile();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [slug, main] of REQUIRED) {
    fs.mkdirSync(path.join(dir, 'wp-content/plugins', slug), { recursive: true });
    fs.writeFileSync(path.join(dir, 'wp-content/plugins', slug, main), 'mine');
  }

  await setupEmbeddedEnvironment(dir, () => {});

  assert.equal(requests.length, 0);
  for (const [slug, main] of REQUIRED) {
    assert.equal(fs.readFileSync(path.join(dir, 'wp-content/plugins', slug, main), 'utf8'), 'mine');
  }
});

test('being offline is reported as a download problem', () => {
  const info = classifyEngineError({
    rawError: 'Failed to download https://wordpress.org/latest.zip: getaddrinfo ENOTFOUND wordpress.org'
  });
  assert.equal(info.code, 'DOWNLOAD_FAILED');
});
