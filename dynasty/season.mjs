import {startMatch,nextMatch} from './coach.mjs?v=0.3.0';
export function nextSeries(u){const m=nextMatch(u);if(!m||m.playoff)return false;startMatch(u).finish();return true;}
export function finishPlayoffs(u){const m=nextMatch(u);if(!m||!m.playoff)return false;while(nextMatch(u))startMatch(u).finish();return true;}
