import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { getChangedFiles, parseChangedFiles, patchEvidence, assertRegularPatchFile } from './auto-service.mjs';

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
  assert.throws(()=>getChangedFiles(root,[]), { message:'INVALID_PATCH', reason:'empty_change' });
}));
test('nested untracked file reports its full allowlist path',()=>fixture(root=>{
  const p='docs/governance/orchestration/automation/result.md';
  write(root,p);
  assert.deepEqual(getChangedFiles(root,[p]),[p]);
}));
test('multiple new files are never collapsed to a directory',()=>fixture(root=>{
  const a='docs/governance/orchestration/automation/allowed.md';
  const b='docs/governance/orchestration/automation/unexpected.md';
  write(root,a);write(root,b);
  const actual=getChangedFiles(root,[a,b]);
  assert.deepEqual(actual.sort(),[a,b].sort());
  assert.throws(()=>getChangedFiles(root,[a]), { message:'INVALID_PATCH', reason:'unexpected_path' });
}));
test('modified tracked file and new nested file are enumerated',()=>fixture(root=>{
  write(root,'docs/known.md','before');
  git(root,'add','.');
  git(root,'commit','-qm','fixture');
  write(root,'docs/known.md','after');
  write(root,'docs/deep/new.md');
  assert.deepEqual(getChangedFiles(root,['docs/deep/new.md','docs/known.md']).sort(),['docs/deep/new.md','docs/known.md'].sort());
}));
test('space-containing filenames keep exact path with NUL encoding',()=>fixture(root=>{
  const p='docs/a folder/name with spaces.md';
  write(root,p);
  assert.deepEqual(getChangedFiles(root,[p]),[p]);
}));
test('renames are rejected and cannot supply an extra path record',()=>fixture(root=>{
  write(root,'docs/old.md');
  git(root,'add','.');
  git(root,'commit','-qm','fixture');
  git(root,'mv','docs/old.md','docs/new.md');
  assert.throws(()=>getChangedFiles(root,['docs/new.md','docs/old.md']),{ reason:'unsupported_status' });
}));
test('deletion is rejected instead of reaching git add',()=>fixture(root=>{
  write(root,'docs/old.md');
  git(root,'add','.');
  git(root,'commit','-qm','fixture');
  rmSync(join(root,'docs/old.md'));
  assert.throws(()=>getChangedFiles(root,['docs/new.md','docs/old.md']),{ reason:'unsupported_status' });
}));
test('symlink is rejected as not a regular file',t=>fixture(root=>{
  write(root,'docs/actual.md');
  try{symlinkSync('actual.md',join(root,'docs','linked.md'));}catch{
    t.skip('OS disallows creating symbolic links');return;
  }
  assert.throws(()=>getChangedFiles(root,['docs/actual.md','docs/linked.md']),{ reason:'invalid_file_type' });
}));

test('a collapsed untracked directory receives its own diagnostic', () => {
  assert.throws(()=>parseChangedFiles('?? docs/\0',['docs/result.md']),{
    message:'INVALID_PATCH', reason:'untracked_directory'
  });
});

test('malformed, duplicate, conflicted and copied status fail closed', () => {
  for(const records of ['?? docs/result.md','?? docs/result.md\0?? docs/result.md\0',
    'UU docs/result.md\0','C  docs/result.md\0docs/source.md\0','   docs/result.md\0']){
    assert.throws(()=>parseChangedFiles(records,['docs/result.md']),{reason:'unsupported_status'});
  }
});

test('directory and vanished file are rejected as invalid file types',()=>fixture(root=>{
  mkdirSync(join(root,'actual'));
  for(const path of ['actual','vanished.md'])
    assert.throws(()=>assertRegularPatchFile(root,path),{reason:'invalid_file_type'});
}));

test('a directory junction or directory symlink cannot be traversed',t=>fixture(root=>{
  write(root,'actual/result.md');
  try{symlinkSync(join(root,'actual'),join(root,'linked'),'junction');}catch(error){
    if(error.code!=='EPERM' && error.code!=='EACCES')throw error;
    t.skip('OS disallows creating directory links');return;
  }
  assert.throws(()=>assertRegularPatchFile(root,'linked/result.md'),{reason:'invalid_file_type'});
}));

test('Git status failure emits only a fixed category',()=>fixture(root=>{
  rmSync(join(root,'.git'),{recursive:true,force:true});
  assert.throws(()=>getChangedFiles(root,[]),{
    message:'INVALID_PATCH', reason:'unsupported_status'
  });
}));

test('GitHub evidence contains only allowlisted failure codes and reasons',()=>{
  for(const patchReason of ['empty_change','untracked_directory','unexpected_path','invalid_file_type','unsupported_status']){
    assert.deepEqual(patchEvidence({errorCode:'invalid_patch',patchReason,stderr:'private data'}),
      {errorCode:'invalid_patch',patchReason});
  }
  assert.deepEqual(patchEvidence({errorCode:'invalid_patch',patchReason:'docs/private.md'}),
    {errorCode:'invalid_patch'});
  assert.deepEqual(patchEvidence({errorCode:'invalid_output',patchReason:'unexpected_path'}),
    {errorCode:'invalid_output'});
  assert.deepEqual(patchEvidence({errorCode:'private data'}),{});
});
