/* GRAPHION Rev.0 - parametric layout / fit-test parts
   Units mm. A5 canvas revision; donor dimensions still provisional. Do not cut rods or screws.
   Select part in Customizer. Assembly is a layout, not a production STL.
   X along width, Y from rear toward front, Z up from base underside.
*/
part="assembly"; // [assembly,clamp_lower,clamp_upper,x_plate,motor_plate,shaft_block,fit_coupon]
// Donor measurements: REPLACE after measuring
rod_d=10; bearing_od=19; bearing_len=29;
rod_x=360; rod_y=290; screw_d=8; screw_x=320; screw_y=250;
motor_body=40; motor_face=42; motor_boss=22; motor_pitch=31; motor_shaft=5;
// Layout
axis_z=24; x_gap=60; x_y0=20; x_y1=x_y0+x_gap; x_screw_y=(x_y0+x_y1)/2;
y_gap=38; y_motor_face=x_y1+60; y_rod_start=y_motor_face+8;
x_screw_start=14; y_screw_start=y_motor_face+14;
end_support=12; clamp_wall=3; bearing_fit=0.25; bolt_clear=3.3;
clamp_r=bearing_od/2+clamp_wall; clamp_half_w=17.5;
clamp_bolt_y=14.5; clamp_bolt_x=bearing_len/2-5;
x_bearing_spacing=bearing_len+6; x_plate_w=x_bearing_spacing+bearing_len+10;
x_plate_top=axis_z-clamp_r; x_plate_t=5;
y_head_len=40; y_head_t=4; pen_offset=39;
base_t=3; bed_z=9; bed_t=3; side_pocket_x=-100; side_pocket_w=105;
board_w=95; board_l=110; board_h=23; board_clear=3;
// Nut and hardware envelopes, not measured
nut_len=18; nut_od=22; nut_margin=3;
roller_od=16; roller_w=5; roller_track_z=9;
// Travel envelopes
xmin=max(end_support+x_plate_w/2+2,x_screw_start+nut_len/2+nut_margin);
xmax=min(rod_x-end_support-x_plate_w/2-2,x_screw_start+screw_x-nut_len/2-nut_margin);
ymin=max(y_rod_start+end_support+y_head_len/2+2,y_screw_start+nut_len/2+nut_margin);
ymax=min(y_rod_start+rod_y-end_support-y_head_len/2-2,y_screw_start+screw_y-nut_len/2-nut_margin);
xc=(xmin+xmax)/2; yc=(ymin+ymax)/2;
base_x0=side_pocket_x-5; base_x1=rod_x+25; base_y0=-5; base_y1=y_rod_start+rod_y+15;
base_w=base_x1-base_x0; base_l=base_y1-base_y0;
// A5 landscape, independent of the full uncut donor-axis travel.
paper_w=210; paper_h=148; bed_margin=10;
paper_x=(xmin+xmax)/2+pen_offset-paper_w/2; paper_y=(ymin+ymax)/2-paper_h/2;
$fn=48;
echo("Travel X,Y mm",xmax-xmin,ymax-ymin);
echo("Base W,L mm",base_w,base_l);
echo("Motor max Z, head plate max Z",axis_z+motor_face/2,axis_z+clamp_r+y_head_t);
assert(xmax>xmin && ymax>ymin,"Travel invalid - check donor lengths");
assert(bed_z<axis_z-clamp_r-1,"Bed hits bearing housing");
assert(axis_z-motor_face/2>=base_t,"Motor intersects base");
module cx(l,d){rotate([0,90,0]) cylinder(h=l,d=d,center=true);}
module cy(l,d){rotate([90,0,0]) cylinder(h=l,d=d,center=true);}
module holez(h=100,d=bolt_clear){cylinder(h=h,d=d,center=true);}
module clamp_bolts(){for(a=[-clamp_bolt_x,clamp_bolt_x],b=[-clamp_bolt_y,clamp_bolt_y]) translate([a,b,0]) holez();}
module clamp_raw(){union(){cx(bearing_len,2*clamp_r);cube([bearing_len,2*clamp_half_w,2*clamp_r],center=true);}}
module clamp_half(upper=true){difference(){intersection(){clamp_raw(); translate([0,0,upper?clamp_r/2:-clamp_r/2]) cube([bearing_len+2,2*clamp_half_w+2,clamp_r],center=true);}cx(bearing_len+2,bearing_od+bearing_fit);clamp_bolts();}}
module clamp_assembly(){color("#90a7b1") {clamp_half(true);clamp_half(false);} color("#d0d6d7") difference(){cx(bearing_len,bearing_od);cx(bearing_len+1,rod_d);}}
// X plate fork: no material under Y motor body. M3 holes for clamps.
module x_plate(){difference(){union(){translate([-x_plate_w/2,x_y0-clamp_half_w-2,0])cube([x_plate_w,x_y1-x_y0+2*clamp_half_w+4,x_plate_t]);for(s=[-1,1])translate([s>0?motor_face/2+2:-x_plate_w/2,x_y1+clamp_half_w,0])cube([x_plate_w/2-motor_face/2-2,y_rod_start-x_y1-clamp_half_w+11,x_plate_t]);translate([-x_plate_w/2,y_motor_face,0])cube([x_plate_w,y_rod_start-y_motor_face+11,x_plate_t]);}for(x=[-x_bearing_spacing/2,x_bearing_spacing/2],y=[x_y0,x_y1])translate([x,y,0])clamp_bolts();for(s=[-1,1],y=[y_motor_face+4,y_rod_start+6])translate([s*(motor_face/2+6),y,0])holez();}}
// motor plate flat in XY for printing; fasten separately to metal/angle bracket
module motor_plate(){difference(){translate([-motor_face/2-4,-motor_face/2,0])cube([motor_face+8,motor_face,5]);translate([0,0,-1])cylinder(h=7,d=motor_boss+0.8);for(x=[-motor_pitch/2,motor_pitch/2],y=[-motor_pitch/2,motor_pitch/2])translate([x,y,0])holez();}}
// provisional end clamp; reuse existing aluminium blocks where possible
module shaft_block(){difference(){translate([-end_support/2,-12,-axis_z+base_t])cube([end_support,24,axis_z-base_t+rod_d/2+4]);cx(end_support+2,rod_d+0.3);translate([0,0,rod_d/2+2])cube([end_support+2,1.1,rod_d+4],center=true);translate([0,0,rod_d/2+2])rotate([90,0,0])cylinder(h=26,d=bolt_clear,center=true);for(s=[-1,1])translate([0,s*8,-axis_z+base_t])holez(h=10);}}
module nut_dummy(dir="x"){color("#b98e4e") if(dir=="x")difference(){cx(nut_len,nut_od);cx(nut_len+1,screw_d);}else difference(){cy(nut_len,nut_od);cy(nut_len+1,screw_d);}}
module motor_x(){color("#373d42")translate([-motor_body,x_screw_y-motor_face/2,axis_z-motor_face/2])cube([motor_body,motor_face,motor_face]);color("#267ab0")translate([7,x_screw_y,axis_z])cx(24,19);}
module motor_y(){color("#373d42")translate([xc-motor_face/2,y_motor_face-motor_body,axis_z-motor_face/2])cube([motor_face,motor_body,motor_face]);color("#267ab0")translate([xc,y_motor_face+7,axis_z])cy(24,19);}
module assembly(){
 color("#777e80")translate([base_x0,base_y0,0])cube([base_w,base_l,base_t]);
 for(x=[paper_x-bed_margin,paper_x+paper_w/2-5,paper_x+paper_w+bed_margin-10]) color("#8299a6")translate([x,paper_y-bed_margin,base_t])cube([10,paper_h+2*bed_margin,bed_z-bed_t-base_t]);
 color("#c8c4b1")translate([paper_x-bed_margin,paper_y-bed_margin,bed_z-bed_t])cube([paper_w+2*bed_margin,paper_h+2*bed_margin,bed_t]);
 color("#f7f6e9")translate([paper_x,paper_y,bed_z])cube([paper_w,paper_h,.22]);
 for(y=[x_y0,x_y1]){color("#c3c9cc")translate([rod_x/2,y,axis_z])cx(rod_x,rod_d);for(x=[end_support/2,rod_x-end_support/2]) color("#a1a8ac")translate([x,y,axis_z])shaft_block();}
 motor_x(); color("#a5a9ab")translate([x_screw_start+screw_x/2,x_screw_y,axis_z])cx(screw_x,screw_d);
 color("#8299a6")translate([xc,0,x_plate_top-x_plate_t])x_plate();
 for(x=[xc-x_bearing_spacing/2,xc+x_bearing_spacing/2],y=[x_y0,x_y1])translate([x,y,axis_z])clamp_assembly();
 translate([xc,x_screw_y,axis_z])nut_dummy();
 motor_y(); color("#91a3a9")translate([xc,y_motor_face,axis_z])rotate([-90,0,0])motor_plate();
 for(x=[xc-y_gap/2,xc+y_gap/2]){color("#c3c9cc")translate([x,y_rod_start+rod_y/2,axis_z])cy(rod_y,rod_d);}
 color("#8299a6")translate([xc-y_gap/2-9,y_rod_start,x_plate_top])cube([y_gap+18,end_support,axis_z-10-x_plate_top]);
 for(y=[y_rod_start,y_rod_start+rod_y-end_support])color("#8299a6")difference(){translate([xc-y_gap/2-9,y,axis_z-10])cube([y_gap+18,end_support,20]);for(x=[xc-y_gap/2,xc+y_gap/2])translate([x,y+end_support/2,axis_z])cy(end_support+2,rod_d+0.2);translate([xc,y+end_support/2,axis_z])cy(end_support+2, screw_d+3);}
 color("#a5a9ab")translate([xc,y_screw_start+screw_y/2,axis_z])cy(screw_y,screw_d);
 for(x=[xc-y_gap/2,xc+y_gap/2])translate([x,yc,axis_z])rotate([0,0,90])clamp_assembly();
 translate([xc,yc,axis_z])nut_dummy("y");
 color("#8299a6")translate([xc-y_gap/2-clamp_half_w,yc-y_head_len/2,axis_z+clamp_r])cube([y_gap+2*clamp_half_w,y_head_len,y_head_t]);
 // Nut mounting plates are envelopes; drill to the measured donor nut pattern.
 color("#8299a6") difference(){translate([xc+nut_len/2,x_screw_y-12,x_plate_top])cube([5,24,axis_z+12-x_plate_top]);translate([xc+nut_len/2+2.5,x_screw_y,axis_z])cx(7,screw_d+2);}
 color("#8299a6") difference(){translate([xc-12,yc+nut_len/2,axis_z-12])cube([24,5,24+clamp_r-12]);translate([xc,yc+nut_len/2+2.5,axis_z])cy(7,screw_d+2);}
 // SG90 and floating pen are envelope placeholders
 color("#3e596c")translate([xc+10,yc-12,axis_z+clamp_r+y_head_t])cube([23,24,12]);
 color("#c59c47")translate([xc+pen_offset,yc,bed_z])cylinder(h=90,d=9);color("#41484c")translate([xc+pen_offset-8,yc-10,axis_z+8])cube([16,20,20]);
 // Front roller axis parallel to Y; track takes vertical load only
 color("#74868b")translate([0,y_rod_start+rod_y-8,roller_track_z-2])cube([rod_x,13,2]);
 color("#47515a")translate([xc,y_rod_start+rod_y-2,roller_track_z+roller_od/2])cy(roller_w,roller_od);
 color("#8299a6")translate([xc-7,y_rod_start+rod_y-8,roller_track_z+roller_od/2])cube([14,4,axis_z+10-(roller_track_z+roller_od/2)]);
 // electronics pocket underneath removable side cover (not underneath moving arm)
 color("#3a805c")translate([side_pocket_x+4,180,base_t+3])cube([board_w,board_l,1.6]);
 color("#34574e",0.65)translate([side_pocket_x+4,180,base_t+4.6])cube([board_w,board_l,board_h-1.6]);
 color("#8a9398",0.22)translate([side_pocket_x,165,base_t])cube([side_pocket_w,145,axis_z+motor_face/2-base_t]);
}
module fit_coupon(){difference(){cube([45,30,8]);for(i=[0:2])translate([8+i*14,15,4])cylinder(h=10,d=rod_d+0.1+i*0.15,center=true);}}
if(part=="assembly")assembly();
else if(part=="clamp_lower")translate([0,0,clamp_r])clamp_half(false);
else if(part=="clamp_upper")rotate([180,0,0])translate([0,0,-clamp_r])clamp_half(true);
else if(part=="x_plate")x_plate();
else if(part=="motor_plate")motor_plate();
else if(part=="shaft_block")translate([0,0,axis_z-base_t])shaft_block();
else if(part=="fit_coupon")fit_coupon();
