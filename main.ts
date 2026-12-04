// Static entry exporter. All artwork and gameplay live under game/.
import { cpSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
const root=fileURLToPath(new URL('.',import.meta.url));
const output=resolve(process.env.MAKEFUN_OUTPUT_DIR??'/output');
if(output===resolve(root)||resolve(root,'game')===output||resolve(root,'screenshots')===output)throw new Error('Output must not replace source directories');
mkdirSync(output,{recursive:true});
for(const dir of ['game','screenshots']){rmSync(join(output,dir),{recursive:true,force:true});cpSync(join(root,dir),join(output,dir),{recursive:true});}
writeFileSync(join(output,'dossier.json'),buildDossier(output,{text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000}));
console.log('Exported static game, screenshots and deterministic dossier.');
