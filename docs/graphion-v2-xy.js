
(function(global){
"use strict";
const D=Object.freeze({"rod_d":10,"bearing_od":19,"bearing_len":29,"rod_x":360,"rod_y":290,"screw_d":8,"screw_x":320,"screw_y":250,"motor_body":40,"motor_face":42,"motor_boss":22,"motor_pitch":31,"motor_shaft":5,"axis_z":24,"x_gap":60,"x_y0":20,"y_gap":38,"end_support":12,"clamp_wall":3,"clamp_half_w":17.5,"x_plate_t":5,"y_head_len":40,"y_head_t":4,"pen_offset":39,"base_t":3,"bed_z":9,"bed_t":3,"side_pocket_x":-100,"side_pocket_w":105,"board_w":95,"board_l":110,"board_h":23,"nut_len":18,"nut_od":22,"nut_margin":3,"roller_od":16,"roller_w":5,"roller_track_z":9,"paper_w":210,"paper_h":148,"bed_margin":10});
function layout(params){
 const q={...D,...params};
 q.x_y0=20;q.y_rod_start=39;q.y_rod_end=q.y_rod_start+q.rod_y;q.y_gap=64;
 q.pitch_r=40/(2*Math.PI);q.belt_width=6;q.belt_thickness=1.5;
 q.y_drive=q.y_rod_end-30;q.y_idler=q.y_rod_start+12;q.track_y=q.y_drive-38;q.belt_y=q.y_drive+50;
 q.drive_x=q.motor_face/2+2;q.idler_x=q.rod_x-16;q.motor_face_z=q.axis_z-12;
 q.clamp_r=q.bearing_od/2+q.clamp_wall;q.x_bearing_spacing=q.bearing_len+6;q.x_plate_w=q.x_bearing_spacing+q.bearing_len+10;
 q.arm_half=Math.max(q.y_gap/2+q.rod_d/2+3,q.y_gap/2+q.clamp_half_w,q.x_plate_w/2);
 q.xmin=Math.max(q.end_support+q.x_plate_w/2+2,q.drive_x+18,q.arm_half+2);
 q.xmax=Math.min(q.rod_x-q.end_support-q.x_plate_w/2-2,q.idler_x-18,q.rod_x-q.arm_half-2);
 q.ymin=Math.max(q.y_rod_start+q.end_support+q.y_head_len/2+2,q.y_idler+8+q.y_head_len/2+2);
 q.ymax=Math.min(q.y_rod_end-q.end_support-q.y_head_len/2-2,q.track_y-q.y_head_len/2-8);
 q.travelX=q.xmax-q.xmin;q.travelY=q.ymax-q.ymin;
 q.paper_x=(q.xmin+q.xmax)/2-105;q.paper_y=(q.ymin+q.ymax)/2-74;
 q.track_top=q.axis_z-q.roller_od/2;q.belt_length=2*(q.idler_x-q.drive_x)+40;q.y_belt_length=2*(q.y_drive-q.y_idler)+40;
 q.base_x0=-8;q.base_x1=q.rod_x+8;q.base_y0=0;q.base_y1=q.belt_y+29;q.base_w=q.base_x1-q.base_x0;q.base_l=q.base_y1;
 q.motor_bottom=q.motor_face_z-q.motor_body;q.pocket_bottom=q.motor_bottom-4;q.pocket_y0=q.y_drive-27;
 q.roller_offset=18;
 if(!Object.values(q).every(Number.isFinite)||q.travelX<200||q.travelY<140||q.rod_d<=0||q.bearing_od<=q.rod_d||q.bearing_od>22||q.bearing_len<15||q.bearing_len>40||q.motor_body<15||q.motor_body>75||q.bed_z>=q.axis_z-q.clamp_r-1||q.track_top<=q.base_t+2||q.motor_face_z+24.5<q.axis_z+4.8||q.motor_face_z+2>=q.axis_z-9.35||q.track_y+7>=q.pocket_y0||q.roller_offset-q.roller_od/2<=q.pitch_r+q.belt_thickness/2||q.y_gap/2-q.rod_d/2<=26||q.belt_y-q.y_drive<48)throw Error("invalid dual GT2 layout / insufficient A5 travel");
 return q;
}
function create(host,callbacks){
 const T=global.THREE;if(!T)throw Error("Three.js unavailable");
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(global.devicePixelRatio||1,2));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;host.appendChild(renderer.domElement);
 renderer.domElement.tabIndex=0;renderer.domElement.setAttribute("aria-label","3D");
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,0.1,6000);
 scene.add(new T.HemisphereLight(0xffffff,0x777c85,2));const light=new T.DirectionalLight(0xffffff,2.2);light.position.set(-200,-300,800);scene.add(light);const fill=new T.DirectionalLight(0xffffff,.7);fill.position.set(400,300,200);scene.add(fill);
 const materials={base:new T.MeshStandardMaterial({color:0x969a9c,roughness:.8}),paper:new T.MeshStandardMaterial({color:0xf7f4e9,roughness:1}),bed:new T.MeshStandardMaterial({color:0x777e81}),metal:new T.MeshStandardMaterial({color:0xbcc5cc,metalness:.6,roughness:.28}),motor:new T.MeshStandardMaterial({color:0x30353b,roughness:.7}),pla:new T.MeshStandardMaterial({color:0x62839b,roughness:.65}),brass:new T.MeshStandardMaterial({color:0xb39159,metalness:.5,roughness:.38}),pcb:new T.MeshStandardMaterial({color:0x30614a}),black:new T.MeshStandardMaterial({color:0x22272b}),servo:new T.MeshStandardMaterial({color:0x254f86}),pen:new T.MeshStandardMaterial({color:0xe5ad3f}),white:new T.MeshStandardMaterial({color:0xffffff})};
 let drivePulley,idlerPulley,yDrivePulley,yIdlerPulley;let p,root,xCar,yCar,penLift,baseGroup,electronics,traceLine,traceRef,traceCount=-1,selected=null,outline=null,view="iso",theta=-.72,phi=.87,zoom=1,center=new T.Vector3(),drag=null,disposed=false,visibleBase=true,visibleElectronics=true;
 materials.beltY=new T.MeshStandardMaterial({color:0x424950,roughness:.85});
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
 function pulley(parent,x,y,driven,name){
 const g=group(parent,name,"GT2 · 20T · 6 mm · nominal");g.position.set(x,y,p.axis_z);const rotor=group(g),r=p.pitch_r;
 ring(rotor,0,0,0,2*r-1,5,7,"z","metal");for(let i=0;i<20;i++){const a=i*Math.PI/10;const tooth=box(rotor,(r-.5)*Math.cos(a),(r-.5)*Math.sin(a),0,1,1,6,"metal");tooth.rotation.z=a}
 for(const z of [-4.2,4.2])ring(rotor,0,0,z,16,5,1.2,"z","metal");
 if(driven)ring(rotor,0,0,-7.1,12,5,4.5,"z","metal");else cyl(g,0,0,-6,5,26,"z","metal");return rotor;
 }
 function beltLoop(parent,x0,y0,x1,y1,name,mat){
 const L=Math.hypot(x1-x0,y1-y0),r=p.pitch_r;
 const g=group(parent,name,(2*L+40).toFixed(0)+" mm pitch length · GT2 2 × 6 mm");g.position.set(x0,y0,p.axis_z);g.rotation.z=Math.atan2(y1-y0,x1-x0);
 function capsule(r){const points=[];for(let i=0;i<=32;i++){const a=-Math.PI/2+i*Math.PI/32;points.push(new T.Vector2(L+r*Math.cos(a),r*Math.sin(a)))}for(let i=0;i<=32;i++){const a=Math.PI/2+i*Math.PI/32;points.push(new T.Vector2(r*Math.cos(a),r*Math.sin(a)))}return points}
 const shape=new T.Shape(capsule(r+p.belt_thickness/2));shape.holes.push(new T.Path(capsule(r-p.belt_thickness/2).reverse()));
 const geo=new T.ExtrudeGeometry(shape,{depth:p.belt_width,bevelEnabled:false});geo.translate(0,0,-p.belt_width/2);mesh(g,geo,mat,0,0,0);return g;
 }
 function rebuild(params){
 const next=layout(params);clearSelection();if(root)disposeObject(root);p=next;root=group(scene);
 baseGroup=group(root,"base",p.base_w+" × "+p.base_l+" mm · deck and rear motor channel");
 const midX=(p.base_x0+p.base_x1)/2,midY=(p.pocket_y0+p.base_y1)/2,channelL=p.base_y1-p.pocket_y0;
 box(baseGroup,midX,p.pocket_y0/2,p.base_t/2,p.base_w,p.pocket_y0,p.base_t,"base");
 const channel=group(baseGroup,"motorChannel",p.base_w+" × "+channelL+" mm · bottom Z"+p.pocket_bottom);
 const floor=p.pocket_bottom+3,H=-floor;
 box(channel,midX,midY,p.pocket_bottom+1.5,p.base_w,channelL,3,"base");
 for(const xx of [p.base_x0+1,p.base_x1-1])box(channel,xx,midY,floor+H/2,2,channelL,H,"base");
 for(const yy of [p.pocket_y0+1,p.base_y1-1])box(channel,midX,yy,floor+H/2,p.base_w-4,2,H,"base");
 const bed=group(root,"bed","230 × 168 mm");box(bed,p.paper_x+105,p.paper_y+74,p.bed_z-p.bed_t/2,230,168,p.bed_t,"bed");
 for(const xx of [p.paper_x-5,p.paper_x+105,p.paper_x+215])box(bed,xx,p.paper_y+74,(p.bed_z-p.bed_t+p.base_t)/2,10,168,p.bed_z-p.bed_t-p.base_t,"pla");
 const paper=group(root,"paper","210 × 148 mm");box(paper,p.paper_x+105,p.paper_y+74,p.bed_z+.11,210,148,.22,"paper");
 root.add(new T.LineLoop(new T.BufferGeometry().setFromPoints([[5,4],[205,4],[205,144],[5,144]].map(([x,y])=>v(p.paper_x+x,p.paper_y+y,p.bed_z+.35))),new T.LineBasicMaterial({color:0x477f58})));
 const guide=group(root,"rod","Ø"+p.rod_d+" × "+p.rod_x+" mm · X");cyl(guide,p.rod_x/2,p.x_y0,p.axis_z,p.rod_d,p.rod_x,"x","metal");
 for(const xx of [p.end_support/2,p.rod_x-p.end_support/2]){box(root,xx,p.x_y0,(p.axis_z-p.rod_d/2+p.base_t)/2,p.end_support,24,p.axis_z-p.rod_d/2-p.base_t,"pla");ring(root,xx,p.x_y0,p.axis_z,p.rod_d+8,p.rod_d,p.end_support,"x","pla")}
 const track=group(root,"rollerTrack",p.rod_x+" × 14 mm · top Z"+p.track_top);
 box(track,p.rod_x/2,p.track_y,(p.track_top+p.base_t)/2,p.rod_x,14,p.track_top-p.base_t,"metal");
 const fixed=group(root,"fixedX","Fixed shaft-up X motor");
 motor(fixed,p.drive_x,p.belt_y,p.motor_face_z,"up");mountPlate(fixed,p.drive_x,p.belt_y,p.motor_face_z,"motorSupport");
 // Support feet attach to the lowered floor outside the motor body.
 for(const dx of [-25,25])box(fixed,p.drive_x+dx,p.belt_y,(p.motor_face_z+floor)/2,2,46,p.motor_face_z-floor,"pla");
 drivePulley=pulley(fixed,p.drive_x,p.belt_y,true,"drivePulley");
 idlerPulley=pulley(root,p.idler_x,p.belt_y,false,"idlerPulley");
 box(root,p.idler_x,p.belt_y,(p.axis_z-9+floor)/2,22,18,p.axis_z-9-floor,"pla");
 beltLoop(root,p.drive_x,p.belt_y,p.idler_x,p.belt_y,"beltX","black");
 xCar=group(root,"gantry","Moving Y arm · guide centres Z"+p.axis_z);
 for(const xx of [-p.x_bearing_spacing/2,p.x_bearing_spacing/2])bearing(xCar,xx,p.x_y0,p.axis_z,"x");
 const front=group(xCar,"frontBridge","Front guide / Y rod joint, provisional");
 box(front,0,p.x_y0,p.axis_z+p.clamp_r+2,p.x_plate_w,28,4,"pla");
 // Rods end short of the perpendicular guide; join via side cheeks, not intersecting shafts.
 for(const xx of [-p.y_gap/2,p.y_gap/2]){
  const rod=group(xCar,"rod","Ø"+p.rod_d+" × "+p.rod_y+" mm · Y");cyl(rod,xx,(p.y_rod_start+p.y_rod_end)/2,p.axis_z,p.rod_d,p.rod_y,"y","metal");
  for(const yy of [p.y_rod_start+6,p.y_rod_end-6])ring(xCar,xx,yy,p.axis_z,p.rod_d+8,p.rod_d,12,"y","pla");
  box(front,xx,(p.x_y0+p.y_rod_start+6)/2,p.axis_z+p.clamp_r+2,12,p.y_rod_start+12-p.x_y0,4,"pla");
  box(front,xx,p.y_rod_start+6,p.axis_z+8,12,12,8,"pla");
 }
 box(front,0,p.y_idler,p.axis_z-10,p.y_gap+14,16,4,"pla");
 yIdlerPulley=pulley(xCar,0,p.y_idler,false,"idlerPulley");
 // Two vertical support rollers flank the Y belt, with a continuous fixed track.
 for(const xx of [-p.roller_offset,p.roller_offset]){
  const roller=group(xCar,"roller","Ø"+p.roller_od+" × "+p.roller_w+" mm · vertical load");
  cyl(roller,xx,p.track_y,p.axis_z,p.roller_od,p.roller_w,"y","black");cyl(roller,xx,p.track_y,p.axis_z,5,20,"y","metal");
  for(const dy of [-8,8])box(xCar,xx,p.track_y+dy,p.axis_z+6,9,4,14,"pla");
 }
 // Crossmembers at the rear stay above the Y belt; the motor hangs beneath.
 const rear=group(xCar,"rearBridge","Moving drive-side support / motor mount envelope");
 for(const yy of [p.track_y-8,p.track_y+8,p.y_rod_end-6])box(rear,0,yy,p.axis_z+14,p.y_gap+14,5,4,"pla");
 for(const xx of [-p.y_gap/2,p.y_gap/2]){
  box(rear,xx,p.y_rod_end-6,p.axis_z+8,12,12,8,"pla");
  box(rear,xx,p.track_y+8,p.axis_z+8,12,5,8,"pla");
  box(rear,xx,(p.track_y+8+p.y_rod_end-6)/2,p.axis_z+14,8,p.y_rod_end-6-(p.track_y+8),4,"pla");
  box(rear,xx,p.y_drive,p.axis_z+2,6,18,20,"pla");
  box(rear,xx*.9,p.y_drive,p.motor_face_z+1,12,18,2,"pla");
 }
 const ym=group(xCar,"movingY","Shaft-up Y motor · travels with X, not with Y head");
 motor(ym,0,p.y_drive,p.motor_face_z,"up");mountPlate(ym,0,p.y_drive,p.motor_face_z,"motorSupport");yDrivePulley=pulley(ym,0,p.y_drive,true,"drivePulley");
 beltLoop(xCar,0,p.y_idler,0,p.y_drive,"beltY","beltY");
 const clampY=p.belt_y-p.pitch_r;
 const clamp=group(xCar,"beltClamp","X belt ends · provisional");
 box(clamp,0,(p.y_rod_end-6+clampY)/2,p.axis_z+14,24,clampY-(p.y_rod_end-6)+5,4,"pla");
 for(const dy of [-3,3])box(clamp,0,clampY+dy,p.axis_z,24,4,12,"pla");
 for(const xx of [-8,8])box(clamp,xx,clampY,p.axis_z+8,5,5,12,"pla");
 yCar=group(xCar,"head","Y pen carriage · nominal");
 for(const xx of [-p.y_gap/2,p.y_gap/2])bearing(yCar,xx,0,p.axis_z,"y");
 const top=p.axis_z+p.clamp_r;
 // Bridge over belt; two crossbars leave a pen opening.
 for(const yy of [-14,14])box(yCar,0,yy,top+2,p.y_gap+28,10,4,"pla");
 for(const xx of [-14,14])box(yCar,xx,0,top+2,8,18,4,"pla");
 const yc=group(yCar,"beltClamp","Y belt ends · right run, provisional");
 box(yc,p.pitch_r+3,12,p.axis_z,4,16,10,"pla");box(yc,p.pitch_r+3,12,(p.axis_z+top+2)/2,4,16,top+2-p.axis_z,"pla");
 const pen=group(yCar,"pen","Ø9 × 90 mm · envelope only");penLift=pen;
 cyl(pen,0,0,p.bed_z+47,9,86,"z","pen");const tip=mesh(pen,new T.ConeGeometry(3,4,16),"black",0,0,p.bed_z+2);tip.rotation.x=-Math.PI/2;
 ring(yCar,0,0,top+5,15,9,10,"z","black");
 electronics=group(root);
 traceLine=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x272a2d}));root.add(traceLine);traceRef=null;traceCount=-1;root.updateMatrixWorld(true);baseGroup.visible=visibleBase;reset(view);return p;
 }
  function reset(which="iso"){view=which;center.set((p.base_x0+p.base_x1)/2,(p.base_y0+p.base_y1)/2,(p.pocket_bottom+p.axis_z+16)/2);zoom=1;if(which==="iso"){theta=-.72;phi=.87}else if(which==="front"){theta=Math.PI/2;phi=Math.PI/2}else if(which==="side"){theta=0;phi=Math.PI/2}else{theta=-Math.PI/2;phi=.00001}render()}
 function render(){if(disposed||!p||host.hidden)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const fit=Math.max(p.base_w,p.base_l)*.72/zoom,a=w/h;camera.left=-fit*Math.max(a,1);camera.right=-camera.left;camera.top=fit*Math.max(1/a,1);camera.bottom=-camera.top;camera.up.set(0,0,1);if(phi<.001)camera.up.set(0,-1,0);camera.position.copy(center).add(v(Math.cos(theta)*Math.sin(phi),Math.sin(theta)*Math.sin(phi),Math.cos(phi)).multiplyScalar(1000));camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();if(outline&&selected)outline.update();renderer.render(scene,camera)}
 function update(x,y,down,trace){
 if(!p)return;xCar.position.x=p.xmin+x;yCar.position.y=p.ymin+y;penLift.position.z=down?0:5;
 const ax=x/p.pitch_r,ay=y/p.pitch_r;drivePulley.rotation.z=ax;idlerPulley.rotation.z=ax;yDrivePulley.rotation.z=ay;yIdlerPulley.rotation.z=ay;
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
global.Graphion3D={defaults:D,layout,create};
})(window);
