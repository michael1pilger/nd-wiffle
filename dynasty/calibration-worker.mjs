import {calibrateUniverse} from './calibration.mjs?v=0.2.0';
self.onmessage=e=>{try{self.postMessage({ok:true,result:calibrateUniverse(e.data)})}catch(err){self.postMessage({ok:false,error:String(err?.message||err)})}};
