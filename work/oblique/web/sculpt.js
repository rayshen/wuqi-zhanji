'use strict'
// All dimensions are in world cells. Coordinates are authored in bind pose,
// with +Y up and +Z forward. One indexed skin per figure, including its gear.
const Forge3=(()=>{
 const T=T3, V=T.Vector3,pi=Math.PI
 const colors=new Map()
 function color(c){
  if(!colors.has(c))colors.set(c,new T.Color(c))
  return colors.get(c)
 }
 const v=a=>new V(...a)
 const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)
 function sculpt(){
  const points=[],rgb=[],uv=[],faces=[],idx=[],wt=[],bones=[],byName={}
  let joint=0,other=0,weight=0
  function bone(name,parent,x,y,z){
   const id=bones.length
   bones.push({name,parent,p:[x,y,z]});byName[name]=id;bind(name)
   return id
  }
  function bind(name,second=name,t=0){
   joint=byName[name];other=byName[second];weight=t
   if(joint==null||other==null)throw Error('Unknown joint '+name+'/'+second)
  }
  function vertex(x,y,z,c,k=1,u=0,v=0){
   const p=points.length/3,a=color(c)
   points.push(x,y,z);uv.push(u,v);rgb.push(a.r*k,a.g*k,a.b*k)
   if(bones.length){idx.push(joint,other,0,0);wt.push(1-weight,weight,0,0)}
   return p
  }
  const tri=(a,b,c)=>faces.push(a,b,c)
  function quad(a,b,c,d){tri(a,b,c);tri(c,d,a)}
  function grid(rings,n,closed=true){
   for(let i=1;i<rings.length;i++){
    const lo=rings[i-1],hi=rings[i]
    for(let j=0;j<(closed?n:n-1);j++){
     const j1=(j+1)%n
     quad(lo[j],lo[j1],hi[j1],hi[j])
    }
   }
  }
  function cap(rings,n){
   const bottom=rings[0],top=rings.at(-1)
   for(let j=2;j<n;j++){tri(bottom[0],bottom[j],bottom[j-1]);tri(top[0],top[j-1],top[j])}
  }
  // Loft elliptical profiles, optionally sculpting the sweep of individual rings.
  function shell(c,x,y,z,rows,n=10,twist=null,closed=true){
   const rings=[]
   for(let i=0;i<rows.length;i++){
    const [h,rx,rz=rx,dx=0,dz=0,k=1]=rows[i],ring=[]
    for(let j=0;j<n;j++){
     const a=2*pi*j/n,s=Math.sin(a),f=Math.cos(a)
     let p=[dx+s*rx,h,dz+f*rz,k]
     if(twist)p=twist(p,s,f,i,j)||p
     ring.push(vertex(x+p[0],y+p[1],z+p[2],c,p[3]))
    }
    rings.push(ring)
   }
   grid(rings,n)
   if(closed)cap(rings,n)
  }
  function oval(c,x,y,z,a,b=a,r=a,n=9,l=6){
   const rows=[]
   for(let i=0;i<=l;i++){
    const t=(i/l-.5)*pi,f=Math.max(.004,Math.cos(t))
    rows.push([b*Math.sin(t),a*f,r*f,0,0,.8+.23*i/l])
   }
   shell(c,x,y,z,rows,n,null,false)
  }
  // Parallel transport of a cross section along a curved spine.
  function horn(c,path,n=7,flat=1){
   const rows=[]
   let prev
   for(let i=0;i<path.length;i++){
    const p=path[i],e=v(path[Math.min(i+1,path.length-1)]).sub(v(path[Math.max(0,i-1)])).normalize()
    let u=prev||new V(...(Math.abs(e.x)<.92?[1,0,0]:[0,0,1]))
    let b=new V().crossVectors(u,e)
    if(b.lengthSq()<.0001)b.crossVectors(new V(0,0,1),e)
    b.normalize();u=new V().crossVectors(e,b).normalize();prev=u
    const r=Math.max(.0003,p[3]),row=[]
    for(let j=0;j<n;j++){
     const t=2*pi*j/n,a=Math.sin(t)*r,d=Math.cos(t)*r*flat
     row.push(vertex(p[0]+a*u.x+d*b.x,p[1]+a*u.y+d*b.y,p[2]+a*u.z+d*b.z,c,p[4]??(.72+.33*i/(path.length-1))))
    }
    rows.push(row)
   }
   grid(rows,n);cap(rows,n)
  }
  const rod=(c,a,b,r,s=r,n=7)=>horn(c,[[...a,r],[...b,s]],n)
  function box(c,x,y,z,w,h,d,yaw=0,tilt=0){
   const a=Math.cos(yaw),b=Math.sin(yaw),l=Math.cos(tilt),m=Math.sin(tilt)
   const corners=[]
   for(const k of [-1,1])for(const j of [-1,1])for(const i of [-1,1]){
    const p=i*w*.5*l-j*h*.5*m,q=i*w*.5*m+j*h*.5*l
    corners.push([x+a*p+b*k*d*.5,y+q,z+a*k*d*.5-b*p])
   }
   for(const list of [[4,5,7,6],[1,0,2,3],[5,1,3,7],[0,4,6,2],[2,6,7,3],[0,1,5,4]])
    quad(...list.map(i=>vertex(...corners[i],c,i&2?1.05:.75)))
  }
  function finish(){
   const g=new T.BufferGeometry()
   g.setIndex(faces)
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   if(bones.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   if(bones.length){
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(idx,4))
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(wt,4))
   }
   g.computeVertexNormals();g.computeBoundingSphere()
   return {g,bones}
  }
  return {bone,bind,vertex,tri,quad,shell,oval,horn,rod,box,grid,finish}
 }
 function skin(template,mat){
  const mesh=new T.SkinnedMesh(template.g,mat),pose={},rig=[]
  for(const {name,parent,p} of template.bones){
   const b=pose[name]=new T.Bone()
   b.position.set(...p)
   if(parent)b.position.sub(v(template.bones.find(b=>b.name===parent).p))
   b.name=name;b.rest=b.position.clone();rig.push(b)
   ;(parent?pose[parent]:mesh).add(b)
  }
  mesh.bind(new T.Skeleton(rig))
  mesh.castShadow=true;mesh.frustumCulled=false
  return {mesh,pose}
 }
 return {sculpt,skin,mix,color}
})()
