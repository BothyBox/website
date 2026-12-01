#!/usr/bin/env node
// The site is built from two repositories: this one, and the product at the ref product.json pins (its guide pages,
// the console's stylesheets, and the two files the console tests compare against). This puts the product in .product/.
// SITE_REPO_ROOT points at a checkout of your own instead, and nothing is fetched.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, '.product');
const { repo, ref } = JSON.parse(readFileSync(resolve(root, 'product.json'), 'utf8'));
const stamp = resolve(dir, '.git', 'site-ref');
const want = `${process.env.PRODUCT_REPO ?? repo} ${ref}`;

if (!process.env.SITE_REPO_ROOT && !(existsSync(stamp) && readFileSync(stamp, 'utf8') === want)) {
  const git = (...args) => execFileSync('git', ['-C', dir, ...args], { stdio: ['ignore', 'ignore', 'inherit'] });
  if (!existsSync(resolve(dir, '.git'))) execFileSync('git', ['init', '-q', dir]);
  git('fetch', '-q', '--depth', '1', process.env.PRODUCT_REPO ?? repo, ref);
  git('checkout', '-q', '--force', 'FETCH_HEAD');
  writeFileSync(stamp, want);
  console.log(`product: ${ref} is in .product/`);
}
