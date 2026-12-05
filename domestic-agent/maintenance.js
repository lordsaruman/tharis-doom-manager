'use strict';
const readline=require('node:readline/promises');
const crypto=require('node:crypto');
const {execute}=require('./operations.js');
async function main(){
 const rl=readline.createInterface({input:process.stdin,output:process.stdout});
 try{while(true){
 console.log('\nTHARIS DOOM - MANUTENCAO LOCAL\n1. Estado do servidor\n2. Estatisticas do banco\n3. Criar backup\n0. Sair');
 const choice=(await rl.question('Opcao: ')).trim();
 if(choice==='0')break;
 const operation=({'1':'inspect','2':'databaseStats','3':'backupDatabase'})[choice];
 if(!operation)continue;
 if(choice==='3'&&(await rl.question('Criar backup local? (S/N): ')).trim().toUpperCase()!=='S')continue;
 try{console.log(JSON.stringify(await execute({version:2,id:crypto.randomBytes(16).toString('hex'),operation}),null,2));}catch{console.log('Falha na operacao local');}
 }}finally{rl.close();}
}
main().catch(()=>{process.exitCode=1});
