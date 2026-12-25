/* STAGE - shows one asset on the approved kit scene, day or night. Used by the still-picture tool and the viewer page. */
import {T,makeRenderer,makeScene,SUN_DIR,put,mat,reseed,rnd} from './ricks_style_kit.js';
import {surf,UVM} from './roadkit.js';
export function makeStage(R){
  const {S,sun}=makeScene(R),dayEnv=S.environment,sky=S.children.find(o=>o.isMesh),hemi=S.children.find(o=>o.isHemisphereLight),cam=new T.PerspectiveCamera(30,1,.12,2400);
  /* night sky dome + night reflections (kit day scene stays as it is) */
  const nsky=()=>new T.Mesh(new T.SphereGeometry(150,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}void main(){vec3 n=normalize(d);float y=clamp(n.y,0.,1.);vec3 c=mix(vec3(.03,.038,.09),vec3(.008,.013,.045),pow(y,.55));vec3 q=n*90.,g=floor(q);vec3 o=vec3(h(g+1.),h(g+5.),h(g+9.))*.5+.25;float s=step(.985,h(g))*(1.-smoothstep(.03,.13,length(fract(q)-o)));c+=s*vec3(.9,.93,1.)*(.4+h(g+3.))*smoothstep(.03,.2,n.y);
    float m=dot(n,normalize(vec3(-.4,.45,-.8)));c+=vec3(1.,.96,.82)*smoothstep(.9990,.9993,m)*1.3+vec3(.3,.36,.6)*pow(max(m,0.),220.)*.6;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));
  const ns=nsky();ns.visible=false;S.add(ns);const es=new T.Scene();es.add(nsky());for(let i=0;i<10;i++){const a=i*.63,m=new T.Mesh(new T.SphereGeometry(1.1),new T.MeshBasicMaterial({color:i%2?'#ffb45a':'#9fc0ff'}));m.position.set(Math.cos(a)*24,3+i%3*2,Math.sin(a)*24);es.add(m)}
  const nightEnv=new T.PMREMGenerator(R).fromScene(es,0,.1,200).texture;
  /* ground */
  const gg=new T.CircleGeometry(1500,96);gg.rotateX(-Math.PI/2);{const p=gg.attributes.position,u=gg.attributes.uv,c=[];for(let i=0;i<p.count;i++){u.setXY(i,p.getX(i)/UVM,p.getZ(i)/UVM);c.push(1,1,1)}gg.setAttribute('color',new T.Float32BufferAttribute(c,3))}
  const ground=put(S,gg,surf('soil'),0,-.004,0);ground.castShadow=false;
  const st={S,sun,cam,R,ground,cur:null,night:false,box:new T.Box3(),c:new T.Vector3(),r:1,
    show(a){if(st.cur)S.remove(st.cur.group);st.cur=a;S.add(a.group);a.group.updateMatrixWorld(true);a.update&&a.update(0);st.box.setFromObject(a.group);st.box.getCenter(st.c);const s=st.box.getSize(new T.Vector3());st.size=s;st.r=s.length()/2;ground.position.y=a.ground===false?st.box.min.y-.004:-.004;
      const h=Math.max(4,st.r*1.08);Object.assign(sun.shadow.camera,{left:-h,right:h,top:h,bottom:-h,near:1,far:st.r*4+40});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=Math.max(.012,h/2048*2.3);sun.target.position.copy(st.c);sun.position.copy(st.c).addScaledVector(SUN_DIR,st.r*2+20);st.setNight(st.night)},
    setNight(n){st.night=n;sky.visible=!n;ns.visible=n;S.environment=n?nightEnv:dayEnv;sun.color.set(n?'#b9c6ff':'#ffe2b4');sun.intensity=n?1.0:3.1;hemi.intensity=n?.62:.95;hemi.color.set(n?'#8794c4':'#8fb6ff');hemi.groundColor.set(n?'#4a4048':'#8a5a44');S.fog.color.set(n?'#1c2447':'#cfd8df');st.cur&&st.cur.setNight&&st.cur.setNight(n)},
    /* az, el in degrees (az 0 = looking from +z), zoom 1 = whole asset fits; target optional [x,y,z] */
    look(az=35,el=22,zoom=1,target){const t=target?new T.Vector3(...target):st.c.clone(),a=az*Math.PI/180,e=el*Math.PI/180,dir=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));
      cam.position.copy(t).add(dir);cam.lookAt(t);cam.updateMatrixWorld(true);const inv=cam.matrixWorldInverse.clone(),tv=Math.tan(cam.fov*Math.PI/360),th=tv*cam.aspect;let D=.1;for(let i=0;i<8;i++){const p=new T.Vector3(i&1?st.box.max.x:st.box.min.x,i&2?st.box.max.y:st.box.min.y,i&4?st.box.max.z:st.box.min.z).applyMatrix4(inv);D=Math.max(D,Math.abs(p.x)/th+p.z+1,Math.abs(p.y)/tv+p.z+1)}
      D=D*1.06/zoom;cam.position.copy(t).addScaledVector(dir,D);if(cam.position.y<.15)cam.position.y=.15;cam.lookAt(t);st.dist=D;st.target=t;st.sync()},
    sync(){const d=cam.position.distanceTo(st.c);S.fog.near=Math.max(26,d+st.r);S.fog.far=Math.max(S.fog.near*1.9,Math.min(S.fog.near*3.2,395));sky.position.copy(cam.position);ns.position.copy(cam.position);sky.scale.setScalar(12);ns.scale.setScalar(12)},
    render(){R.render(S,cam)}};
  return st}
/* 1.7 m figure for judging size in test pictures only */
export function man(){const g=new T.Group();put(g,new T.CapsuleGeometry(.2,.95,6,16),'#e8641c',0,.72,0);put(g,new T.SphereGeometry(.2,24,16),'#fff0d8',0,1.5,0);return g}
