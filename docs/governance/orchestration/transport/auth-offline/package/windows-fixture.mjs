import { runWindowsSimulation, recoverWindowsSimulation } from './consolidated.mjs';

const directory = process.argv[2];
const first = await runWindowsSimulation(directory);
const recovery = first.success ? await recoverWindowsSimulation(directory) : null;
const success = first.success && recovery?.success === true && recovery.attempts === 0;
console.log(JSON.stringify({ mode: 'windows-acl-fixture', success, first, recovery }));
if (!success) process.exitCode = 1;
