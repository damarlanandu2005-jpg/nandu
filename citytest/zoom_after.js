import {build as b,setCam} from './city.js';
export const size=[1920,1080],fps=30,seconds=6,parts=['04_houses','05_city','07_nature','08_animals'],shadow={at:[5,0,0],half:120,map:4096,near:.6};
/* from high above the world down to the street, one smooth curve */
const P=[[-90,235,150],[-130,100,18],[-72,14,0],[-27,4.6,0]],L=[[25,0,0],[25,0,0],[30,2,0],[30,3.4,0]];
const bez=(K,u)=>{const v=1-u;return[0,1,2].map(i=>v*v*v*K[0][i]+3*v*v*u*K[1][i]+3*v*u*u*K[2][i]+u*u*u*K[3][i])};
export const camera=t=>{const s=Math.min(1,t/5.2),u=s*s*s*(s*(s*6-15)+10);return[...bez(P,u),...bez(L,u),46+6*u]};
export async function build(LIB,world){setCam(camera(0));const tick=await b(LIB,world,{full:999,top:true,lod:true});return t=>{setCam(camera(t));tick(t)}}
