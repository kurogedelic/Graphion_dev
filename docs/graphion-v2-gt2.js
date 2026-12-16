
(function(global){
"use strict";
const D=Object.freeze({"rod_d":10,"bearing_od":19,"bearing_len":29,"rod_x":360,"rod_y":290,"screw_d":8,"screw_x":320,"screw_y":250,"motor_body":40,"motor_face":42,"motor_boss":22,"motor_pitch":31,"motor_shaft":5,"axis_z":24,"x_gap":60,"x_y0":20,"y_gap":38,"end_support":12,"clamp_wall":3,"clamp_half_w":17.5,"x_plate_t":5,"y_head_len":40,"y_head_t":4,"pen_offset":39,"base_t":3,"bed_z":9,"bed_t":3,"side_pocket_x":-100,"side_pocket_w":105,"board_w":95,"board_l":110,"board_h":23,"nut_len":18,"nut_od":22,"nut_margin":3,"roller_od":16,"roller_w":5,"roller_track_z":9,"paper_w":210,"paper_h":148,"bed_margin":10});
function layout(p){
 const q={...D,...p};
 q.x_y0=20;q.paper_y=q.x_y0+24;q.track_y=q.paper_y+q.paper_h+22;
 q.belt_y=q.track_y+32;q.belt_pitch=2;q.belt_teeth=20;q.belt_width=6;q.belt_thickness=1.5;q.pitch_r=q.belt_pitch*q.belt_teeth/(2*Math.PI);
 q.drive_x=q.motor_face/2+2;q.idler_x=q.rod_x-16;q.motor_face_z=q.axis_z-12;
 q.clamp_r=q.bearing_od/2+q.clamp_wall;q.x_bearing_spacing=q.bearing_len+6;q.x_plate_w=q.x_bearing_spacing+q.bearing_len+10;
 q.xmin=Math.max(q.end_support+q.x_plate_w/2+2,q.drive_x+18);
 q.xmax=Math.min(q.rod_x-q.end_support-q.x_plate_w/2-2,q.idler_x-18);
 q.travelX=q.xmax-q.xmin;q.travelY=0;q.paper_x=(q.xmin+q.xmax)/2-q.paper_w/2;
 q.track_top=q.axis_z-q.roller_od/2;q.belt_length=2*(q.idler_x-q.drive_x)+2*Math.PI*q.pitch_r;
 q.base_x0=-8;q.base_x1=q.rod_x+8;q.base_y0=0;q.base_y1=q.belt_y+q.motor_face/2+8;
 q.base_w=q.base_x1-q.base_x0;q.base_l=q.base_y1;
 q.motor_top=q.motor_face_z;q.motor_bottom=q.motor_face_z-q.motor_body;q.pocket_bottom=q.motor_bottom-4;q.pocket_x0=q.drive_x-24;q.pocket_x1=q.drive_x+24;q.pocket_y0=q.belt_y-27;q.pocket_y1=q.belt_y+27;
 if(!Object.values(q).every(Number.isFinite)||q.travelX<200||q.rod_d<=0||q.bearing_od<=q.rod_d||q.bearing_len<15||q.motor_body<15||q.motor_body>75||q.bed_z>=q.axis_z-q.clamp_r-1||q.track_top<=q.base_t+2||q.motor_face_z+24.5<q.axis_z+4.8||q.motor_face_z+2>=q.axis_z-9.35||q.pocket_x0<=q.base_x0||q.pocket_x1>=q.base_x1||q.pocket_y0<=q.base_y0||q.pocket_y1>=q.base_y1)throw Error("invalid geometry or A5 X travel");
 return q;
}
function create(host,callbacks){
 const T=global.THREE;if(!T)throw Error("Three.js unavailable");
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(global.devicePixelRatio||1,2));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;host.appendChild(renderer.domElement);
 renderer.domElement.tabIndex=0;renderer.domElement.setAttribute("aria-label","3D");
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,0.1,6000);
 scene.add(new T.HemisphereLight(0xffffff,0x777c85,2));const light=new T.DirectionalLight(0xffffff,2.2);light.position.set(-200,-300,800);scene.add(light);const fill=new T.DirectionalLight(0xffffff,.7);fill.position.set(400,300,200);scene.add(fill);
 const materials={base:new T.MeshStandardMaterial({color:0x969a9c,roughness:.8}),paper:new T.MeshStandardMaterial({color:0xf7f4e9,roughness:1}),bed:new T.MeshStandardMaterial({color:0x777e81}),metal:new T.MeshStandardMaterial({color:0xbcc5cc,metalness:.6,roughness:.28}),motor:new T.MeshStandardMaterial({color:0x30353b,roughness:.7}),pla:new T.MeshStandardMaterial({color:0x62839b,roughness:.65}),brass:new T.MeshStandardMaterial({color:0xb39159,metalness:.5,roughness:.38}),pcb:new T.MeshStandardMaterial({color:0x30614a}),black:new T.MeshStandardMaterial({color:0x22272b}),servo:new T.MeshStandardMaterial({color:0x254f86}),pen:new T.MeshStandardMaterial({color:0xe5ad3f}),white:new T.MeshStandardMaterial({color:0xffffff})};
 let drivePulley,idlerPulley;let p,root,xCar,yCar,penLift,baseGroup,electronics,traceLine,traceRef,traceCount=-1,selected=null,outline=null,view="iso",theta=-.72,phi=.87,zoom=1,center=new T.Vector3(),drag=null,disposed=false,visibleBase=true,visibleElectronics=true;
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
 function rebuild(params){
 const next=layout(params);clearSelection();if(root)disposeObject(root);p=next;root=group(scene);
 baseGroup=group(root,"base",p.base_w+" × "+p.base_l+" × "+p.base_t+" mm");
 // The original deck datum stays Z0; a local motor pocket extends underneath it.
 const deck=(x0,x1,y0,y1)=>box(baseGroup,(x0+x1)/2,(y0+y1)/2,p.base_t/2,x1-x0,y1-y0,p.base_t,"base");
 deck(p.base_x0,p.pocket_x0,p.base_y0,p.base_y1);deck(p.pocket_x1,p.base_x1,p.base_y0,p.base_y1);
 deck(p.pocket_x0,p.pocket_x1,p.base_y0,p.pocket_y0);deck(p.pocket_x0,p.pocket_x1,p.pocket_y1,p.base_y1);
 const pocket=group(baseGroup,"motorPocket",(p.pocket_x1-p.pocket_x0+4)+" × "+(p.pocket_y1-p.pocket_y0+4)+" mm · bottom Z"+p.pocket_bottom+" mm");
 const floor=p.pocket_bottom+3, wallH=-floor;
 box(pocket,p.drive_x,p.belt_y,p.pocket_bottom+1.5,p.pocket_x1-p.pocket_x0+4,p.pocket_y1-p.pocket_y0+4,3,"base");
 for(const xx of [p.pocket_x0-1,p.pocket_x1+1])box(pocket,xx,p.belt_y,floor+wallH/2,2,p.pocket_y1-p.pocket_y0+4,wallH,"base");
 for(const yy of [p.pocket_y0-1,p.pocket_y1+1])box(pocket,p.drive_x,yy,floor+wallH/2,p.pocket_x1-p.pocket_x0,2,wallH,"base");
 const bed=group(root,"bed",(p.paper_w+2*p.bed_margin)+" × "+(p.paper_h+2*p.bed_margin)+" mm");
 box(bed,p.paper_x+p.paper_w/2,p.paper_y+p.paper_h/2,p.bed_z-p.bed_t/2,p.paper_w+2*p.bed_margin,p.paper_h+2*p.bed_margin,p.bed_t,"bed");
 for(const xx of [p.paper_x-5,p.paper_x+p.paper_w/2,p.paper_x+p.paper_w+5])box(bed,xx,p.paper_y+p.paper_h/2,(p.bed_z-p.bed_t+p.base_t)/2,10,p.paper_h+2*p.bed_margin,p.bed_z-p.bed_t-p.base_t,"pla");
 const paper=group(root,"paper","210 × 148 mm");box(paper,p.paper_x+p.paper_w/2,p.paper_y+p.paper_h/2,p.bed_z+.11,210,148,.22,"paper");
 const guide=group(root,"rod","Ø"+p.rod_d+" × "+p.rod_x+" mm");
 cyl(guide,p.rod_x/2,p.x_y0,p.axis_z,p.rod_d,p.rod_x,"x","metal");
 for(const xx of [p.end_support/2,p.rod_x-p.end_support/2]){
  const block=group(root,"shaftSupport",p.end_support+" × 24 mm");
  box(block,xx,p.x_y0,(p.axis_z-p.rod_d/2+p.base_t)/2,p.end_support,24,p.axis_z-p.rod_d/2-p.base_t,"pla");
  ring(block,xx,p.x_y0,p.axis_z,p.rod_d+8,p.rod_d,p.end_support,"x","pla")
 }
 const mount=group(root,"motorSupport","2 mm plate · motor face Z"+p.motor_face_z+" mm");
 // Plate with boss and four mounting holes; pulley hub remains above plate.
 const plate=new T.Shape();plate.moveTo(-26,-23);plate.lineTo(26,-23);plate.lineTo(26,23);plate.lineTo(-26,23);plate.closePath();
 for(const [xx,yy,r] of [[0,0,12],...[-1,1].flatMap(a=>[-1,1].map(b=>[a*p.motor_pitch/2,b*p.motor_pitch/2,1.7]))]){const hole=new T.Path();hole.absarc(xx,yy,r,0,Math.PI*2,true);plate.holes.push(hole)}
 mesh(mount,new T.ExtrudeGeometry(plate,{depth:2,bevelEnabled:false}),"pla",p.drive_x,p.belt_y,p.motor_face_z);
 for(const dx of [-25,25])box(mount,p.drive_x+dx,p.belt_y,(p.motor_face_z+p.base_t)/2,2,46,p.motor_face_z-p.base_t,"pla");
 motor(root,p.drive_x,p.belt_y,p.motor_face_z,"up");
 function pulley(name,xx,driven){
  const g=group(root,name,"GT2 · 20T · 6 mm belt · "+(driven?"Ø5 bore":"bearing bore nominal"));g.position.set(xx,p.belt_y,p.axis_z);
  const rotor=group(g);const bore=5,r=p.pitch_r;
  ring(rotor,0,0,0,2*r-1,bore,7,"z","metal");
  for(let i=0;i<20;i++){const a=i*Math.PI/10;const tooth=box(rotor,(r-.5)*Math.cos(a),(r-.5)*Math.sin(a),0,1,1,6,"metal");tooth.rotation.z=a}
  for(const z of [-4.2,4.2])ring(rotor,0,0,z,16,bore,1.2,"z","metal");
  if(driven)ring(rotor,0,0,-7.1,12,5,4.5,"z","metal");
  else cyl(g,0,0,-5,5,28,"z","metal");
  return rotor;
 }
 drivePulley=pulley("drivePulley",p.drive_x,true);idlerPulley=pulley("idlerPulley",p.idler_x,false);
 const idlerMount=group(root,"idlerMount","Nominal adjustable mount; fastening not designed");
 box(idlerMount,p.idler_x,p.belt_y,(p.axis_z-5+p.base_t)/2,22,16,p.axis_z-5-p.base_t,"pla");
 // Capsule-shaped continuous belt envelope. A real open belt terminates at the carriage clamp.
 const belt=group(root,"belt","GT2 · 2 mm pitch × 6 mm · "+p.belt_length.toFixed(0)+" mm nominal pitch length");
 function capsule(r){const points=[];for(let i=0;i<=32;i++){const a=-Math.PI/2+i*Math.PI/32;points.push(new T.Vector2(p.idler_x+r*Math.cos(a),p.belt_y+r*Math.sin(a)))}for(let i=0;i<=32;i++){const a=Math.PI/2+i*Math.PI/32;points.push(new T.Vector2(p.drive_x+r*Math.cos(a),p.belt_y+r*Math.sin(a)))}return points}
 const shape=new T.Shape(capsule(p.pitch_r+p.belt_thickness/2));shape.holes.push(new T.Path(capsule(p.pitch_r-p.belt_thickness/2).reverse()));
 const geo=new T.ExtrudeGeometry(shape,{depth:p.belt_width,bevelEnabled:false});geo.translate(0,0,-p.belt_width/2);
 mesh(belt,geo,"black",0,0,p.axis_z);
 const track=group(root,"rollerTrack",p.rod_x+" × 14 mm · top Z"+p.track_top+" mm");
 box(track,p.rod_x/2,p.track_y,(p.track_top+p.base_t)/2,p.rod_x,14,p.track_top-p.base_t,"metal");
 xCar=group(root);
 for(const xx of [-p.x_bearing_spacing/2,p.x_bearing_spacing/2])bearing(xCar,xx,p.x_y0,p.axis_z,"x");
 const bridge=group(xCar,"bridge","Temporary 24 × 8 mm bridge · Z"+p.axis_z+" mm");
 box(bridge,0,(p.x_y0+p.track_y)/2,p.axis_z,24,p.track_y-p.x_y0,8,"pla");
 box(bridge,0,p.x_y0,p.axis_z+p.clamp_r+2,p.x_plate_w,28,4,"pla");
 for(const xx of [-p.x_bearing_spacing/2,p.x_bearing_spacing/2])box(bridge,xx,p.x_y0,p.axis_z+p.clamp_r-1,8,26,6,"pla");
 const roller=group(xCar,"roller","Ø"+p.roller_od+" × "+p.roller_w+" mm · vertical support only");
 cyl(roller,0,p.track_y,p.axis_z,p.roller_od,p.roller_w,"y","black");
 cyl(roller,0,p.track_y,p.axis_z,5,20,"y","metal");
 // Fork connects the axle without placing solid material in the wheel.
 for(const yy of [p.track_y-8,p.track_y+8])box(xCar,0,yy,p.axis_z+6,12,4,14,"pla");
 const clampY=p.belt_y-p.pitch_r;
 const clamp=group(xCar,"beltClamp","Open-belt end clamp · provisional 24 mm");
 box(clamp,0,(p.track_y+clampY)/2,p.axis_z+10,24,clampY-p.track_y+5,6,"pla");
 box(clamp,0,clampY-3,p.axis_z,24,4,12,"pla");
 box(clamp,0,clampY+3,p.axis_z,24,4,12,"pla");
 for(const xx of [-8,8])box(clamp,xx,clampY,p.axis_z+5,5,8,2,"metal");
 electronics=group(root); // intentionally no PCB, Y motor, Y guide or pen.
 root.updateMatrixWorld(true);baseGroup.visible=visibleBase;reset(view);return p;
 }
 function reset(which="iso"){view=which;center.set((p.base_x0+p.base_x1)/2,(p.base_y0+p.base_y1)/2,(p.pocket_bottom+p.axis_z+16)/2);zoom=1;if(which==="iso"){theta=-.72;phi=.87}else if(which==="front"){theta=Math.PI/2;phi=Math.PI/2}else if(which==="side"){theta=0;phi=Math.PI/2}else{theta=-Math.PI/2;phi=.00001}render()}
 function render(){if(disposed||!p||host.hidden)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const fit=Math.max(p.base_w,p.base_l)*.72/zoom,a=w/h;camera.left=-fit*Math.max(a,1);camera.right=-camera.left;camera.top=fit*Math.max(1/a,1);camera.bottom=-camera.top;camera.up.set(0,0,1);if(phi<.001)camera.up.set(0,-1,0);camera.position.copy(center).add(v(Math.cos(theta)*Math.sin(phi),Math.sin(theta)*Math.sin(phi),Math.cos(phi)).multiplyScalar(1000));camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();if(outline&&selected)outline.update();renderer.render(scene,camera)}
 function update(x,y,down,trace){if(!p)return;xCar.position.x=p.xmin+x;const angle=x/p.pitch_r;if(drivePulley)drivePulley.rotation.z=angle;if(idlerPulley)idlerPulley.rotation.z=angle;root.updateMatrixWorld(true);render()}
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
global.Graphion3D={defaults:D,layout,create};
})(window);
