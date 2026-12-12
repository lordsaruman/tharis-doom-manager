import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { getChangedFiles } from './auto-service.mjs';

function git(root, ...args) {
  return execFileSync('git', ['-C', root, ...args], {encoding:'utf8'});
}
function fixture(callback) {
  const root=mkdtempSync(join(tmpdir(),'tharis-bridge-paths-'));
  try {
    git(root,'init','-q');
    git(root,'config','user.name','Tharis Test');
    git(root,'config','user.email','test@example.invalid');
    callback(root);
  } finally {rmSync(root,{recursive:true,force:true});}
}
function write(root, path, content='test') {
  const full=join(root,path);
  mkdirSync(dirname(full),{recursive:true});
  writeFileSync(full,content);
}

test('empty repository has no changes',()=>fixture(root=>{
  assert.deepEqual(getChangedFiles(root),[]);
}));
test('nested untracked file reports its full allowlist path',()=>fixture(root=>{
  const p='docs/governance/orchestration/automation/result.md';
  write(root,p);
  assert.deepEqual(getChangedFiles(root),[p]);
}));
test('multiple new files are never collapsed to a directory',()=>fixture(root=>{
  const a='docs/governance/orchestration/automation/allowed.md';
  const b='docs/governance/orchestration/automation/unexpected.md';
  write(root,a);write(root,b);
  const actual=getChangedFiles(root);
  assert.deepEqual(actual.sort(),[a,b].sort());
  assert.equal(actual.every(p=>[a].includes(p)),false);
}));
test('modified tracked file and new nested file are enumerated',()=>fixture(root=>{
  write(root,'docs/known.md','before');
  git(root,'add','.');
  git(root,'commit','-qm','fixture');
  write(root,'docs/known.md','after');
  write(root,'docs/deep/new.md');
  assert.deepEqual(getChangedFiles(root).sort(),['docs/deep/new.md','docs/known.md'].sort());
}));
test('space-containing filenames keep exact path with NUL encoding',()=>fixture(root=>{
  const p='docs/a folder/name with spaces.md';
  write(root,p);
  assert.deepEqual(getChangedFiles(root),[p]);
}));
test('renames are rejected and cannot supply an extra path record',()=>fixture(root=>{
  write(root,'docs/old.md');
  git(root,'add','.');
  git(root,'commit','-qm','fixture');
  git(root,'mv','docs/old.md','docs/new.md');
  assert.throws(()=>getChangedFiles(root),/INVALID_PATCH/);
}));
test('deletion is rejected instead of reaching git add',()=>fixture(root=>{
  write(root,'docs/old.md');
  git(root,'add','.');
  git(root,'commit','-qm','fixture');
  rmSync(join(root,'docs/old.md'));
  assert.throws(()=>getChangedFiles(root),/INVALID_PATCH/);
}));
test('symlink is rejected as not a regular file',t=>fixture(root=>{
  write(root,'docs/actual.md');
  try{symlinkSync('actual.md',join(root,'docs','linked.md'));}catch{
    t.skip('OS disallows creating symbolic links');return;
  }
  assert.throws(()=>getChangedFiles(root),/INVALID_PATCH/);
}));
