
(function(global){
"use strict";
const D=Object.freeze({"rod_d":10,"bearing_od":19,"bearing_len":29,"rod_x":360,"rod_y":290,"screw_d":8,"screw_x":320,"screw_y":250,"motor_body":40,"motor_face":42,"motor_boss":22,"motor_pitch":31,"motor_shaft":5,"axis_z":24,"x_gap":60,"x_y0":20,"y_gap":38,"end_support":12,"clamp_wall":3,"clamp_half_w":17.5,"x_plate_t":5,"y_head_len":40,"y_head_t":4,"pen_offset":39,"base_t":3,"bed_z":9,"bed_t":3,"side_pocket_x":-100,"side_pocket_w":105,"board_w":95,"board_l":110,"board_h":23,"nut_len":18,"nut_od":22,"nut_margin":3,"roller_od":16,"roller_w":5,"roller_track_z":9,"paper_w":210,"paper_h":148,"bed_margin":10});
function layout(p){
 const q={...D,...p};q.x_y1=q.x_y0+q.x_gap;q.x_screw_y=(q.x_y0+q.x_y1)/2;q.y_motor_face=q.x_y1+60;q.y_rod_start=q.y_motor_face+8;q.x_screw_start=14;q.y_screw_start=q.y_motor_face+14;
 q.clamp_r=q.bearing_od/2+q.clamp_wall;q.x_bearing_spacing=q.bearing_len+6;q.x_plate_w=q.x_bearing_spacing+q.bearing_len+10;q.x_plate_top=q.axis_z-q.clamp_r;
 q.xmin=Math.max(q.end_support+q.x_plate_w/2+2,q.x_screw_start+q.nut_len/2+q.nut_margin);
 q.xmax=Math.min(q.rod_x-q.end_support-q.x_plate_w/2-2,q.x_screw_start+q.screw_x-q.nut_len/2-q.nut_margin);
 q.ymin=Math.max(q.y_rod_start+q.end_support+q.y_head_len/2+2,q.y_screw_start+q.nut_len/2+q.nut_margin);
 q.ymax=Math.min(q.y_rod_start+q.rod_y-q.end_support-q.y_head_len/2-2,q.y_screw_start+q.screw_y-q.nut_len/2-q.nut_margin);
 q.travelX=q.xmax-q.xmin;q.travelY=q.ymax-q.ymin;
 q.paper_x=(q.xmin+q.xmax)/2+q.pen_offset-q.paper_w/2;q.paper_y=(q.ymin+q.ymax)/2-q.paper_h/2;
 q.base_x0=q.side_pocket_x-5;q.base_x1=q.rod_x+25;q.base_y0=-5;q.base_y1=q.y_rod_start+q.rod_y+15;q.base_w=q.base_x1-q.base_x0;q.base_l=q.base_y1-q.base_y0;
 if(!Object.values(q).every(Number.isFinite)||q.travelX<200||q.travelY<140||q.rod_d<=0||q.bearing_od<=q.rod_d||q.bearing_len<=0||q.motor_body<15||q.motor_body>75||q.bed_z>=q.axis_z-q.clamp_r-1||q.axis_z-q.motor_face/2<q.base_t)throw Error("invalid geometry or A5 travel");
 return q;
}
function create(host,callbacks){
 const T=global.THREE;if(!T)throw Error("Three.js unavailable");
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(global.devicePixelRatio||1,2));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;host.appendChild(renderer.domElement);
 renderer.domElement.tabIndex=0;renderer.domElement.setAttribute("aria-label","3D");
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,0.1,6000);
 scene.add(new T.HemisphereLight(0xffffff,0x777c85,2));const light=new T.DirectionalLight(0xffffff,2.2);light.position.set(-200,-300,800);scene.add(light);const fill=new T.DirectionalLight(0xffffff,.7);fill.position.set(400,300,200);scene.add(fill);
 const materials={base:new T.MeshStandardMaterial({color:0x969a9c,roughness:.8}),paper:new T.MeshStandardMaterial({color:0xf7f4e9,roughness:1}),bed:new T.MeshStandardMaterial({color:0x777e81}),metal:new T.MeshStandardMaterial({color:0xbcc5cc,metalness:.6,roughness:.28}),motor:new T.MeshStandardMaterial({color:0x30353b,roughness:.7}),pla:new T.MeshStandardMaterial({color:0x62839b,roughness:.65}),brass:new T.MeshStandardMaterial({color:0xb39159,metalness:.5,roughness:.38}),pcb:new T.MeshStandardMaterial({color:0x30614a}),black:new T.MeshStandardMaterial({color:0x22272b}),servo:new T.MeshStandardMaterial({color:0x254f86}),pen:new T.MeshStandardMaterial({color:0xe5ad3f}),white:new T.MeshStandardMaterial({color:0xffffff})};
 let p,root,xCar,yCar,penLift,baseGroup,electronics,traceLine,traceRef,traceCount=-1,selected=null,outline=null,view="iso",theta=-.72,phi=.87,zoom=1,center=new T.Vector3(),drag=null,disposed=false,visibleBase=true,visibleElectronics=true;
 const ray=new T.Raycaster(), ndc=new T.Vector2();
 const v=(x,y,z)=>new T.Vector3(x,y,z);
 function group(parent,name,detail){const g=new T.Group();if(name)g.userData={name,detail};parent.add(g);return g}
 function mesh(parent,geometry,mat,x,y,z){const m=new T.Mesh(geometry,materials[mat]);m.position.set(x,y,z);parent.add(m);return m}
 function box(parent,x,y,z,w,l,h,mat){return mesh(parent,new T.BoxGeometry(w,l,h),mat,x,y,z)}
 function cyl(parent,x,y,z,d,l,axis,mat){const m=mesh(parent,new T.CylinderGeometry(d/2,d/2,l,32),mat,x,y,z);if(axis==="x")m.rotation.z=-Math.PI/2;if(axis==="z")m.rotation.x=Math.PI/2;return m}
 function ring(parent,x,y,z,od,id,len,axis,mat){const shape=new T.Shape();shape.absarc(0,0,od/2,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(0,0,id/2,0,Math.PI*2,true);shape.holes.push(hole);const g=new T.ExtrudeGeometry(shape,{depth:len,bevelEnabled:false,curveSegments:16});g.translate(0,0,-len/2);const m=mesh(parent,g,mat,x,y,z);if(axis==="x")m.rotation.y=Math.PI/2;if(axis==="y")m.rotation.x=-Math.PI/2;return m}
 function motor(parent,x,y,z,axis){const g=group(parent,"nema",p.motor_face+" × "+p.motor_face+" × "+p.motor_body+" mm · Ø"+p.motor_shaft+" shaft");g.position.set(x,y,z);if(axis==="y")g.rotation.z=Math.PI/2;
 const w=p.motor_face,L=p.motor_body,e=Math.min(7,L/4);box(g,-L/2,0,0,L-2*e,w-1.5,w-1.5,"motor");for(const a of [-L+e/2,-e/2]){box(g,a,0,0,e,w,w,"metal");for(const yy of [-p.motor_pitch/2,p.motor_pitch/2])for(const zz of [-p.motor_pitch/2,p.motor_pitch/2])cyl(g,a+e/2+.1,yy,zz,3,.3,"x","black")}
 cyl(g,1,0,0,p.motor_boss,2,"x","metal");cyl(g,12.75,0,0,p.motor_shaft,23.5,"x","metal");box(g,-L+7,-w/2-2,0,10,4,9,"black");return g}
 function coupler(parent,x,y,z,axis){const g=group(parent,"coupler","Ø19 × 24 mm · provisional");cyl(g,x,y,z,19,24,axis,"metal");for(let i=-8;i<=8;i+=4)cyl(g,x+(axis==="x"?i:0),y+(axis==="y"?i:0),z,19.2,.7,axis,"black")}
 function screw(parent,x,y,z,len,axis){const g=group(parent,"screw","Ø"+p.screw_d+" × "+len+" mm");cyl(g,x,y,z,p.screw_d-1,len,axis,"metal");
 const pts=[],step=8,turns=len/step,segments=Math.ceil(turns*12);for(let i=0;i<=segments;i++){const u=i/segments,a=u*turns*Math.PI*2,b=(u-.5)*len,r=p.screw_d/2;pts.push(axis==="x"?v(x+b,y+Math.cos(a)*r,z+Math.sin(a)*r):v(x+Math.cos(a)*r,y+b,z+Math.sin(a)*r))}
 const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x8d959c}));g.add(line)}
 function bearing(parent,x,y,z,axis){const g=group(parent,"bearing","Ø"+p.rod_d+" / Ø"+p.bearing_od+" × "+p.bearing_len+" mm");const l=p.bearing_len,w=2*p.clamp_half_w,h=2*p.clamp_r;box(g,x,y,z,axis==="x"?l:w,axis==="x"?w:l,h,"pla");ring(g,x,y,z,p.bearing_od,p.rod_d,l+1,axis,"metal");for(const s of [-1,1])for(const a of [-1,1])cyl(g,x+(axis==="x"?s*(l/2-5):a*14.5),y+(axis==="x"?a*14.5:s*(l/2-5)),z+h/2+.5,5,1,"z","metal")}
 function disposeObject(o){o.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material&&!Object.values(materials).includes(n.material))n.material.dispose()});scene.remove(o)}
 function clearSelection(){selected=null;if(outline){scene.remove(outline);outline.geometry.dispose();outline.material.dispose();outline=null}callbacks.select(null)}
 function rebuild(params){const next=layout(params);clearSelection();if(root)disposeObject(root);p=next;root=group(scene);baseGroup=group(root,"base",p.base_w+" × "+p.base_l+" × "+p.base_t+" mm");
 box(baseGroup,(p.base_x0+p.base_x1)/2,(p.base_y0+p.base_y1)/2,p.base_t/2,p.base_w,p.base_l,p.base_t,"base");
 const bed=group(root,"bed",p.paper_w+2*p.bed_margin+" × "+(p.paper_h+2*p.bed_margin)+" mm");box(bed,p.paper_x+p.paper_w/2,p.paper_y+p.paper_h/2,p.bed_z-p.bed_t/2,p.paper_w+2*p.bed_margin,p.paper_h+2*p.bed_margin,p.bed_t,"bed");
 for(const xx of [p.paper_x-5,p.paper_x+p.paper_w/2,p.paper_x+p.paper_w+5])box(bed,xx,p.paper_y+p.paper_h/2,(p.bed_z-p.bed_t+p.base_t)/2,10,p.paper_h+2*p.bed_margin,p.bed_z-p.bed_t-p.base_t,"pla");
 const paper=group(root,"paper","210 × 148 mm");box(paper,p.paper_x+p.paper_w/2,p.paper_y+p.paper_h/2,p.bed_z+.11,210,148,.22,"paper");
 const outlinePts=[v(p.paper_x+5,p.paper_y+4,p.bed_z+.35),v(p.paper_x+205,p.paper_y+4,p.bed_z+.35),v(p.paper_x+205,p.paper_y+144,p.bed_z+.35),v(p.paper_x+5,p.paper_y+144,p.bed_z+.35)];root.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(outlinePts),new T.LineBasicMaterial({color:0x477f58})));
 for(const yy of [p.x_y0,p.x_y1]){const g=group(root,"rod","Ø"+p.rod_d+" × "+p.rod_x+" mm");cyl(g,p.rod_x/2,yy,p.axis_z,p.rod_d,p.rod_x,"x","metal");for(const xx of [p.end_support/2,p.rod_x-p.end_support/2])box(root,xx,yy,(p.axis_z+p.rod_d/2+4+p.base_t)/2,p.end_support,24,p.axis_z+p.rod_d/2+4-p.base_t,"pla")}
 motor(root,0,p.x_screw_y,p.axis_z,"x");coupler(root,7,p.x_screw_y,p.axis_z,"x");screw(root,p.x_screw_start+p.screw_x/2,p.x_screw_y,p.axis_z,p.screw_x,"x");
 xCar=group(root);box(xCar,0,(p.x_y0+p.x_y1)/2,p.x_plate_top-p.x_plate_t/2,p.x_plate_w,p.x_gap+2*p.clamp_half_w+4,p.x_plate_t,"pla");
 for(const xx of [-p.x_bearing_spacing/2,p.x_bearing_spacing/2])for(const yy of [p.x_y0,p.x_y1])bearing(xCar,xx,yy,p.axis_z,"x");
 ring(xCar,0,p.x_screw_y,p.axis_z,p.nut_od,p.screw_d,p.nut_len,"x","brass");
 motor(xCar,0,p.y_motor_face,p.axis_z,"y");coupler(xCar,0,p.y_motor_face+7,p.axis_z,"y");
 for(const s of [-1,1]){box(xCar,s*(p.motor_face/2+6),(p.x_y1+p.y_rod_start)/2,p.x_plate_top-p.x_plate_t/2,8,p.y_rod_start-p.x_y1,p.x_plate_t,"pla");const g=group(xCar,"rod","Ø"+p.rod_d+" × "+p.rod_y+" mm");cyl(g,s*p.y_gap/2,p.y_rod_start+p.rod_y/2,p.axis_z,p.rod_d,p.rod_y,"y","metal")}
 for(const yy of [p.y_rod_start+p.end_support/2,p.y_rod_start+p.rod_y-p.end_support/2])box(xCar,0,yy,p.axis_z,p.y_gap+18,p.end_support,20,"pla");
 screw(xCar,0,p.y_screw_start+p.screw_y/2,p.axis_z,p.screw_y,"y");
 box(root,p.rod_x/2,p.y_rod_start+p.rod_y-1.5,p.roller_track_z-1,p.rod_x,13,2,"metal");cyl(xCar,0,p.y_rod_start+p.rod_y-2,p.roller_track_z+p.roller_od/2,p.roller_od,p.roller_w,"y","black");
 yCar=group(xCar);for(const s of [-1,1])bearing(yCar,s*p.y_gap/2,0,p.axis_z,"y");ring(yCar,0,0,p.axis_z,p.nut_od,p.screw_d,p.nut_len,"y","brass");
 box(yCar,0,0,p.axis_z+p.clamp_r+p.y_head_t/2,p.y_gap+2*p.clamp_half_w,p.y_head_len,p.y_head_t,"pla");
 const sg=group(yCar,"servo","SG90 · 23 × 12 × 29 mm nominal");box(sg,22,0,p.axis_z+p.clamp_r+p.y_head_t+6,23,29,12,"servo");box(sg,22,0,p.axis_z+p.clamp_r+p.y_head_t+4,32,12,2,"servo");cyl(sg,30,0,p.axis_z+p.clamp_r+p.y_head_t+13,6,4,"z","white");
 box(yCar,p.pen_offset,0,p.axis_z+18,16,20,20,"black");penLift=group(yCar,"pen","Ø9 × 90 mm envelope");cyl(penLift,p.pen_offset,0,p.bed_z+47,9,86,"z","pen");const tip=mesh(penLift,new T.ConeGeometry(3,4,16), "black",p.pen_offset,0,p.bed_z+2);tip.rotation.x=-Math.PI/2;
 electronics=group(root,"board",p.board_w+" × "+p.board_l+" × "+p.board_h+" mm · provisional side pocket");box(electronics,p.side_pocket_x+4+p.board_w/2,180+p.board_l/2,p.base_t+3+.8,p.board_w,p.board_l,1.6,"pcb");for(let i=0;i<3;i++){box(electronics,p.side_pocket_x+20+i*26,210,14,20,25,16,"black");box(electronics,p.side_pocket_x+20+i*26,240,10,18,12,8,"metal")}box(electronics,p.side_pocket_x+20,271,14,20,22,16,"metal");
 traceLine=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x272a2d}));root.add(traceLine);traceRef=null;traceCount=-1;root.updateMatrixWorld(true);baseGroup.visible=visibleBase;electronics.visible=visibleElectronics;reset(view);return p}
 function reset(which="iso"){view=which;center.set((p.base_x0+p.base_x1)/2,(p.base_y0+p.base_y1)/2,15);zoom=1;if(which==="iso"){theta=-.72;phi=.87}else if(which==="front"){theta=Math.PI/2;phi=Math.PI/2}else if(which==="side"){theta=0;phi=Math.PI/2}else{theta=-Math.PI/2;phi=.00001}render()}
 function render(){if(disposed||!p||host.hidden)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const fit=Math.max(p.base_w,p.base_l)*.72/zoom,a=w/h;camera.left=-fit*Math.max(a,1);camera.right=-camera.left;camera.top=fit*Math.max(1/a,1);camera.bottom=-camera.top;camera.up.set(0,0,1);if(phi<.001)camera.up.set(0,-1,0);camera.position.copy(center).add(v(Math.cos(theta)*Math.sin(phi),Math.sin(theta)*Math.sin(phi),Math.cos(phi)).multiplyScalar(1000));camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();if(outline&&selected)outline.update();renderer.render(scene,camera)}
 function update(x,y,down,trace){if(!p)return;xCar.position.x=p.xmin+x;yCar.position.y=p.ymin+y;penLift.position.z=down?0:5;
 if(traceRef!==trace||traceCount!==trace.length||trace.length===25000){const arr=new Float32Array(trace.length*6);let i=0;for(const s of trace){arr.set([p.xmin+p.pen_offset+s[0],p.ymin+s[1],p.bed_z+.45,p.xmin+p.pen_offset+s[2],p.ymin+s[3],p.bed_z+.45],i);i+=6}traceLine.geometry.dispose();traceLine.geometry=new T.BufferGeometry();traceLine.geometry.setAttribute("position",new T.BufferAttribute(arr,3));traceRef=trace;traceCount=trace.length}root.updateMatrixWorld(true);render()}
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
