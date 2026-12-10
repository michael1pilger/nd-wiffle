import {rng,playSeries,standings,totals,draftOrder} from './engine.mjs?v=0.2.0';
// Preview playoff formats from historical brackets; 2022/23 bracket adjusted for excluded franchise.
export function nextSeries(u){const index=u.results.filter(s=>!s.playoff).length;if(index>=u.schedule.pairs.length)return false;const [a,b]=u.schedule.pairs[index],r=rng(u.rngState);const s=playSeries(u.teams.find(t=>t.id===a),u.teams.find(t=>t.id===b),{r,base:u.base});u.rngState=r.state;u.results.push(s);return true;}
export function finishPlayoffs(u){if(u.results.some(s=>s.playoff)||u.results.length<u.schedule.pairs.length)return false;const r=rng(u.rngState),seeds=standings(u.teams,u.results).map(x=>x.id),find=id=>u.teams.find(t=>t.id===id);const match=(a,b,length,round)=>{const s=playSeries(find(a),find(b),{r,base:u.base,length,playoff:true});s.round=round;u.results.push(s);return s.wins[0]>s.wins[1]?a:b};let semifinal;
 if(u.year===2021)semifinal=[seeds[0],seeds[3],seeds[1],seeds[2]];
 else if(u.year===2022){semifinal=[seeds[0],match(seeds[3],seeds[4],3,'Quarterfinals'),seeds[1],match(seeds[2],seeds[5],3,'Quarterfinals')]}
 else if(u.year===2023){const a=match(seeds[4],seeds[7],5,'Play-in'),b=match(seeds[5],seeds[6],5,'Play-in');semifinal=[seeds[0],match(seeds[3],a,5,'Quarterfinals'),seeds[1],match(seeds[2],b,5,'Quarterfinals')]}
 else{semifinal=[seeds[0],match(seeds[3],seeds[4],3,'First Round'),match(seeds[1],seeds[6],3,'First Round'),match(seeds[2],seeds[5],3,'First Round')]}
 const a=match(semifinal[0],semifinal[1],5,'Semifinals'),b=match(semifinal[2],semifinal[3],5,'Semifinals');u.champion=match(a,b,7,'World Series');u.nextDraftOrder=draftOrder(standings(u.teams,u.results),u.results.filter(s=>s.playoff));u.rngState=r.state;return true;}
