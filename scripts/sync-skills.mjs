#!/usr/bin/env node
// Sync skills from the plugin repo into .skills-tmp/ for build-time consumption.
// Idempotent: if .skills-tmp/ exists and was updated < 60s ago, skips.
// In CI: the deploy workflow runs this directly.

import { existsSync, statSync, mkdirSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

const PLUGIN_REPO = 'https://github.com/stencil-pub/stencil.git';
const TMP_DIR = resolve(process.cwd(), '.skills-tmp');
const STALE_AFTER_SECONDS = 60;

function log(msg) {
  process.stderr.write(`[skills:sync] ${msg}\n`);
}

function isFresh() {
  if (!existsSync(TMP_DIR)) return false;
  try {
    const age = (Date.now() - statSync(TMP_DIR).mtimeMs) / 1000;
    return age < STALE_AFTER_SECONDS;
  } catch {
    return false;
  }
}

if (isFresh()) {
  log(`${TMP_DIR} is fresh, skipping clone`);
  process.exit(0);
}

if (existsSync(TMP_DIR)) {
  log(`removing stale ${TMP_DIR}`);
  rmSync(TMP_DIR, { recursive: true, force: true });
}

log(`cloning ${PLUGIN_REPO} → ${TMP_DIR}`);
try {
  execSync(`git clone --depth=1 ${PLUGIN_REPO} ${TMP_DIR}`, { stdio: 'inherit' });
  log('done');
} catch (err) {
  log(`WARNING: clone failed (likely the plugin repo does not exist yet).`);
  log(`Creating empty ${TMP_DIR}/skills/ so build can proceed.`);
  mkdirSync(resolve(TMP_DIR, 'skills'), { recursive: true });
}
