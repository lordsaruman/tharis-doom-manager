const common = [
 'isNew','newSince','name','type','faction','rarity','alignment','trait','traitLayout','cost','life','power','defense',
 'effect','flavor','creationMode','creatureFrame','image','fieldImage','galleryImage','renderVersion','imageZoom','imageX','imageY','imageRotation',
 'imageWidth','imageHeight','imageContrast','imageBrightness','imageSaturation','imageSharpness',
 'nameOffsetY','nameFontScale','nameBold',
 'nameItalic','nameUnderline','flavorDividerOffsetY','magicGradientOffsetY','magicTextGradient',
 'flavorTextOffsetY','flavorFontScale','effectOffsetY','effectFontScale'
];
const labels = [
 'Nome da Carta','Tipo de Carta','Facção','Raridade','Alinhamento','Função Estratégica',
 'Custo previsto','Vida','Ataque','Defesa','Características','Lore',
 'Nome da habilidade 1','Nome da habilidade 2','Descrição da habilidade 1','Descrição da habilidade 2'
];
const appearance = {
 traitLayout: ['text','font','size','x','y','spacing','align'],
 fieldAppearance: ['zoom','x','y']
};
const scalar = value => typeof value === 'string' || typeof value === 'boolean' ||
 (typeof value === 'number' && Number.isFinite(value));
function select(source, keys) {
 const selected = {};
 for (const key of keys) {
  const value = source[key];
  if (Object.hasOwn(appearance,key) && value && typeof value === 'object') {
   selected[key] = Object.fromEntries(appearance[key].filter(k=>scalar(value[k])).map(k=>[k,value[k]]));
  } else if (scalar(value)) selected[key] = value;
 }
 return selected;
}
export function publicForgeEnvelope(draft, card) {
 const id = draft?.data?.libraryCardId;
 if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id ?? '') || id !== card?.id || !card.name?.trim()) {
  throw Error('Identidade ou nome da carta inválido.');
 }
 const libraryCard = { id, ...select(card, common) };
 const data = { libraryCardId:id, ...select(draft.data,[...labels,...common,'fieldAppearance','fieldSource']) };
 const collection=card.collectionName??draft.data['Coleção'];
 if(typeof collection==='string'&&collection.trim()){
  data['Coleção']=libraryCard.collectionName=collection.trim().normalize('NFC');
 }
 for (const [record, keys] of [[libraryCard,['image','fieldImage','galleryImage']],[data,['image','fieldSource']]]) {
  for (const key of keys) {
   if (record[key] && !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(record[key])) {
    throw Error('A publicação requer uma imagem incorporada em PNG, JPG ou WEBP.');
   }
  }
 }
 delete data.image; // The reader restores it from libraryCard.image.
 return {format:'tharis-forge-card',version:1,id,step:0,data,libraryCard};
}
