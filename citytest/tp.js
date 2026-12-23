import {build as b,setCam} from './city.js';
export const size=[1920,1080],fps=1,seconds=1,parts=['04_houses','05_city','07_nature','08_animals'],shadow={at:[5,0,0],half:75};
export const camera=t=>[-95,78,62,15,0,-5,46];
export async function build(LIB,world){setCam(camera(0));return await b(LIB,world,{full:0,top:true})}
