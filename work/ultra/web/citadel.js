'use strict'
// The additional structures are attached to the existing courts, ramparts
// and crypt walls. They never write the walkable grid or the spawn table.
const Citadel=(()=>{
 const T=T3,{cos,sin,PI}=Math
 function sky(root,keep,den){
  const dome=new T.Mesh(keep(new T.SphereGeometry(77,56,26)),keep(new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,fog:false,uniforms:{sky:{value:Alloy.maps.firmament},crypt:{value:den?1:0}},
   vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 dir;
    uniform float crypt;
    uniform sampler2D sky;
    void main(){
     vec3 d=normalize(dir);
     float u=atan(d.x,-d.z)/3.14159265+1.344;
     float v=clamp(.065+1.895*asin(clamp(d.y,-1.,1.)),0.,1.);
     vec3 ink=texture2D(sky,vec2(abs(mod(u,2.)-1.),v)).rgb;
     float day=smoothstep(.2,.9,ink.r);
     ink*=.795+day*1.124;
     if(crypt>.5)ink=vec3(.016,.045,.102)*(.3+ink.b*.84+max(d.y,0.));
     gl_FragColor=vec4(ink,1.);
    }`
  })))
  dome.renderOrder=-999;dome.frustumCulled=false
  root.add(dome)
  return ()=>dome.position.copy(Orbit.cam.position)
 }
 // All motes are rendered inside the HDR buffer, including occlusion.
 function motes(root,keep,den,x,z){
  const geometry=keep(new T.BufferGeometry()),seed=rng(62492),rand=()=>seed(10000)/10000
  const pos=[],attrs=[]
  for(let i=0;i<(den?1340:660);i++){
   pos.push((rand()-.5)*38,rand()*11,(rand()-.5)*38)
   attrs.push(rand()*6.283,.26+rand(),rand())
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('phase',new T.Float32BufferAttribute(attrs,3))
  const material=keep(new T.ShaderMaterial({depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    uniforms:{now:{value:0},focal:{value:900},den:{value:den?1:0}},
    vertexShader:`attribute vec3 phase;uniform float now,focal,den;varying float shine;
    void main(){
     vec3 p=position;
     float k=phase.x+now*phase.y;
     p.x+=sin(k*.61)*.9;p.z+=cos(.74*k)*.86;
     p.y=mod(position.y+now*phase.y*mix(-.77,.98,den),11.);
     vec4 a=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*a;
     gl_PointSize=clamp(focal*.061*(.61+phase.z)/max(.2,-a.z),1.5,18.);
     shine=pow((sin(k*2.1)+1.)*.5,3.)*smoothstep(2.,6.,-a.z)*smoothstep(.0,1.,p.y)*(1.-smoothstep(6.,11.,p.y));
    }`,
    fragmentShader:`varying float shine;uniform float den;
    void main(){
     vec2 v=gl_PointCoord-.5;
     v.x*=1.4;
     gl_FragColor=vec4(mix(vec3(2.43,1.52,.42),vec3(3.48,.448,.045),den),shine*exp(-16.*dot(v,v)));
    }`}))
  const cloud=new T.Points(geometry,material);cloud.position.set(x,0,z);cloud.frustumCulled=false;root.add(cloud)
  return ()=>{material.uniforms.now.value=clock;material.uniforms.focal.value=Orbit.focus*pixel}
 }
 function light(lights,root,keep,den){
  const {s,sun,rim,fill}=lights
  const pos=den?field.boss:field.entry,x=pos.x/CW,z=pos.y/CH
  const floor=Alloy.floor(root,keep,den,x,z),dome=sky(root,keep,den),dust=motes(root,keep,den,x,z)
  s.environment=Alloy.maps.firmament;s.environmentIntensity=den?.49:1.04
  fill.color.set(den?0x95c2ff:0xddeaff);fill.groundColor.set(den?0x573029:0xcf9c86)
  fill.intensity=den?1.28:1.43
  sun.color.set(den?0xbcd8ff:0xffe2bb);sun.intensity=den?3.05:3.24
  rim.color.set(den?0x719eff:0xffba63);rim.intensity=den?3.85:4.01
  rim.position.set(den?4:-6,4.2,-12)
  const fires=[]
  for(const side of [-1,1])for(const end of [-1,1]){
   const lamp=new T.PointLight(den?0xff741d:0xff962e,16,9,2)
   lamp.position.set(x+side*(den?7.26:4.1),den?1.76:2.6,z+end*(den?4.4:3.5))
   root.add(lamp);fires.push(lamp)
  }
  const bounce=new T.PointLight(den?0xff4c12:0xffbf6b,11,6.9,2);root.add(bounce)
  const king=den&&mobs.find(o=>o.boss)
  return (u,v)=>{
   const cam=Orbit.cam
   sun.position.set(u-11,den?23:13,v+8)
   s.fog.color.set(den?0x19293d:0xb18c73)
   s.fog.near=Orbit.distance+(den?3.2:4);s.fog.far=Orbit.distance+(den?34:48)
   fires.forEach((f,i)=>{f.intensity=(den?38:21)*(1+.043*sin(15*clock+i)+.082*sin(6.31*clock+1.65*i))})
   if(king?.hp){
    const p=displayPos(king)
    bounce.position.set(p.x/CW,1.64,p.y/CH+1.52)
    bounce.intensity=7.3+.97*sin(clock*4.1)
   }else{
    bounce.position.set(u+(cam.position.x-u)*.17,2.64,v+(cam.position.z-v)*.17)
    bounce.intensity=den?3.1:4.2
   }
   floor();dome();dust()
  }
 }
 function decor(root,keep,den){return ()=>{}}
 return {light,decor}
})()
