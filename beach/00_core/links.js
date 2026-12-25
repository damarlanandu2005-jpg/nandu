/* Links between rooms: doors on one floor, stairs from floor to floor.
   linkFloor(rooms, outline) : fills the free space with passages and adds doorways so that every room can be walked to.
   connectStairs(B)          : called by Builder.finish(). Stair rooms that stand above each other become one stairwell:
                               the ceiling and the floor above are cut open and the flights reach the next floor. */
import * as T from 'three';
const DIR={f:[0,1],b:[0,-1],r:[1,0],l:[-1,0]},OPP={f:'b',b:'f',l:'r',r:'l'};

/* ---------------- doors on one floor ---------------- */
const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[e,d]=P[j];if((b>z)!==(d>z)&&x<(e-a)*(z-b)/(d-b)+a)c=!c}return c};
const HUB={passage:6,living:5,hall_old:5,lobby:5,dining:4,stair:3,study:2,bedroom:2,kids:2,kitchen:2,office:2,hostel:2,bath:0,store:0};
export function linkFloor(rooms,outline){
  const add=[];
  if(outline){/* passages in whatever is left free inside the outer walls */
    const xs=[],zs=[];for(const[x,z]of outline){xs.push(x);zs.push(z)}for(const r of rooms){xs.push(r.x0-.06,r.x1+.06);zs.push(r.z0-.06,r.z1+.06)}
    const uni=a=>a.sort((p,q)=>p-q).filter((v,i,l)=>!i||v-l[i-1]>.02),X=uni(xs),Z=uni(zs);
    const free=X.slice(1).map((x,i)=>Z.slice(1).map((z,j)=>{const cx=(X[i]+x)/2,cz=(Z[j]+z)/2;return inPoly(outline,cx,cz)&&!rooms.some(r=>cx>r.x0-.07&&cx<r.x1+.07&&cz>r.z0-.07&&cz<r.z1+.07)}));
    for(let n=0;n<16;n++){let best=null;for(let i=0;i<free.length;i++)for(let k=i;k<free.length;k++){let j=0;const m=Z.length-1;while(j<m){const ok=q=>{for(let a=i;a<=k;a++)if(!free[a][q])return false;return true};if(!ok(j)){j++;continue}let e=j;while(e+1<m&&ok(e+1))e++;const w=X[k+1]-X[i],d=Z[e+1]-Z[j];if(w>=.82&&d>=.82&&(!best||w*d>best.a))best={a:w*d,i,k,j,e};j=e+1}}
      if(!best)break;const{i,k,j,e}=best;for(let a=i;a<=k;a++)for(let q=j;q<=e;q++)free[a][q]=false;
      const x0=X[i],x1=X[k+1],z0=Z[j],z1=Z[e+1],out=(x,z)=>!inPoly(outline,x,z),mx=(x0+x1)/2,mz=(z0+z1)/2;
      add.push({type:'passage',x0:x0+(out(x0-.05,mz)?.24:.06),x1:x1-(out(x1+.05,mz)?.24:.06),z0:z0+(out(mx,z0-.05)?.24:.06),z1:z1-(out(mx,z1+.05)?.24:.06),doors:[]})}}
  const L=[...rooms,...add];for(const r of L)r.doors=r.doors?[...r.doors]:[];
  const E=[];L.forEach((a,i)=>L.forEach((b,j)=>{if(i===j)return;const S=(HUB[a.type]??2)+(HUB[b.type]??2);
    if(Math.abs(b.x0-a.x1)<.37){const l=Math.max(a.z0,b.z0),r=Math.min(a.z1,b.z1);if(r-l>.74)E.push({i,j,side:'r',l,r,S})}
    if(Math.abs(b.z0-a.z1)<.37){const l=Math.max(a.x0,b.x0),r=Math.min(a.x1,b.x1);if(r-l>.74)E.push({i,j,side:'f',l,r,S})}}));
  const up=L.map((_,i)=>i),root=i=>up[i]===i?i:up[i]=root(up[i]);E.sort((p,q)=>q.S-p.S||(q.r-q.l)-(p.r-p.l));
  for(const e of E){const p=root(e.i),q=root(e.j);if(p===q)continue;up[p]=q;const a=L[e.i],b=L[e.j],wide=a.type==='passage'&&b.type==='passage',small=a.type==='bath'||b.type==='bath',w=Math.min(wide?2.4:small?.75:.95,e.r-e.l-.12),h=wide?2.35:2.1,at=wide?(e.l+e.r)/2:e.l+w/2+.08;
    a.doors.push({side:e.side,at,w,h});b.doors.push({side:OPP[e.side],at,w,h})}
  return add}

/* ---------------- stairwells ---------------- */
/* cut an axis-aligned hole out of every level face between two heights */
export function cutHole(B,x0,x1,z0,z1,y0,y1){const V=new T.Vector3();
  for(const key in B.B){const b=B.B[key],P=b.p,I=b.i,out=[];let changed=false;
    const vert=(ids,w)=>{const id=P.length/3,mix=(A,n)=>{const r=[];for(let k=0;k<n;k++)r.push(A[ids[0]*n+k]*w[0]+A[ids[1]*n+k]*w[1]+A[ids[2]*n+k]*w[2]);return r};const p=mix(b.p,3),n=mix(b.n,3),u=mix(b.u,2),c=mix(b.c,3);b.p.push(...p);b.n.push(...n);b.u.push(...u);b.c.push(...c);return id};
    for(let t=0;t<I.length;t+=3){const ids=[I[t],I[t+1],I[t+2]],v=ids.map(i=>[P[i*3],P[i*3+1],P[i*3+2]]),y=v[0][1];
      if(y<y0||y>y1||Math.abs(v[1][1]-y)>.004||Math.abs(v[2][1]-y)>.004){out.push(...ids);continue}
      if(Math.max(v[0][0],v[1][0],v[2][0])<=x0+1e-4||Math.min(v[0][0],v[1][0],v[2][0])>=x1-1e-4||Math.max(v[0][2],v[1][2],v[2][2])<=z0+1e-4||Math.min(v[0][2],v[1][2],v[2][2])>=z1-1e-4){out.push(...ids);continue}
      changed=true;const det=(v[1][2]-v[2][2])*(v[0][0]-v[2][0])+(v[2][0]-v[1][0])*(v[0][2]-v[2][2]);if(Math.abs(det)<1e-9)continue;
      const bary=([x,z])=>{const a=((v[1][2]-v[2][2])*(x-v[2][0])+(v[2][0]-v[1][0])*(z-v[2][2]))/det,c=((v[2][2]-v[0][2])*(x-v[2][0])+(v[0][0]-v[2][0])*(z-v[2][2]))/det;return[a,c,1-a-c]};
      const clip=(poly,ax,lim,less)=>{const r=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],ip=less?p[ax]<=lim:p[ax]>=lim,iq=less?q[ax]<=lim:q[ax]>=lim;if(ip)r.push(p);if(ip!==iq){const k=(lim-p[ax])/(q[ax]-p[ax]);r.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k])}}return r};
      let rest=v.map(p=>[p[0],p[2]]);
      for(const[ax,lim,less]of[[0,x0,true],[0,x1,false],[1,z0,true],[1,z1,false]]){const piece=clip(rest,ax,lim,less);rest=clip(rest,ax,lim,!less);
        if(piece.length>2){const q=piece.map(p=>vert(ids,bary(p)));for(let i=1;i<q.length-1;i++)out.push(q[0],q[i],q[i+1])}}}
    if(changed)b.i=out}}

export function connectStairs(B){
  const list=B.rooms.filter(r=>r._stair);if(!list.length)return;
  const info=list.map(r=>{const e=r._M.elements,a=new T.Vector3(r.x0,r.y,r.z0).applyMatrix4(r._M),b=new T.Vector3(r.x1,r.y,r.z1).applyMatrix4(r._M),R=new T.Matrix3().setFromMatrix4(r._M);
    return{r,R,y:a.y,x0:Math.min(a.x,b.x),x1:Math.max(a.x,b.x),z0:Math.min(a.z,b.z),z1:Math.max(a.z,b.z),used:false}}).sort((p,q)=>p.y-q.y);
  const meet=(a,b)=>({x0:Math.max(a.x0,b.x0),x1:Math.min(a.x1,b.x1),z0:Math.max(a.z0,b.z0),z1:Math.min(a.z1,b.z1)}),fits=s=>{const w=s.x1-s.x0,d=s.z1-s.z0;return Math.min(w,d)>=1.3&&Math.max(w,d)>=2.3};
  const toW=(q,side)=>{const v=new T.Vector3(DIR[side][0],0,DIR[side][1]).applyMatrix3(q.R);return Math.abs(v.x)>Math.abs(v.z)?(v.x>0?'r':'l'):(v.z>0?'f':'b')};
  const toL=(q,side)=>Object.keys(DIR).find(s=>toW(q,s)===side);
  const saveM=B.M,saveR=B.R,saveF=B.floor,run=(q,o)=>{B.M=q.r._M.clone();B.R=q.R.clone();B.floor=q.r._floor;q.r._stair(o);B.M=saveM;B.R=saveR;B.floor=saveF};
  const cols=[];for(const s of info){if(s.used)continue;s.used=true;const col=[s];let shaft={x0:s.x0,x1:s.x1,z0:s.z0,z1:s.z1},last=s;
    for(;;){const nx=info.find(q=>!q.used&&q.y-last.y>1.8&&q.y-last.y<5.8&&fits(meet(shaft,q)));if(!nx)break;nx.used=true;shaft=meet(shaft,nx);col.push(nx);last=nx}
    cols.push({col,shaft})}
  for(const{col,shaft:sh}of cols){if(col.length<2){run(col[0],null);continue}
    const alongZ=sh.z1-sh.z0>=sh.x1-sh.x0,ends=alongZ?['f','b']:['r','l'];
    /* the flights start at the end where most doorways upstairs are */
    const vote={[ends[0]]:0,[ends[1]]:0};col.forEach((q,k)=>{for(const h of q.r.holes||[]){if(h.y>.35)continue;const side=toW(q,h.side);let e=side;if(!ends.includes(side)){const v=new T.Vector3(h.side==='l'?q.r.x0:h.side==='r'?q.r.x1:h.at,0,h.side==='b'?q.r.z0:h.side==='f'?q.r.z1:h.at).applyMatrix4(q.r._M);e=alongZ?(v.z>(sh.z0+sh.z1)/2?'f':'b'):(v.x>(sh.x0+sh.x1)/2?'r':'l')}vote[e]+=(k?2:1)*(h.outer?.5:1)}});
    const near=vote[ends[1]]>vote[ends[0]]?ends[1]:ends[0],C=Math.min(2.5,alongZ?sh.x1-sh.x0:sh.z1-sh.z0),Amax=Math.min(4.8,alongZ?sh.z1-sh.z0:sh.x1-sh.x0),far=OPP[near];
    /* a big room keeps a stair of normal size in one corner */
    const s={...sh};if(alongZ){s.x1=s.x0+C;if(far==='b')s.z1=s.z0+Amax;else s.z0=s.z1-Amax}else{s.z1=s.z0+C;if(far==='l')s.x1=s.x0+Amax;else s.x0=s.x1-Amax}
    const ld=Math.min(1.1,Amax*.3),free=Math.min(.95,Amax*.22),len=col.map((q,i)=>{if(i===col.length-1)return 0;const rise=col[i+1].y-q.y,n=Math.max(6,Math.round(rise/2/.165));return ld+Math.min(n*.28,Amax-ld-free)});
    const hole=L=>{const h={...s};if(alongZ){if(far==='b')h.z1=s.z0+L;else h.z0=s.z1-L}else{if(far==='l')h.x1=s.x0+L;else h.x0=s.x1-L}return h};
    for(let i=0;i<col.length-1;i++){const a=col[i],b=col[i+1],h=hole(len[i]),top=a.y+(a.r.h??2.8);cutHole(B,h.x0,h.x1,h.z0,h.z1,top-.05,b.y+.09);
      /* shaft sides through the thickness of the floor */
      if(b.y-top>.01){const k='plaster',c='#e6e0d2',q=(p,r)=>B.quad(k,c,[p[0],top,p[1]],[r[0],top,r[1]],[r[0],b.y+.014,r[1]],[p[0],b.y+.014,p[1]]),M=B.M,R=B.R;B.M=new T.Matrix4();B.R=new T.Matrix3();q([h.x0,h.z0],[h.x1,h.z0]);q([h.x1,h.z0],[h.x1,h.z1]);q([h.x1,h.z1],[h.x0,h.z1]);q([h.x0,h.z1],[h.x0,h.z0]);B.M=M;B.R=R}}
    col.forEach((q,i)=>{const r=q.r,inv=r._M.clone().invert(),a=new T.Vector3(s.x0,q.y,s.z0).applyMatrix4(inv),b=new T.Vector3(s.x1,q.y,s.z1).applyMatrix4(inv),up=i<col.length-1;
      run(q,{x0:Math.min(a.x,b.x),x1:Math.max(a.x,b.x),z0:Math.min(a.z,b.z),z1:Math.max(a.z,b.z),near:toL(q,near),rise:up?col[i+1].y-q.y:col[i].y-col[i-1].y,up,below:i>0,ld,free});
      (B.stairs||(B.stairs=[])).push({y:q.y,up,below:i>0,...s})})}}
