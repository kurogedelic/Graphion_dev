
(function(global){
"use strict";
const D=Object.freeze({frame_x:320,frame_side:230,gantry_len:270,motor_body:40,motor_face:42,motor_boss:22,motor_pitch:31,motor_shaft:5,wheel_d:15.23,wheel_w:8.8,wheel_offset:16.5,wheel_spacing:15,profile:20,bed_z:8,bed_t:3});
function layout(params){
 const q={...D,...params};q.frame_y=q.frame_side+40;
 q.front=10;q.rear=q.frame_y-10;q.gantry_bottom=25;q.gantry_z=35;
 q.pitch_r=40/(2*Math.PI);q.belt_width=6;q.belt_thickness=1.5;
 q.x_drive=22;q.x_idler=q.frame_x-22;q.x_belt_y=q.frame_y+40;q.x_belt_z=30;q.x_face=18;
 q.y_motor_x=-36;q.y_drive=42;q.y_idler=q.gantry_len-2;q.y_belt_z=52;q.y_face=40;
 q.pen_offset=34;q.xmin=40;q.xmax=q.frame_x-60;q.ymin=78;q.draw_ymax=230;q.ymax=244;q.dock_y=244;q.approach_y=226;q.dock1_x=140;q.dock2_x=230;q.release_dx=24;
 q.travelX=q.xmax-q.xmin;q.travelY=q.draw_ymax-q.ymin;q.motionY=q.ymax-q.ymin;
 q.paper_x=(q.xmin+q.xmax)/2+q.pen_offset-105;q.paper_y=(q.ymin+q.draw_ymax)/2-74;
 q.board_x=20;q.board_y=65;q.board_w=q.frame_x-40;q.board_l=q.frame_y-100;
 q.belt_length=2*(q.x_idler-q.x_drive)+40;q.y_belt_length=2*(q.y_idler-q.y_drive)+40;
 q.motor_bottom=q.x_face-q.motor_body;q.pocket_bottom=Math.min(0,q.motor_bottom-4,q.y_face-q.motor_body-4);
 q.base_x0=Math.min(0,q.xmin+q.y_motor_x-27);q.base_x1=q.frame_x;
 q.base_y0=Math.min(0,q.front-q.wheel_offset-q.wheel_d/2-2);q.base_y1=q.x_belt_y+26;
 q.base_w=q.base_x1-q.base_x0;q.base_l=q.base_y1-q.base_y0;
 q.structure_top=57;
 if(!Object.values(q).every(Number.isFinite)||q.frame_x!==320||q.frame_side!==230||q.gantry_len!==270||q.motor_body<15||q.motor_body>75||q.wheel_d<14||q.wheel_d>17||q.travelX<200||q.travelY<140||q.paper_x<q.board_x||q.paper_x+210>q.board_x+q.board_w||q.paper_y<q.board_y||q.paper_y+148>q.board_y+q.board_l||q.y_drive+21>=q.board_y||q.x_belt_y-23<=q.rear+q.wheel_offset+q.wheel_d/2||q.dock_y+4.5>=q.frame_y-20||q.dock_y-7<=q.paper_y+148||q.dock_y-q.approach_y<=15||q.dock_y+q.wheel_spacing>=q.gantry_len||q.y_idler-q.dock_y<23||q.dock1_x-q.pen_offset-q.release_dx<q.xmin||q.dock2_x-q.pen_offset>q.xmax)throw Error("invalid Ver.3 layout");
 return q;
}
function create(host,callbacks){
 const T=global.THREE;if(!T)throw Error("Three.js unavailable");
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(global.devicePixelRatio||1,2));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;host.appendChild(renderer.domElement);
 renderer.domElement.tabIndex=0;renderer.domElement.setAttribute("aria-label","3D");
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,0.1,6000);
 scene.add(new T.HemisphereLight(0xffffff,0x777c85,2));const light=new T.DirectionalLight(0xffffff,2.2);light.position.set(-200,-300,800);scene.add(light);const fill=new T.DirectionalLight(0xffffff,.7);fill.position.set(400,300,200);scene.add(fill);
 const materials={base:new T.MeshStandardMaterial({color:0x969a9c,roughness:.8}),paper:new T.MeshStandardMaterial({color:0xf7f4e9,roughness:1}),bed:new T.MeshStandardMaterial({color:0x777e81}),metal:new T.MeshStandardMaterial({color:0xbcc5cc,metalness:.6,roughness:.28}),motor:new T.MeshStandardMaterial({color:0x30353b,roughness:.7}),pla:new T.MeshStandardMaterial({color:0x62839b,roughness:.65}),brass:new T.MeshStandardMaterial({color:0xb39159,metalness:.5,roughness:.38}),pcb:new T.MeshStandardMaterial({color:0x30614a}),black:new T.MeshStandardMaterial({color:0x22272b}),servo:new T.MeshStandardMaterial({color:0x254f86}),pen:new T.MeshStandardMaterial({color:0xe5ad3f}),white:new T.MeshStandardMaterial({color:0xffffff})};
 let drivePulley,idlerPulley,yDrivePulley,yIdlerPulley,tools3d=[];let p,root,xCar,yCar,penLift,baseGroup,electronics,traceLine,traceRef,traceCount=-1,selected=null,outline=null,view="iso",theta=-.72,phi=.87,zoom=1,center=new T.Vector3(),drag=null,disposed=false,visibleBase=true,visibleElectronics=true;
 materials.beltY=new T.MeshStandardMaterial({color:0x424950,roughness:.85});materials.ink1=new T.MeshStandardMaterial({color:0x34373a});materials.ink2=new T.MeshStandardMaterial({color:0xb33e3b});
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
 function mountPlate(parent,x,y,z,name){
 const g=group(parent,name,"2 mm plate · boss and bolt clearance");
 const shape=new T.Shape();shape.moveTo(-26,-23);shape.lineTo(26,-23);shape.lineTo(26,23);shape.lineTo(-26,23);shape.closePath();
 for(const [xx,yy,r] of [[0,0,12],...[-1,1].flatMap(a=>[-1,1].map(b=>[a*p.motor_pitch/2,b*p.motor_pitch/2,1.7]))]){const hole=new T.Path();hole.absarc(xx,yy,r,0,Math.PI*2,true);shape.holes.push(hole)}
 mesh(g,new T.ExtrudeGeometry(shape,{depth:2,bevelEnabled:false}),"pla",x,y,z);return g;
 }
 function pulley(parent,x,y,z,driven,name){
 const g=group(parent,name,"GT2 · 20T · 6 mm · nominal");g.position.set(x,y,z);const rotor=group(g),r=p.pitch_r;
 ring(rotor,0,0,0,2*r-1,5,7,"z","metal");for(let i=0;i<20;i++){const a=i*Math.PI/10;const tooth=box(rotor,(r-.5)*Math.cos(a),(r-.5)*Math.sin(a),0,1,1,6,"metal");tooth.rotation.z=a}
 for(const z of [-4.2,4.2])ring(rotor,0,0,z,16,5,1.2,"z","metal");
 if(driven)ring(rotor,0,0,-7.1,12,5,4.5,"z","metal");else cyl(g,0,0,-6,5,26,"z","metal");return rotor;
 }
 function beltLoop(parent,x0,y0,x1,y1,z,name,mat){
 const L=Math.hypot(x1-x0,y1-y0),r=p.pitch_r;
 const g=group(parent,name,(2*L+40).toFixed(0)+" mm pitch length · GT2 2 × 6 mm");g.position.set(x0,y0,z);g.rotation.z=Math.atan2(y1-y0,x1-x0);
 function capsule(r){const points=[];for(let i=0;i<=32;i++){const a=-Math.PI/2+i*Math.PI/32;points.push(new T.Vector2(L+r*Math.cos(a),r*Math.sin(a)))}for(let i=0;i<=32;i++){const a=Math.PI/2+i*Math.PI/32;points.push(new T.Vector2(r*Math.cos(a),r*Math.sin(a)))}return points}
 const shape=new T.Shape(capsule(r+p.belt_thickness/2));shape.holes.push(new T.Path(capsule(r-p.belt_thickness/2).reverse()));
 const geo=new T.ExtrudeGeometry(shape,{depth:p.belt_width,bevelEnabled:false});geo.translate(0,0,-p.belt_width/2);mesh(g,geo,mat,0,0,0);return g;
 }
 // Approximate grooved 2020 cross-section: external 20 mm envelope, open longitudinal V/T slots.
 function profile(parent,x,y,z,len,axis,name){
 const g=group(parent,name||"extrusion","V-Slot 2020 · "+len+" mm · nominal section");g.position.set(x,y,z);if(axis==="x")g.rotation.z=-Math.PI/2;
 // Profile longitudinal axis Y. Four narrow slots with sloping outer shoulders.
 box(g,0,0,0,9,len,9,"metal");
 for(const s of [-1,1]){
  box(g,s*7.5,0,0,5,len,9,"metal");box(g,0,0,s*7.5,9,len,5,"metal");
  for(const t of [-1,1]){
   box(g,s*8.5,0,t*8.5,3,len,3,"metal");
   box(g,s*6.5,0,t*8.5,2,len,3,"metal");
   box(g,s*8.5,0,t*6.5,3,len,2,"metal");
   const shoulder=box(g,s*6.4,0,t*6.4,5.5,len,2.2,"metal");shoulder.rotation.y=s*t*Math.PI/4;
  }
 }
 // Dark center hole on the two exposed ends (not a machining model).
 for(const s of [-1,1])cyl(g,0,s*(len/2+.02),0,4.5,.05,"y","black");
 return g;
 }
 function wheel(parent,x,y,z,name){
 const g=group(parent,name||"vWheel","Mini V wheel · Ø"+p.wheel_d+" × "+p.wheel_w+" mm · nominal");
 // Revolved tapered groove-contact envelope, bearing and axle.
 const pts=[[2.5,-p.wheel_w/2],[p.wheel_d/2-1.4,-p.wheel_w/2],[p.wheel_d/2,-1.5],[p.wheel_d/2,1.5],[p.wheel_d/2-1.4,p.wheel_w/2],[2.5,p.wheel_w/2],[2.5,-p.wheel_w/2]].map(a=>new T.Vector2(...a));
 const w=mesh(g,new T.LatheGeometry(pts,32),"black",x,y,z);w.rotation.x=Math.PI/2;
 ring(g,x,y,z,9,5,p.wheel_w,"z","metal");cyl(g,x,y,z+4,5,14,"z","metal");return g;
 }
 function corner(parent,x,y){
 const g=group(parent,"cornerBracket","2020 corner bracket · simplified 20 mm");
 box(g,x,y,4,18,18,4,"metal");box(g,x,y-7,11,18,4,18,"metal");
 }
 function rebuild(params){
 const next=layout(params);clearSelection();if(root)disposeObject(root);p=next;root=group(scene);
 baseGroup=group(root,"base","320 × 270 mm frame · 2020, uncut");
 for(const yy of [p.front,p.rear])profile(baseGroup,p.frame_x/2,yy,10,p.frame_x,"x");
 for(const xx of [10,p.frame_x-10])profile(baseGroup,xx,p.frame_y/2,10,p.frame_side,"y");
 for(const xx of [30,p.frame_x-30])for(const yy of [30,p.frame_y-30])corner(baseGroup,xx,yy);
 const bed=group(baseGroup,"bed",p.board_w+" × "+p.board_l+" × 3 mm · MDF or composite");
 box(bed,p.board_x+p.board_w/2,p.board_y+p.board_l/2,p.bed_z-p.bed_t/2,p.board_w,p.board_l,p.bed_t,"bed");
 // Two spare 270 mm extrusions may support the board, but a 20 mm profile below
 // the inset board would raise the floor. Use small brackets on the existing side rails instead.
 for(const xx of [23,p.frame_x-23])for(const yy of [p.board_y+10,p.board_y+p.board_l/2,p.board_y+p.board_l-10])box(bed,xx,yy,p.bed_z-p.bed_t-1,12,15,2,"pla");
 const paper=group(baseGroup,"paper","210 × 148 mm");box(paper,p.paper_x+105,p.paper_y+74,p.bed_z+.11,210,148,.22,"paper");
 root.add(new T.LineLoop(new T.BufferGeometry().setFromPoints([[5,4],[205,4],[205,144],[5,144]].map(([x,y])=>v(p.paper_x+x,p.paper_y+y,p.bed_z+.35))),new T.LineBasicMaterial({color:0x477f58})));
 // Fixed X motor on the rear extension, shaft up. No motor pocket across the drawing board.
 const fixed=group(root,"fixedX","Donor NEMA17 · fixed shaft-up");
 motor(fixed,p.x_drive,p.x_belt_y,p.x_face,"up");mountPlate(fixed,p.x_drive,p.x_belt_y,p.x_face,"motorSupport");
 for(const dx of [-25,25])box(fixed,p.x_drive+dx,(p.frame_y+p.x_belt_y)/2,p.x_face+1,2,p.x_belt_y-p.frame_y+23,2,"pla");
 const foot=group(baseGroup,"motorPocket","Local motor clearance · lower datum Z"+p.pocket_bottom);
 box(foot,p.x_drive,p.x_belt_y,p.pocket_bottom+1.5,50,48,3,"base");
 drivePulley=pulley(fixed,p.x_drive,p.x_belt_y,p.x_belt_z,true,"drivePulley");
 idlerPulley=pulley(root,p.x_idler,p.x_belt_y,p.x_belt_z,false,"idlerPulley");
 box(root,p.x_idler,(p.frame_y+p.x_belt_y)/2,p.x_belt_z-10,20,p.x_belt_y-p.frame_y+10,4,"pla");
 beltLoop(root,p.x_drive,p.x_belt_y,p.x_idler,p.x_belt_y,p.x_belt_z,"beltX","black");
 xCar=group(root,"gantry","270 mm V-Slot 2020 · moving");
 // Each X carriage: two wheels outside the frame, one inside (eccentric adjustment required).
 for(const [yy,side] of [[p.front,-1],[p.rear,1]]){
  const g=group(xCar,"vCarriage","3 mini V wheels · side grooves");
  for(const xx of [-p.wheel_spacing,p.wheel_spacing])wheel(g,xx,yy+side*p.wheel_offset,10);
  wheel(g,0,yy-side*p.wheel_offset,10);
  box(g,0,yy,23,48,50,4,"pla");
 }
 profile(xCar,0,p.gantry_len/2,p.gantry_z,p.gantry_len,"y","gantryRail");
 // Moving Y motor in front strip, to the left of the gantry, not under paper.
 const ym=group(xCar,"movingY","Donor NEMA17 · shaft up, moves in X");
 motor(ym,p.y_motor_x,p.y_drive,p.y_face,"up");mountPlate(ym,p.y_motor_x,p.y_drive,p.y_face,"motorSupport");
 box(ym,-10.5,p.y_drive,p.y_face+1,3,46,2,"pla");
 yDrivePulley=pulley(ym,p.y_motor_x,p.y_drive,p.y_belt_z,true,"drivePulley");
 yIdlerPulley=pulley(xCar,p.y_motor_x,p.y_idler,p.y_belt_z,false,"idlerPulley");
 box(xCar,(p.y_motor_x-10)/2,p.y_idler,p.y_belt_z-10,Math.abs(p.y_motor_x+10)+4,18,4,"pla");
 beltLoop(xCar,p.y_motor_x,p.y_drive,p.y_motor_x,p.y_idler,p.y_belt_z,"beltY","beltY");
 const xc=group(xCar,"beltClamp","X belt clamp · near run");const near=p.x_belt_y-p.pitch_r;
 box(xc,0,(p.rear+near)/2,27,16,near-p.rear+4,4,"pla");
 for(const s of [-1,1])box(xc,0,near+s*2.5,p.x_belt_z,16,3,8,"pla");
 yCar=group(xCar,"head","3-wheel Y carriage · pen offset "+p.pen_offset+" mm");
 // Two wheels on the pen side, one on the motor side. Their side grooves are at Z35.
 for(const yy of [-p.wheel_spacing,p.wheel_spacing])wheel(yCar,p.wheel_offset,yy,p.gantry_z);
 wheel(yCar,-p.wheel_offset,0,p.gantry_z);
 box(yCar,0,0,48,48,46,4,"pla");
 const yc=group(yCar,"beltClamp","Y belt clamp · inner run");
 const bx=p.y_motor_x+p.pitch_r;
 box(yc,(-24+bx)/2,0,50,Math.abs(bx+24)+6,14,3,"pla");
 for(const s of [-1,1])box(yc,bx+s*2.5,0,p.y_belt_z,3,16,8,"pla");
 // Side-open magnetic holder: unlike the former closed ring, it can leave a tool in a rack.
 const holder=group(yCar,"toolHolder","Side-open magnetic receiver · provisional 2-point locating face");
 box(holder,22.5,0,50,5,16,18,"pla");
 for(const zz of [45,55]){box(holder,25.2,0,zz,.4,7,5,"metal");}
 const sg=group(yCar,"servo","SG90 · nominal body; lift cam and compliant pen travel require prototype");
 box(sg,13,-19,39,23,12,24,"servo");cyl(sg,19,-19,52,7,3,"z","metal");
 // Rack slots open toward the paper (-Y); collar constrains X and Z independently
 // of the magnetic coupling at Z50. Tool is parked without any automatic cap.
 const rack=group(root,"toolRack","2 passive fork docks · 90 mm pitch · collar Z68");
 for(const [id,xx] of [[1,p.dock1_x],[2,p.dock2_x]]){
  const dock=group(rack,"toolDock","T"+id+" · open towards -Y");
  box(dock,xx,p.frame_y-10,25,22,16,10,"pla");
  box(dock,xx,p.frame_y-7,47,12,8,40,"pla");
  box(dock,xx,p.dock_y+11,68,24,12,3,"pla");
  for(const side of [-1,1])box(dock,xx+side*8,p.dock_y+1,68,5,16,3,"pla");
 }
 function cartridge(id){
  const g=group(root,"cartridge","T"+id+" · Ø9 pen + collar + magnetic side tab");
  const ink=id===1?"ink1":"ink2";
  // Two flanges form a groove for the 3 mm thick stationary fork.
  ring(g,0,0,65.5,15,9.5,1.5,"pla");ring(g,0,0,70.5,15,9.5,1.5,"pla");ring(g,0,0,68,10.5,9.5,3.5,"pla");
  ring(g,0,0,50,13,9.5,14,"pla");
  box(g,-7,0,50,2,12,16,"pla");
  for(const zz of [45,55])box(g,-8.1,0,zz,1,7,5,"metal");
  const pen=group(g,"pen","T"+id+" · nominal Ø9 × 90 mm; floating");
  cyl(pen,0,0,p.bed_z+47,9,86,"z","pen");box(pen,0,0,p.bed_z+89,8,8,3,ink);
  const tip=mesh(pen,new T.ConeGeometry(3,4,16),ink,0,0,p.bed_z+2);tip.rotation.x=-Math.PI/2;
  return {g,pen,id,xx:id===1?p.dock1_x:p.dock2_x};
 }
 tools3d=[cartridge(1),cartridge(2)];penLift=null;
  electronics=group(root);
 traceLine=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({vertexColors:true}));root.add(traceLine);traceRef=null;traceCount=-1;root.updateMatrixWorld(true);baseGroup.visible=visibleBase;reset(view);return p;
 }
  function reset(which="iso"){view=which;center.set((p.base_x0+p.base_x1)/2,(p.base_y0+p.base_y1)/2,(p.pocket_bottom+p.structure_top)/2);zoom=1;if(which==="iso"){theta=-.72;phi=.87}else if(which==="front"){theta=Math.PI/2;phi=Math.PI/2}else if(which==="side"){theta=0;phi=Math.PI/2}else{theta=-Math.PI/2;phi=.00001}render()}
 function render(){if(disposed||!p||host.hidden)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const fit=Math.max(p.base_w,p.base_l)*.72/zoom,a=w/h;camera.left=-fit*Math.max(a,1);camera.right=-camera.left;camera.top=fit*Math.max(1/a,1);camera.bottom=-camera.top;camera.up.set(0,0,1);if(phi<.001)camera.up.set(0,-1,0);camera.position.copy(center).add(v(Math.cos(theta)*Math.sin(phi),Math.sin(theta)*Math.sin(phi),Math.cos(phi)).multiplyScalar(1000));camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();if(outline&&selected)outline.update();renderer.render(scene,camera)}
 function update(x,y,down,trace,tool=1){
 if(!p)return;xCar.position.x=p.xmin+x;yCar.position.y=p.ymin+y;
 for(const o of tools3d){const attached=o.id===tool;o.g.position.set(attached?p.xmin+x+p.pen_offset:o.xx,attached?p.ymin+y:p.dock_y,0);o.pen.position.z=attached&&!down?5:0;}
 const ax=x/p.pitch_r,ay=y/p.pitch_r;drivePulley.rotation.z=ax;idlerPulley.rotation.z=ax;yDrivePulley.rotation.z=ay;yIdlerPulley.rotation.z=ay;
 if(traceRef!==trace||traceCount!==trace.length||trace.length===25000){const arr=new Float32Array(trace.length*6),colors=new Float32Array(trace.length*6);let i=0;for(const s of trace){arr.set([p.xmin+p.pen_offset+s[0],p.ymin+s[1],p.bed_z+.45,p.xmin+p.pen_offset+s[2],p.ymin+s[3],p.bed_z+.45],i);const c=new T.Color(s[4]===2?0xb33e3b:0x272a2d);colors.set([c.r,c.g,c.b,c.r,c.g,c.b],i);i+=6}traceLine.geometry.dispose();traceLine.geometry=new T.BufferGeometry();traceLine.geometry.setAttribute("position",new T.BufferAttribute(arr,3));traceLine.geometry.setAttribute("color",new T.BufferAttribute(colors,3));traceRef=trace;traceCount=trace.length}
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
function changePlan(p,current,target,x,y){
 if(![0,1,2].includes(current)||![1,2].includes(target)||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>p.travelX||y<0||y>p.travelY)throw Error("invalid tool change");
 if(current===target)return [];
 const a=p.approach_y-p.ymin,d=p.dock_y-p.ymin,dx=p.release_dx,slot=id=>(id===1?p.dock1_x:p.dock2_x)-p.xmin-p.pen_offset;
 const q=[{pen:false},{dwell:.2}],go=(x,y,feed=600)=>q.push({x,y,feed});
 if(current){const c=slot(current);go(c,a);go(c,d,300);q.push({attach:0},{dwell:.25});go(c-dx,d,240);go(c-dx,a,300);}
 const t=slot(target);go(t-dx,a);go(t-dx,d,300);go(t,d,240);q.push({attach:target},{dwell:.25});go(t,a,300);go(x,y,900);q.push({changeDone:true});return q;
}
global.Graphion3D={apiVersion:3,defaults:D,layout,changePlan,create};
})(window);
