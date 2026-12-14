const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
// Each straight cut has a smooth stop at the corner; progress follows the same warped time.
export function machiningVideoTime(seconds){
 const t=Math.max(0,Math.min(15,Number(seconds)||0));
 if(t<2)return 2*ease(t/2);
 if(t<4)return 2+2*ease((t-2)/2);
 if(t<13.2){const i=Math.min(3,Math.floor((t-4)/2.3)),start=4+i*2.3;return start+2.3*ease((t-start)/2.3)}
 if(t<14.5)return 13.2+1.3*ease((t-13.2)/1.3);
 return t;
}
