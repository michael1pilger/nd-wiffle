// Pick identity is stable when a franchise tag shifts its effective round.
export const pickKey=(year,origin,originalRound)=>`${year}:${origin}:${originalRound}`;
export const ownerOf=(u,year,origin,originalRound)=>u.pickOwners?.[pickKey(year,origin,originalRound)]||origin;
export function slotAt(u,origin,round){if(round===1&&u.tagged.includes(origin))return null;const originalRound=round-(u.tagged.includes(origin)?1:0);return {id:ownerOf(u,u.year,origin,originalRound),origin,round,originalRound};}
export function openSlots(u){const d=u.draftState;if(d.complete)return [];let round=d.round,cursor=d.cursor,left=d.available.length,out=[];while(left>0){const order=u.draftFormat==='snake'&&round%2===0?[...u.order].reverse():u.order;if(cursor>=order.length){round++;cursor=0;continue;}const slot=slotAt(u,order[cursor++],round);if(slot){out.push(slot);left--;}}return out;}
