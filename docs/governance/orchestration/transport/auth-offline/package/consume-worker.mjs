import {consume} from './preflight.mjs';
try{await consume(process.argv[2]);}catch{process.exitCode=1;}
