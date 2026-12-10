import {allowedHistorical,excludedPlayers} from './eligibility.mjs?v=0.8.0';
// Commissioner-provided roster lists, not simulated team assignments.
// Canonical IDs retain registry identities (Pat Fitz / Will Stevens etc.).
const lists={
2024:{
 'storm':'michael_pilger andrew_borgie jack_glavy will_stevens patrick_buckel holden_coyle will_jones will_dejulius jorge_hernandez',
 'zyns':'patrick_thompson nick_parten jack_terry casey_cavlovich sebas_pires luke_parikh ralph_gonzalez will_weldon charlie_chevalier joey_spence james_baird joe_zinkan',
 'midnight':'jacob_clark smith_mcgruder joey_thomalla james_stevens buzz_djikaitty brendan_pruitt jeb_blanco ryan_murray',
 'silverbacks':'luke_gormsen matthew_doty eddie_donovan eddie_devine danny_kennedy noah_cerniglia wil_antonius ryan_mccain carter_verst connor_burke',
 'stiff-wifflers':'jack_penney matt_stewart patrick_sullivan luke_woodyard dan_corcoran liam_novak charlie_brady bennett_ruskusky patrick_fitzgerald will_carter john_abood',
 'underdawgs':'james_walsh connor_dove teddy_skendzel thomas_rotatori danny_donegan tim_gannon max_dow pat_domler',
 'ball-busters':'jt_kaiser matt_baldwin evan_reid will_esposito matt_murawski caden_baudek liam_kelly tommy_deiser david_buckley',
 'goofy-goobers':'xavier_hirsch weston_lorenz guy_maiorano joe_bart anthony_lucatuorto zach_petko tad_bates colin_moore anthony_bellone josh_chen ben_eppich',
 'twin-titans':'cj_roeder noah_pellot aryan_patel nick_hulgrave grant_spielbauer joe_o_melveny matt_gough teddy_allison michael_budd',
 'dirty-dawgs':'connor_savage jimmy_redfern johnny_toole colin_dwyer shiv_pandya mark_potts scott_au_yeung matt_potter david_de_la_cruz'
},
2025:{
 'twin-titans':'weston_lorenz gavin_ross luke_gormsen spencer_lorenz james_stevens vasco_esquivel michael_camilleri patrick_jackson andy_o_neil',
 'midnight':'jacob_clark jimmy_szpak joey_thomalla teddy_skendzel nathan_skendzel mike_holt anthony_lucatuorto ben_meyer reid_washkoviak tripp_bergan xavier_williams',
 'underdawgs':'james_walsh isaac_oswald diego_alonso jerry_vielhauer bobby_wolff tim_gannon matt_baird sebastian_borjas mason_barth dom_dehaven charlie_true carter_verst',
 'ball-busters':'matt_baldwin jt_kaiser will_esposito charlie_chevalier jeb_blanco cooper_werner',
 'dirty-dawgs':'brendon_allen jimmy_redfern johnny_toole justin_murray joe_o_melveny matt_schuenemann jack_dunn ryan_mccain',
 'stiff-wifflers':'will_carter tad_bates jack_foster jaden_lukose brendan_mato kyler_mccormack connor_wible colin_moore armand_martinez john_masjak dylan_passo daman_bhalla aiden_o_reilly',
 'silverbacks':'eddie_donovan gerard_sharkey eddie_devine jack_morrow chase_niemeyer wil_antonius danny_kennedy kieran_sims michael_budd ian_lawler luke_grantz christian_kuehl edmond_meng',
 'storm':'will_stevens michael_pilger jack_powers nate_ernst jp_cardenas alex_tsvetkov quinn_brown jack_glavy max_partovi',
 'zyns':'luke_wronski andrew_shin xavier_hirsch danny_donegan brendan_pruitt patrick_sullivan nick_seifried zach_petko',
 'goofy-goobers':'tommy_gasper guy_maiorano jacob_olejnik nik_husarik nick_hulgrave michael_nobrega ian_nordland domingo_huerta patrick_thompson'
}};
export const suppliedRosters=Object.fromEntries(Object.entries(lists).map(([y,teams])=>[y,Object.entries(teams).flatMap(([Team_ID,ids])=>ids.split(' ').filter(Player_ID=>allowedHistorical(Player_ID,+y)).map(Player_ID=>({Player_ID,Team_ID,Season:String(y),Source:'Commissioner supplied roster'})))]));
export function installRosterLists(src){const registry=new Map(src.staticData.players.map(p=>[p.Player_ID,p]));const missing=[...new Set(Object.values(suppliedRosters).flat().map(x=>x.Player_ID))].filter(id=>!registry.has(id));if(missing.length){src.warnings.push('Commissioner roster lists not activated: registry missing '+missing.join(', '));return src;}src.rosterLists=Object.fromEntries(Object.entries(suppliedRosters).map(([y,rs])=>[y,rs.map(x=>({...x,Name:registry.get(x.Player_ID).Name,Class_Year:registry.get(x.Player_ID).Class_Year}))]));src.warnings.push('Commissioner roster lists active for 2024 and 2025. Stats remain unchanged; 2025 Borgie is an optional supplemental player, not in the supplied 2025 list.');return src;}
export function replaceRosters(src,rows){return [...rows.filter(x=>!src.rosterLists?.[+x.Season]),...Object.values(src.rosterLists||{}).flat()];}
export function eligibleEvidence(src,rows){return rows.filter(x=>allowedHistorical(x.Player_ID,+x.Season)&&(!src.rosterLists?.[+x.Season]||src.rosterLists[+x.Season].some(q=>q.Player_ID===x.Player_ID)));}
