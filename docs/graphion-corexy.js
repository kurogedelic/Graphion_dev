
(function(global){
"use strict";
const D=Object.freeze({"rod_d":10,"bearing_od":19,"bearing_len":29,"rod_x":360,"rod_y":290,"screw_d":8,"screw_x":320,"screw_y":250,"motor_body":40,"motor_face":42,"motor_boss":22,"motor_pitch":31,"motor_shaft":5,"axis_z":24,"x_gap":60,"x_y0":20,"y_gap":38,"end_support":12,"clamp_wall":3,"clamp_half_w":17.5,"x_plate_t":5,"y_head_len":40,"y_head_t":4,"pen_offset":39,"base_t":3,"bed_z":9,"bed_t":3,"side_pocket_x":-100,"side_pocket_w":105,"board_w":95,"board_l":110,"board_h":23,"nut_len":18,"nut_od":22,"nut_margin":3,"roller_od":16,"roller_w":5,"roller_track_z":9,"paper_w":210,"paper_h":148,"bed_margin":10});
function layout(params){
 const q={...D,...params};
 q.pitch_r=40/(2*Math.PI);q.belt_width=6;q.belt_thickness=1.5;q.belt_A_z=q.axis_z;q.belt_B_z=q.axis_z+10;
 q.left=0;q.right=q.rod_x+20;q.innerL=24;q.outerL=-24;q.innerR=q.right-24;q.outerR=q.right+24;
 q.rear=-30;q.front=q.rod_y+20;q.gantry_gap=60;q.head_half=20;
 q.xmin=q.innerL+q.pitch_r+q.head_half+5;q.xmax=q.innerR-q.pitch_r-q.head_half-5;
 q.ymin=q.end_support+q.gantry_gap/2+q.bearing_len/2+2;q.ymax=q.rod_y-q.ymin;
 q.travelX=q.xmax-q.xmin;q.travelY=q.ymax-q.ymin;
 q.paper_x=(q.xmin+q.xmax)/2-105;q.paper_y=(q.ymin+q.ymax)/2-74;
 q.motor_face_z=q.axis_z-12;q.motor_bottom=q.motor_face_z-q.motor_body;q.pocket_bottom=q.motor_bottom-4;
 q.base_x0=q.outerL-10;q.base_x1=q.outerR+10;q.base_y0=q.rear-23;q.base_y1=q.front+10;q.base_w=q.base_x1-q.base_x0;q.base_l=q.base_y1-q.base_y0;
 if(!Object.values(q).every(Number.isFinite)||q.travelX<200||q.travelY<140||q.rod_d<=0||q.bearing_od<=q.rod_d||q.bearing_od>22||q.bearing_len<15||q.bearing_len>40||q.motor_body<15||q.motor_body>75||q.motor_face_z+24.5<q.belt_B_z-4.8||q.motor_face_z+2>=q.belt_A_z-9.35||q.bed_z>=q.axis_z-q.bearing_od/2-2)throw Error("invalid CoreXY layout / A5 travel");
 return q;
}
// Rounded rectangular route. Each vertex is the virtual corner of two perpendicular belt tangents.
// Arc centres are the actual pulley axes. A and B are mirrored and vertically separated.
function beltRoute(p,x,y,which){
 const a=which==="A",dir=a?1:-1,yi=y+(a?-6:6);
 const near=a?p.innerL:p.innerR,far=a?p.innerR:p.innerL,out=a?p.outerR:p.outerL;
 const pts=[[x-dir*p.head_half,yi],[near,yi],[near,p.rear],[out,p.rear],[out,p.front],[far,p.front],[far,yi],[x+dir*p.head_half,yi]];
 const r=p.pitch_r, samples=[pts[0]],corners=[];let length=0,prev=pts[0];
 for(let i=1;i<pts.length-1;i++){
  const [px,py]=pts[i],a0=pts[i-1],b=pts[i+1],la=Math.hypot(px-a0[0],py-a0[1]),lb=Math.hypot(b[0]-px,b[1]-py);
  if(la<r||lb<r)throw Error("short tangent");
  const u=[(px-a0[0])/la,(py-a0[1])/la],v=[(b[0]-px)/lb,(b[1]-py)/lb];
  const sign=Math.sign(u[0]*v[1]-u[1]*v[0]),start=[px-u[0]*r,py-u[1]*r],end=[px+v[0]*r,py+v[1]*r],c=[start[0]+v[0]*r,start[1]+v[1]*r];
  if(!sign||Math.abs(u[0]*v[0]+u[1]*v[1])>1e-8)throw Error("nonorthogonal route");
  length+=Math.hypot(start[0]-prev[0],start[1]-prev[1])+Math.PI*r/2;
  const angle=Math.atan2(start[1]-c[1],start[0]-c[0]);for(let n=0;n<=12;n++){const t=angle+sign*Math.PI/2*n/12;samples.push([c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)])}
  corners.push({x:c[0],y:c[1],sign,moving:i===1||i===6,motor:i===2});prev=end;
 }
 const last=pts.at(-1);samples.push(last);length+=Math.hypot(last[0]-prev[0],last[1]-prev[1]);return {samples,corners,length,z:a?p.belt_A_z:p.belt_B_z};
}
function create(host,callbacks){
 const T=global.THREE;if(!T)throw Error("Three.js unavailable");
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(global.devicePixelRatio||1,2));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;host.appendChild(renderer.domElement);
 renderer.domElement.tabIndex=0;renderer.domElement.setAttribute("aria-label","3D");
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,0.1,6000);
 scene.add(new T.HemisphereLight(0xffffff,0x777c85,2));const light=new T.DirectionalLight(0xffffff,2.2);light.position.set(-200,-300,800);scene.add(light);const fill=new T.DirectionalLight(0xffffff,.7);fill.position.set(400,300,200);scene.add(fill);
 const materials={base:new T.MeshStandardMaterial({color:0x969a9c,roughness:.8}),paper:new T.MeshStandardMaterial({color:0xf7f4e9,roughness:1}),bed:new T.MeshStandardMaterial({color:0x777e81}),metal:new T.MeshStandardMaterial({color:0xbcc5cc,metalness:.6,roughness:.28}),motor:new T.MeshStandardMaterial({color:0x30353b,roughness:.7}),pla:new T.MeshStandardMaterial({color:0x62839b,roughness:.65}),brass:new T.MeshStandardMaterial({color:0xb39159,metalness:.5,roughness:.38}),pcb:new T.MeshStandardMaterial({color:0x30614a}),black:new T.MeshStandardMaterial({color:0x22272b}),servo:new T.MeshStandardMaterial({color:0x254f86}),pen:new T.MeshStandardMaterial({color:0xe5ad3f}),white:new T.MeshStandardMaterial({color:0xffffff})};
 let belts=[],lastXY=null;let p,root,xCar,yCar,penLift,baseGroup,electronics,traceLine,traceRef,traceCount=-1,selected=null,outline=null,view="iso",theta=-.72,phi=.87,zoom=1,center=new T.Vector3(),drag=null,disposed=false,visibleBase=true,visibleElectronics=true;
 materials.beltA=new T.MeshStandardMaterial({color:0x364b62,roughness:.85});materials.beltB=new T.MeshStandardMaterial({color:0x90623e,roughness:.85});
 const ray=new T.Raycaster(), ndc=new T.Vector2();
 const v=(x,y,z)=>new T.Vector3(x,y,z);
 function group(parent,name,detail){const g=new T.Group();if(name)g.userData={name,detail};parent.add(g);return g}
 function mesh(parent,geometry,mat,x,y,z){const m=new T.Mesh(geometry,materials[mat]);m.position.set(x,y,z);parent.add(m);return m}
 function box(parent,x,y,z,w,l,h,mat){return mesh(parent,new T.BoxGeometry(w,l,h),mat,x,y,z)}
 function cyl(parent,x,y,z,d,l,axis,mat){const m=mesh(parent,new T.CylinderGeometry(d/2,d/2,l,32),mat,x,y,z);if(axis==="x")m.rotation.z=-Math.PI/2;if(axis==="z")m.rotation.x=Math.PI/2;return m}
 function ring(parent,x,y,z,od,id,len,axis,mat){const shape=new T.Shape();shape.absarc(0,0,od/2,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(0,0,id/2,0,Math.PI*2,true);shape.holes.push(hole);const g=new T.ExtrudeGeometry(shape,{depth:len,bevelEnabled:false,curveSegments:16});g.translate(0,0,-len/2);const m=mesh(parent,g,mat,x,y,z);if(axis==="x")m.rotation.y=Math.PI/2;if(axis==="y")m.rotation.x=-Math.PI/2;return m}
 function motor(parent,x,y,z,axis){const g=group(parent,"nema",p.motor_face+" × "+p.motor_face+" × "+p.motor_body+" mm · Ø"+p.motor_shaft+" shaft");g.position.set(x,y,z);if(axis==="y")g.rotation.z=Math.PI/2;if(axis==="down")g.rotation.y=Math.PI/2;if(axis==="up")g.rotation.set(0,-Math.PI/2,Math.PI,"ZYX");
 const w=p.motor_face,L=p.motor_body,e=Math.min(7,L/4);box(g,-L/2,0,0,L-2*e,w-1.5,w-1.5,"motor");for(const a of [-L+e/2,-e/2]){box(g,a,0,0,e,w,w,"metal");for(const yy of [-p.motor_pitch/2,p.motor_pitch/2])for(const zz of [-p.motor_pitch/2,p.motor_pitch/2])cyl(g,a+e/2+.1,yy,zz,3,.3,"x","black")}
 cyl(g,1,0,0,p.motor_boss,2,"x","metal");cyl(g,12.75,0,0,p.motor_shaft,23.5,"x","metal");box(g,-L+7,-w/2-2,0,10,4,9,"black");return g}
 function coupler(parent,x,y,z,axis){const g=group(parent,"coupler","Ø19 × 24 mm · provisional");cyl(g,x,y,z,19,24,axis,"metal");for(let i=-8;i<=8;i+=4)cyl(g,x+(axis==="x"?i:0),y+(axis==="y"?i:0),z,19.2,.7,axis,"black")}
 function screw(parent,x,y,z,len,axis){const g=group(parent,"screw","Ø"+p.screw_d+" × "+len+" mm");cyl(g,x,y,z,p.screw_d-1,len,axis,"metal");
 const pts=[],step=8,turns=len/step,segments=Math.ceil(turns*12);for(let i=0;i<=segments;i++){const u=i/segments,a=u*turns*Math.PI*2,b=(u-.5)*len,r=p.screw_d/2;pts.push(axis==="x"?v(x+b,y+Math.cos(a)*r,z+Math.sin(a)*r):v(x+Math.cos(a)*r,y+b,z+Math.sin(a)*r))}
 const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x8d959c}));g.add(line)}
 function bearing(parent,x,y,z,axis){const g=group(parent,"bearing","Ø"+p.rod_d+" / Ø"+p.bearing_od+" × "+p.bearing_len+" mm");const l=p.bearing_len,w=2*p.clamp_half_w,h=2*p.clamp_r;box(g,x,y,z,axis==="x"?l:w,axis==="x"?w:l,h,"pla");ring(g,x,y,z,p.bearing_od,p.rod_d,l+1,axis,"metal");for(const s of [-1,1])for(const a of [-1,1])cyl(g,x+(axis==="x"?s*(l/2-5):a*14.5),y+(axis==="x"?a*14.5:s*(l/2-5)),z+h/2+.5,5,1,"z","metal")}
 function disposeObject(o){o.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material&&!Object.values(materials).includes(n.material))n.material.dispose()});scene.remove(o)}
 function clearSelection(){selected=null;if(outline){scene.remove(outline);outline.geometry.dispose();outline.material.dispose();outline=null}callbacks.select(null)}
 function ribbon(route){
 const a=route.samples,vs=[],idx=[],t=p.belt_thickness/2,h=p.belt_width/2,z=route.z;
 for(let i=0;i<a.length;i++){
  const prev=a[Math.max(i-1,0)],next=a[Math.min(i+1,a.length-1)],dx=next[0]-prev[0],dy=next[1]-prev[1],l=Math.hypot(dx,dy),nx=-dy/l*t,ny=dx/l*t;
  for(const [s,k] of [[-1,-1],[1,-1],[1,1],[-1,1]])vs.push(a[i][0]+s*nx,a[i][1]+s*ny,z+k*h);
  if(i>0)for(let k=0;k<4;k++){const u=(i-1)*4+k,v=(i-1)*4+(k+1)%4,w=i*4+(k+1)%4,b=i*4+k;idx.push(u,v,w,u,w,b)}
 }
 idx.push(0,2,1,0,3,2);const k=(a.length-1)*4;idx.push(k,k+1,k+2,k,k+2,k+3);
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(vs,3));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 function makePulley(parent,c,z,name){
 const g=group(parent,name,"GT2 · 20T · 6 mm · nominal");g.position.set(c.x,c.y,z);const rotor=group(g);const r=p.pitch_r;
 ring(rotor,0,0,0,2*r-1,5,7,"z","metal");for(let i=0;i<20;i++){const a=i*Math.PI/10;const tooth=box(rotor,(r-.5)*Math.cos(a),(r-.5)*Math.sin(a),0,1,1,6,"metal");tooth.rotation.z=a}
 for(const zz of [-4.2,4.2])ring(rotor,0,0,zz,16,5,1.2,"z","metal");
 if(c.motor)ring(rotor,0,0,-7.1,12,5,4.5,"z","metal");else cyl(g,0,0,-6,5,26,"z","metal");
 return {g,rotor};
 }
 function rebuild(params){
 const next=layout(params);clearSelection();if(root)disposeObject(root);p=next;root=group(scene);belts=[];lastXY=null;
 const a=beltRoute(p,(p.xmin+p.xmax)/2,(p.ymin+p.ymax)/2,"A"),b=beltRoute(p,(p.xmin+p.xmax)/2,(p.ymin+p.ymax)/2,"B"),motors=[a.corners[1],b.corners[1]].sort((a,b)=>a.x-b.x);
 baseGroup=group(root,"base",p.base_w+" × "+p.base_l+" mm · local motor pockets");
 const deck=(x0,x1,y0,y1)=>{if(x1>x0&&y1>y0)box(baseGroup,(x0+x1)/2,(y0+y1)/2,p.base_t/2,x1-x0,y1-y0,p.base_t,"base")};
 let prev=p.base_x0;const pocketY0=motors[0].y-27,pocketY1=motors[0].y+27;
 for(const m of motors){
  deck(prev,m.x-24,p.base_y0,p.base_y1);deck(m.x-24,m.x+24,p.base_y0,pocketY0);deck(m.x-24,m.x+24,pocketY1,p.base_y1);prev=m.x+24;
  const pocket=group(baseGroup,"motorPocket","48 × 54 mm opening · bottom Z"+p.pocket_bottom+" mm");
  box(pocket,m.x,m.y,p.pocket_bottom+1.5,52,58,3,"base");const floor=p.pocket_bottom+3,H=-floor;
  for(const s of [-1,1]){box(pocket,m.x+s*25,m.y,floor+H/2,2,58,H,"base");box(pocket,m.x,m.y+s*28,floor+H/2,48,2,H,"base")}
  const mount=group(root,"motorSupport","2 mm motor-face plate, provisional spacers");const plate=new T.Shape();plate.moveTo(-26,-23);plate.lineTo(26,-23);plate.lineTo(26,23);plate.lineTo(-26,23);plate.closePath();
  for(const [xx,yy,r] of [[0,0,12],...[-1,1].flatMap(a=>[-1,1].map(b=>[a*p.motor_pitch/2,b*p.motor_pitch/2,1.7]))]){const hole=new T.Path();hole.absarc(xx,yy,r,0,Math.PI*2,true);plate.holes.push(hole)}
  mesh(mount,new T.ExtrudeGeometry(plate,{depth:2,bevelEnabled:false}),"pla",m.x,m.y,p.motor_face_z);
  for(const s of [-1,1])box(mount,m.x+s*25,m.y,(p.motor_face_z+p.base_t)/2,2,46,p.motor_face_z-p.base_t,"pla");
  motor(root,m.x,m.y,p.motor_face_z,"up");
 }
 deck(prev,p.base_x1,p.base_y0,p.base_y1);
 const bed=group(root,"bed","230 × 168 mm");box(bed,p.paper_x+105,p.paper_y+74,p.bed_z-p.bed_t/2,230,168,p.bed_t,"bed");
 for(const xx of [p.paper_x-5,p.paper_x+105,p.paper_x+215])box(bed,xx,p.paper_y+74,(p.bed_z-p.bed_t+p.base_t)/2,10,168,p.bed_z-p.bed_t-p.base_t,"pla");
 const paper=group(root,"paper","210 × 148 mm");box(paper,p.paper_x+105,p.paper_y+74,p.bed_z+.11,210,148,.22,"paper");
 root.add(new T.LineLoop(new T.BufferGeometry().setFromPoints([[5,4],[205,4],[205,144],[5,144]].map(([x,y])=>v(p.paper_x+x,p.paper_y+y,p.bed_z+.35))),new T.LineBasicMaterial({color:0x477f58})));
 for(const xx of [p.left,p.right]){
  const guide=group(root,"rod","Ø"+p.rod_d+" × "+p.rod_y+" mm · Y");cyl(guide,xx,p.rod_y/2,p.axis_z,p.rod_d,p.rod_y,"y","metal");
  for(const yy of [p.end_support/2,p.rod_y-p.end_support/2]){box(root,xx,yy,(p.axis_z-p.rod_d/2+p.base_t)/2,24,p.end_support,p.axis_z-p.rod_d/2-p.base_t,"pla");ring(root,xx,yy,p.axis_z,p.rod_d+8,p.rod_d,p.end_support,"y","pla")}
 }
 yCar=group(root,"gantry","Moving gantry · common guide Z"+p.axis_z+" mm");
 for(const xx of [p.left,p.right]){
  for(const yy of [-p.gantry_gap/2,p.gantry_gap/2])bearing(yCar,xx,yy,p.axis_z,"y");
  box(yCar,xx,0,p.axis_z-10,32,p.gantry_gap+22,5,"pla");
  for(const yy of [-p.gantry_gap/2,p.gantry_gap/2])box(yCar,xx+(xx===p.left?9:-9),yy,p.axis_z-8,24,18,6,"pla")
 }
 for(const yy of [-p.gantry_gap/2,p.gantry_gap/2]){const guide=group(yCar,"rod","Ø"+p.rod_d+" × "+p.rod_x+" mm · X");cyl(guide,p.right/2,yy,p.axis_z,p.rod_d,p.rod_x,"x","metal");for(const xx of [10+p.end_support/2,p.right-10-p.end_support/2])ring(yCar,xx,yy,p.axis_z,p.rod_d+6,p.rod_d,p.end_support,"x","pla")}
 xCar=group(yCar);for(const yy of [-p.gantry_gap/2,p.gantry_gap/2])bearing(xCar,0,yy,p.axis_z,"x");
 const top=p.axis_z+p.bearing_od/2+p.clamp_wall;
 box(xCar,0,0,top+2,42,p.gantry_gap+30,4,"pla");
 for(const [which,yy,z] of [["A",-6,p.belt_A_z],["B",6,p.belt_B_z]])for(const xx of [-p.head_half,p.head_half]){const g=group(xCar,"beltClamp",which+" · open belt end, nominal");box(g,xx,yy,z,8,5,8,"pla");box(g,xx,yy,(top+z+4)/2,8,6,Math.max(2,top-z+2),"pla")}
 // Pen is a provisional visual envelope, no servo linkage designed.
 const pg=group(xCar,"pen","Ø9 × 90 mm · envelope");penLift=pg;cyl(pg,0,0,p.bed_z+47,9,86,"z","pen");const tip=mesh(pg,new T.ConeGeometry(3,4,16),"black",0,0,p.bed_z+2);tip.rotation.x=-Math.PI/2;ring(xCar,0,0,top+5,15,9,10,"z","black");
 for(const [which,route,mat] of [["A",a,"beltA"],["B",b,"beltB"]]){
  const g=group(root,which==="A"?"beltA":"beltB",route.length.toFixed(0)+" mm · 2 mm pitch × 6 mm");
  const belt=mesh(g,ribbon(route),mat,0,0,0);
  const pulleys=route.corners.map(c=>{
   const obj=makePulley(root,c,route.z,c.motor?"drivePulley":"idlerPulley");
   if(!c.motor){
    if(c.moving){ // thin moving bracket envelope; final fasteners/tensioner not designed
     const support=group(obj.g,"idlerMount","Moving idler bracket envelope");box(support,0,0,-12,20,20,4,"pla");
    }else{box(root,c.x,c.y,(route.z-9+p.base_t)/2,20,20,route.z-9-p.base_t,"pla")}
   }return obj
  });belts.push({which,belt,pulleys});
 }
 electronics=group(root); // PCB and cover are not modeled in this variant.
 traceLine=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x272a2d}));root.add(traceLine);traceRef=null;traceCount=-1;root.updateMatrixWorld(true);baseGroup.visible=visibleBase;reset(view);return p;
 }
  function reset(which="iso"){view=which;center.set((p.base_x0+p.base_x1)/2,(p.base_y0+p.base_y1)/2,(p.pocket_bottom+p.axis_z+18)/2);zoom=1;if(which==="iso"){theta=-.72;phi=.87}else if(which==="front"){theta=Math.PI/2;phi=Math.PI/2}else if(which==="side"){theta=0;phi=Math.PI/2}else{theta=-Math.PI/2;phi=.00001}render()}
 function render(){if(disposed||!p||host.hidden)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const fit=Math.max(p.base_w,p.base_l)*.72/zoom,a=w/h;camera.left=-fit*Math.max(a,1);camera.right=-camera.left;camera.top=fit*Math.max(1/a,1);camera.bottom=-camera.top;camera.up.set(0,0,1);if(phi<.001)camera.up.set(0,-1,0);camera.position.copy(center).add(v(Math.cos(theta)*Math.sin(phi),Math.sin(theta)*Math.sin(phi),Math.cos(phi)).multiplyScalar(1000));camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();if(outline&&selected)outline.update();renderer.render(scene,camera)}
 function update(x,y,down,trace){
 if(!p)return;const xx=p.xmin+x,yy=p.ymin+y;xCar.position.x=xx;yCar.position.y=yy;penLift.position.z=down?0:5;
 if(!lastXY||lastXY[0]!==x||lastXY[1]!==y){
 for(const obj of belts){const r=beltRoute(p,xx,yy,obj.which);obj.belt.geometry.dispose();obj.belt.geometry=ribbon(r);
 for(let i=0;i<r.corners.length;i++){const c=r.corners[i],item=obj.pulleys[i];item.g.position.set(c.x,c.y,r.z);
 // Motor travel signs follow the mirrored belt topology; idler rotation is a visual approximation.
 const travel=obj.which==="A"?x+y:x-y;
 item.rotor.rotation.z=c.motor?-travel/p.pitch_r:c.sign*travel/p.pitch_r;
 }}lastXY=[x,y];
 }
 if(traceRef!==trace||traceCount!==trace.length||trace.length===25000){const arr=new Float32Array(trace.length*6);let i=0;for(const s of trace){arr.set([p.xmin+s[0],p.ymin+s[1],p.bed_z+.45,p.xmin+s[2],p.ymin+s[3],p.bed_z+.45],i);i+=6}traceLine.geometry.dispose();traceLine.geometry=new T.BufferGeometry();traceLine.geometry.setAttribute("position",new T.BufferAttribute(arr,3));traceRef=trace;traceCount=trace.length}
 root.updateMatrixWorld(true);render()
 }
  function selectAt(e){const r=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);const hits=ray.intersectObject(root,true).filter(h=>{let n=h.object;while(n){if(!n.visible)return false;n=n.parent}return true});clearSelection();for(const hit of hits){let o=hit.object;while(o&&!o.userData.name)o=o.parent;if(o){selected=o;outline=new T.BoxHelper(o,0x3989e7);scene.add(outline);callbacks.select(o.userData);break}}render()}
 const canvas=renderer.domElement;
 canvas.addEventListener("pointerdown",e=>{if(e.button>2)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,moved:false,pan:e.button===1||e.button===2||e.shiftKey};});
 canvas.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;if(drag.pan){const scale=(camera.top-camera.bottom)/Math.max(1,host.clientHeight);const right=v(1,0,0).applyQuaternion(camera.quaternion),up=v(0,1,0).applyQuaternion(camera.quaternion);center.addScaledVector(right,-dx*scale).addScaledVector(up,dy*scale)}else{theta-=dx*.008;phi=Math.max(.00001,Math.min(Math.PI-.06,phi+dy*.008));view="iso"}render()});
 canvas.addEventListener("pointerup",e=>{if(drag&&!drag.moved&&e.button===0)selectAt(e);drag=null});
 canvas.addEventListener("pointercancel",()=>drag=null);canvas.addEventListener("contextmenu",e=>e.preventDefault());canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.3,Math.min(8,zoom*Math.exp(-e.deltaY*.001)));render()},{passive:false});
 canvas.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(e.key)){e.preventDefault();if(e.key==="ArrowLeft")theta+=.1;if(e.key==="ArrowRight")theta-=.1;if(e.key==="ArrowUp")phi=Math.max(.00001,phi-.1);if(e.key==="ArrowDown")phi=Math.min(Math.PI-.06,phi+.1);if(e.key==="+")zoom=Math.min(8,zoom*1.2);if(e.key==="-")zoom=Math.max(.3,zoom/1.2);render()}});
 const ro=new ResizeObserver(render);ro.observe(host);global.matchMedia("(prefers-color-scheme:dark)").addEventListener("change",render);
 return {rebuild,update,reset,render,zoom(f){zoom=Math.max(.3,Math.min(8,zoom*f));render()},visibility(b,e){visibleBase=b;visibleElectronics=e;if(baseGroup)baseGroup.visible=b;if(electronics)electronics.visible=e;clearSelection();render()},dispose(){disposed=true;ro.disconnect();renderer.dispose()}};
}
global.Graphion3D={defaults:D,layout,beltRoute,create};
})(window);
