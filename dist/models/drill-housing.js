// Side outline in the teaching model's local X/Y coordinates. The lower motor
// wall includes the field coil while retaining the pistol grip silhouette.
export const DRILL_HOUSING_PROFILE=Object.freeze([
 [-2.6,.63],[-.12,.63],[.02,.86],[.62,.86],[.80,.63],[1.12,.63],[1.35,.38],
 [1.35,-.45],[-.30,-.45],[-.30,-.66],[-.85,-.66],[-1.12,-2.20],[-2.05,-2.20],[-1.75,-.66],[-2.6,-.66]
].map(Object.freeze));
export function housingContains(x,y){
 let inside=false;for(let i=0,j=DRILL_HOUSING_PROFILE.length-1;i<DRILL_HOUSING_PROFILE.length;j=i++){
  const [xi,yi]=DRILL_HOUSING_PROFILE[i],[xj,yj]=DRILL_HOUSING_PROFILE[j];
  if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
 }return inside;
}
