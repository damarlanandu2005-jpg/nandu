/* EXAMPLE SHOT - copy this file, change the lines, then:  node tools/film.mjs 09_scenes/example_shot.js test.mp4 40   (pictures)  and without 40 for the film.
   An auto drives past old city houses while a cow walks. Nothing is modelled here: only codes, places and movement. */
export const size=[720,1280],fps=24,seconds=5,parts=['04_houses','05_city','08_animals'],night=false,shadow={at:[2,0,-3],half:18};
export function build(LIB,world){const put=(code,x,z,deg=0,y=0,settings={})=>LIB.place(LIB.make(code,settings),world,x,y,z,deg);
  for(const x of[-12,0,12])put('Two-lane road',x,0);
  put('Old city house',-3.5,-13.6,0,0,{floors:2,colour:'mint',width:9,depth:15});put('House with shop',7.8,-12.9,0,0,{floors:2,colour:'yellow',width:12,depth:13.5});put('Neem tree',2.2,-5.6);
  const auto=put('Passenger auto',0,-1.75,0,.1),cow=put('Cow',0,2.0,0,.1,{pose:'walking'});
  return t=>{const x=-9+4*t;auto.group.position.x=x;auto.roll(x);cow.update(t);cow.group.position.x=-.7+.7*t}}          // same t = same picture
export const camera=t=>[1.6+.5*t,1.5,8.2,.3+.55*t,1.1,-1,50];
