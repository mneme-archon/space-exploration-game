// Shared registry lets the same source run as native modules or local-file scripts.
{
globalThis.AstralModules ??= {};
const GOAL=8;
const names=['Meridian','Velora','Thale','Orison','Cinder Veil','Nacre','Aster Reach','Solenne','Pale Echo','Vesper','Ilex','Last Lantern'];
const types=[{name:'Pelagic',color:'#69c7bb',dark:'#164b61',trait:'habitable',reward:100},{name:'Dune',color:'#e6b873',dark:'#805033',trait:'mineral-rich',reward:120},{name:'Glacial',color:'#a7dce9',dark:'#365a91',trait:'anomaly',reward:140},{name:'Volcanic',color:'#f18c5b',dark:'#592d38',trait:'hostile',reward:150},{name:'Gas giant',color:'#dbbe9c',dark:'#685875',trait:'anomaly',reward:130}];
Object.assign(globalThis.AstralModules,{GOAL,names,types});
}
