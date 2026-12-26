// Build-time architecture. Every extension shares the host's gravity and identity.
// These shapes and environmental circuits are scenery, never new documentary nodes.
export function growSector(i, { box, beam, cylinder, shape, tree, motion, C }) {
  const soil = i === 0 || i === 3;
  const vine = (x, y, z, length, seed = 0) => {
    let prev = [x, y, z];
    for (let k = 1; k <= length; k++) {
      const a = k * 1.15 + seed, p = [x + Math.sin(a) * .42, y + Math.cos(a) * .3, z - k * .29];
      beam(prev, p, .055, 0x35694b, 4);
      shape([p[0] + Math.cos(a) * .23, p[1], p[2]], [.44, .15, .23], k % 3 ? C.green : C.lime, 4, 2, [0, .3, a]);
      if ((k + seed) % 5 === 0) {
        box(...p, .18, .18, .18, i === 0 ? C.cream : C.pink, 4);
        box(p[0],p[1]-.08,p[2]+.06,.08,.08,.08,C.gold,9);
      }
      prev = p;
    }
  };
  // Different silhouettes reach into the common body; no separate island platforms.
  if (soil) {
    for (let k = 0; k < 5; k++) {
      const x = -4.4 - k * .8, z = k * .38;
      shape([x, .3, z - 1], [2, 3.2 - k * .25, 2], k % 2 ? 0x886a43 : 0x59664a, 1, 2);
      box(x,.3,z,1.5,2.5,.2,0x466b3d,4);
      box(x,.3,z+.15,.8,2,.12,C.water,6);
      beam([x,.3,z],[x+.8,.3,z-.38],.2,C.water,6);
      tree(x,-1,z,`canopy:${i}:${k}`,i===3);
      vine(x,1.3,z,7+k,k);
      motion('water',[x,.3,z+.22],1);
    }
    // Exposed roots make a ribbed bridge over the water, with flowers along its crown.
    for(let j=0;j<3;j++) {
      let prev=[-7,-2+j*.8,0];
      for(let k=1;k<=9;k++) {
        // El puente de raíces termina antes del centro de la bahía, donde va su mundo
        const p=[-7+k*.58,-2+j*.8,Math.sin(k/9*Math.PI)*3.1];
        beam(prev,p,.16,0x705739,2);prev=p;
        if(k%2===0){vine(...p,6,j+k);tree(p[0],p[1],p[2],`arch:${j}:${k}`,i===3);}
      }
    }
    cylinder(-5,2.1,.7,1,.2,C.copper,5,[Math.PI/2,0,0]);
    motion('wheel',[-5,2.1,.7],1);
    motion('wind',[-5,0,3.5],1.6);
    if(i===3) for(let k=0;k<8;k++) {
      const a=k*Math.PI/4,p=[3+Math.cos(a)*2.4,1+Math.sin(a)*2.4,2.8];
      beam([3,1,.4],p,.08,C.copper);
      tree(...p,`floral:${k}`,true);vine(...p,9,k);
    }
  } else if(i===2) {
    // Foundry: squat dark furnaces, orange mouths, tall exhausts and moving presses.
    for(let k=0;k<3;k++) {
      const x=-5.5+k*1.6,y=-1.2;
      box(x,y,1.1,1.35,2.2,2.2,0x344641,8);
      box(x,y-1.12,.8,.85,.08,.9,0xff752c,10);
      cylinder(x,y+.6,3.6,.28,3.1,0x77523b,2);
      for(let z=2.2;z<5.2;z+=.65)cylinder(x,y+.6,z,.35,.12,C.stone,5);
      beam([x,y,2.4],[x,2.9,2.4],.22,C.copper);
      cylinder(x,2.9,1.3,.65,2.5,0x7f9188,8);
      motion('smoke',[x,y+.6,5.2],1);
      motion('fire',[x,y-1.2,.55],.85);
      motion('piston',[x,2.9,2.6],.8);
    }
    for(let k=0;k<10;k++) {
      const x=-7+k*.9;
      box(x,-3,.5,.8,1.1,.12,C.ink,8);
      cylinder(x,-3,.65,.13,1.1,C.stone,5,[Math.PI/2,0,0]);
      beam([x,-3,.3],[x,-3,-.7],.1,C.copper);
    }
    motion('conveyor',[-7,-3,.85],1);
    motion('wheel',[-5,3.7,1.7],1.5);
    for(const x of [-7,1.5])beam([x,-3,-.2],[x,-3,4.8],.22,C.stone);
    beam([-7,-3,4.8],[1.5,-3,4.8],.28,C.gold);
    motion('hoist',[-3.5,-3,4.5],1);
    vine(-6,3,0,10,2);
  } else if(i===7) {
    // Staggered server spires with distinct cooling ribs, data conduits and aerial gates.
    for(let k=0;k<3;k++) {
      const x=-5.5+k*1.7,h=4.5+k*1.1;
      box(x,.2,h/2,1.2,1.3,h,0x153b4d,8);
      for(let z=.3;z<h;z+=.45) {
        box(x,-.5,z,1.08,.07,.18,k%2?C.violet:C.cyan,9);
        box(x+.66,.2,z,.1,1.1,.08,C.stone,5);
      }
      box(x,.2,h+.1,1.6,1.5,.2,C.cyan,5);
      beam([x,.2,h],[x,.2,h+1.1],.07,C.cyan,9);
      motion('fan',[x,-.62,1.4],.55);
      for(let j=0;j<3;j++)beam([x-.3+j*.3,.5,0],[x-.3+j*.3,3.5,-1],.06,j%2?C.violet:C.cyan,9);
    }
    for(let k=0;k<6;k++) {
      const x=-7+k*1.4;
      beam([x,3.2,-1],[x,3.2,4.3],.08,C.violet,9);
      beam([x,3.2,4.3],[x,-2,4.3],.08,C.cyan,9);
      box(x,3.2,1.3,.7,.15,1.5,0x0f2d38,8);
      box(x,3.1,1.3,.55,.06,1.2,C.violet,9);
    }
    vine(-6,3,-.5,11,1);
    motion('wind',[-4,0,6.5],1.5);
  } else if(i===1) {
    // Arcaded masonry and a clock tower, readable against the metal of the foundry.
    for(let k=0;k<7;k++) {
      const x=-6.8+k*.8;
      box(x,1.8,1.3,.18,.2,2.6,C.cream,1);
      box(x,1.8,2.6,.8,.5,.3,C.cream,1);
      box(x,1.8,2.9,.9,1,.16,C.brick,2,[0,.2,0]);
      box(x,1.8,-.2,.85,2,.22,C.stone,1);
      if(k%2===0)vine(x,2.2,2.6,8,k);
    }
    box(-5,-.7,2,1.6,1.4,4,C.cream,1);
    box(-5,-.7,4.1,1.9,1.7,.3,C.copper,2);
    cylinder(-5,-1.43,3.1,.5,.08,C.ink,8,[Math.PI/2,0,0]);
    motion('clock',[-5,-1.5,3.1],.7);
    shape([-5,-.7,4.7],[2,1.8,1.1],C.brick,2,2);
    tree(-6,0,0,'villa-patio');
  } else if(i===4) {
    // Uneven vertical barrio: stairs, cantilevered balconies, water tanks and laundry.
    for(let k=0;k<9;k++) {
      const x=-6+(k%3)*1.2,y=Math.floor(k/3)*1.4-1.5,z=Math.floor(k/3)*.65;
      const color=[0xe59148,0x56afbc,0xcf719e,0xe5ce83][k%4];
      box(x,y,z+1.1,1,1.2,2.2,color,2);
      box(x,y,z+2.25,1.2,1.4,.15,C.ink,8);
      box(x,y-.7,z+1.2,1.4,.4,.12,C.gold,5);
      box(x,y-.61,z+.5,.4,.05,.7,C.ink,8);
      cylinder(x,y,z+2.6,.32,.6,C.cyan,8);
      for(let j=0;j<5;j++)box(x+.65,y-.9+j*.3,z+j*.15,.35,.3,.15,C.stone,1);
      vine(x,y+.6,z+2.3,7,k);
    }
    for(let k=0;k<5;k++) {
      beam([-6,-2,3+k*.25],[-1,-2,3+k*.25],.025,C.ink);
      for(let j=0;j<4;j++)box(-5+j,-2,2.9+k*.25,.35,.035,.3,[C.pink,C.cyan,C.cream][j%3],4);
    }
    motion('fan',[-5,2.6,3],.7);
  } else {
    const media=i===6;
    for(let k=0;k<4;k++) {
      const x=-6.5+k*1.5;
      box(x,0,1.2,1.2,1.1,2.4,media?0x485b3b:0x3a304e,8);
      if(media) {
        box(x,-.6,1.6,1.05,.08,1.2,k%2?C.cyan:C.pink,9);
        beam([x,0,2.4],[x,0,4],.05,C.gold);
        for(let j=-1;j<=1;j++)beam([x-.6,0,3.5+j*.2],[x+.6,0,3.5+j*.2],.035,C.copper);
      } else for(const z of [.65,1.65]) {
        cylinder(x,-.6,z,.44,.14,0x111f28,8,[Math.PI/2,0,0]);
        cylinder(x,-.7,z,.2,.08,C.violet,5,[Math.PI/2,0,0]);
      }
      box(x,0,2.5,1.4,1.3,.14,C.copper,5);
      vine(x,.6,2.5,7,k);
      motion(media?'reel':'speaker',[x,-.8,1.4],.6);
    }
    motion('wheel',[-4,2.4,1.2],1.2);
    for(let k=0;k<5;k++) {
      const z=.5+k*.35;
      beam([-6,2,z],[-1,2,z],.09,media?C.lime:C.violet,5);
      box(-6,2,z,.3,.3,.2,C.gold,5);
    }
  }
  // The reverse face is occupied too: root curtains, clamped service bundles and joists.
  for(let k=0;k<5;k++) {
    const y=-2+k*1.1;
    beam([-7,y,-.5],[-1,y,-1.1],.12,soil?0x735236:C.copper,soil?2:5);
    if(soil||k%2===0)vine(-5,y,-.8,9+(k%3),k+i);
    for(let j=0;j<4;j++)box(-6+j*1.3,y,-.7,.18,.4,.25,soil?C.green:C.stone,soil?4:8);
  }
}
