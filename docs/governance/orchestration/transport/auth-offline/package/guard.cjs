'use strict';
const deny=()=>{throw new Error('AUTH_OFFLINE_NETWORK_DENIED')};
for(const name of ['http','https']) {const m=require('node:'+name);m.request=deny;m.get=deny;}
const net=require('node:net');net.connect=deny;net.createConnection=deny;net.Socket.prototype.connect=deny;
require('node:tls').connect=deny;
require('node:dgram').createSocket=deny;
globalThis.fetch=deny;
require('node:module').syncBuiltinESMExports();
