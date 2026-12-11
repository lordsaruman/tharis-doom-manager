import { readdir } from 'node:fs/promises';
import { fixtureSender, simulateAuthorized } from './consolidated.mjs';

const [directory, mode] = process.argv.slice(2);
const crash = async () => {
 process.send('interrupt');
 await new Promise(() => {});
};
await simulateAuthorized({
 directory, authorized: true,
 verify: async () => {
  if (mode === 'before-publish' &&
      (await readdir(directory)).some(name => name.startsWith('projection-staging-'))) crash();
  return 'test-acl';
 },
 send: mode === 'before-response' ? crash : fixtureSender()
});
process.exitCode = 1;
