const assetPattern = /^artes\/([a-f0-9]{64})\.(png|jpg|webp)$/;
const imagePattern = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/;
const maxBytes = 16 * 1024 * 1024;

export function isLibraryAssetPath(path) {
 return typeof path === 'string' && assetPattern.test(path);
}

const mime = extension => extension === 'jpg' ? 'jpeg' : extension;
async function digest(bytes) {
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]
  .map(value => value.toString(16).padStart(2,'0')).join('');
}

function imageSlots(envelope) {
 return [[envelope.libraryCard,'image'],[envelope.libraryCard,'fieldImage'],[envelope.libraryCard,'galleryImage'],[envelope.data,'fieldSource']];
}

export async function externalizeAssets(envelope) {
 const stored = { ...envelope, data:{ ...envelope.data }, libraryCard:{ ...envelope.libraryCard } };
 const assets = new Map();
 for (const [record,key] of imageSlots(stored)) {
  if (!record[key]) continue;
  const match = imagePattern.exec(record[key]);
  if (!match || match[2].length > Math.ceil(maxBytes / 3) * 4) throw Error('Imagem inválida ou acima de 16 MiB.');
  const bytes = Uint8Array.from(atob(match[2]), ch=>ch.charCodeAt(0));
  if (!bytes.length || bytes.length > maxBytes) throw Error('Imagem inválida ou acima de 16 MiB.');
  const extension = match[1] === 'jpeg' ? 'jpg' : match[1];
  const path = 'artes/' + await digest(bytes) + '.' + extension;
  assets.set(path,{path,base64:match[2]});
  delete record[key];
  record[key+'Asset'] = path;
 }
 return {stored,assets:[...assets.values()]};
}

export async function hydrateAssets(envelope, load) {
 const hydrated = { ...envelope, data:{ ...envelope.data }, libraryCard:{ ...envelope.libraryCard } };
 const cached = new Map();
 const tasks = [];
 for (const [record,key] of imageSlots(hydrated)) {
  const path = record[key+'Asset'];
  if (path === undefined) continue;
  const match = typeof path === 'string' && assetPattern.exec(path);
  if (!match || record[key]) throw Error('Referência de imagem inválida.');
  if (!cached.has(path)) cached.set(path,(async()=>{
   const bytes = new Uint8Array(await load(path));
   if (!bytes.length || bytes.length > maxBytes || await digest(bytes) !== match[1]) {
    throw Error('Integridade da imagem não confirmada.');
   }
   let binary='';
   for(let offset=0;offset<bytes.length;offset+=32768){
    binary+=String.fromCharCode(...bytes.subarray(offset,offset+32768));
   }
   return 'data:image/'+mime(match[2])+';base64,'+btoa(binary);
  })());
  tasks.push(cached.get(path).then(image=>{record[key]=image;delete record[key+'Asset'];}));
 }
 await Promise.all(tasks);
 return hydrated;
}
