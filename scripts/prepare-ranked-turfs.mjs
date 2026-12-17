/**
 * Prepare the existing crew-ranked Edge Function locally, without deploying it.
 * Usage: node scripts/prepare-ranked-turfs.mjs /path/to/exported/crew-ranked
 * Keep that function's private collection stats out of the public repository.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const folder=process.argv[2];
if(!folder)throw Error('Supply the folder containing the exported crew-ranked index.ts');
const target=path.join(folder,'index.ts');
let source=fs.readFileSync(target,'utf8');
function replaceOnce(before,after){
  if(source.split(before).length!==2)throw Error('Existing ranked function does not match the expected version: '+before.slice(0,80));
  source=source.replace(before,after);
}
replaceOnce("import data from './stats-private.ts';", "import data from './stats-private.ts';\nimport { dailyTurf, crewForArtwork, homeAdvantage, withHomeBonus } from './dailyTurf.ts';");
replaceOnce("state:view(s.state),ranked:true", "state:view(s.state),turf:s.state.turf??null,ranked:true");
replaceOnce("return reply({...usage,streetName,openTokenIds:open.map((r:any)=>Number(r.player_token_id))});", "return reply({...usage,streetName,turf:dailyTurf(),openTokenIds:open.map((r:any)=>Number(r.player_token_id))});");
replaceOnce(`        const mapped=owned.mapped.filter((m:any)=>data[m.id]).map((m:any)=>({
          token:m.token,id:m.id,stats:Object.fromEntries(TRAITS.map(k=>[k,data[m.id][k]]))
        }));`, `        const turf=dailyTurf();
        const mapped=owned.mapped.filter((m:any)=>data[m.id]).map((m:any)=>({
          token:m.token,id:m.id,crew:crewForArtwork(m.id)?.crew??null,
          homeAdvantage:homeAdvantage(m.id,turf),
          baseStats:Object.fromEntries(TRAITS.map(k=>[k,data[m.id][k]])),
          stats:Object.fromEntries(TRAITS.map(k=>[k,withHomeBonus(data[m.id],m.id,turf)[k]]))
        }));`);
replaceOnce("return reply({address,streetName,count:owned.count,mapped,failed,usage:", "return reply({address,streetName,count:owned.count,mapped,failed,turf,usage:");
replaceOnce("const state=createMatch(data,id,rival);", `const turf=dailyTurf();
      // Apply the home bonus equally to either eligible Teddy on the authoritative server.
      // Copy the private stats before applying the bonus and pin the turf into the saved state.
      const matchData={ [id]:withHomeBonus(data[id],id,turf), [rival]:withHomeBonus(data[rival],rival,turf) };
      const state={...createMatch(matchData,id,rival),turf};`);
// Write only after every expected anchor has matched.
const modulePath=fileURLToPath(new URL('../lib/dailyTurf.ts',import.meta.url));
fs.copyFileSync(modulePath,path.join(folder,'dailyTurf.ts'));
fs.writeFileSync(target,source);
console.log('Prepared crew-ranked turf integration. No deployment or database operation was performed.');
