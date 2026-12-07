/* ==========================================================================
 * world/landmarks.js
 * buildLandmarks(): the world-tour landmarks (monuments, bridges, towers, ...).
 * Moved as-is from the original index.html (lines 1047-1224). No code was changed.
 * ========================================================================== */

// ============================================================================
// HIGH-DETAIL WORLD FAMOUS LANDMARKS (EIFFEL LATTICE, GOLDEN GATE CABLES, ETC.)
// ============================================================================
function buildLandmarks(keys){
  while(landmarkGroup.children.length)landmarkGroup.remove(landmarkGroup.children[0]);
  activeLandmarks=[];
  if(!keys || !keys.length)return;
  const std=(c,r=0.5,m=0.3)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});

  keys.forEach(key=>{
    if(key==='eiffel'){
      const x=1800, z=-1600, y=H(x,z);
      const grp=new THREE.Group();
      const iron=std(0x6b5842,0.48,0.72);
      const plaza=new THREE.Mesh(new THREE.BoxGeometry(160,3,160),std(0x334155,0.85,0.1));
      plaza.position.y=1.5;grp.add(plaza);
      for(const sx of [-1,1])for(const sz of [-1,1]){
        const leg=new THREE.Mesh(new THREE.BoxGeometry(20,126,20),iron);
        leg.position.set(sx*42,58,sz*42);
        leg.rotation.set(sz*-0.24,0,sx*0.24);
        grp.add(leg);
        // Cross lattice trusses
        const brace=new THREE.Mesh(new THREE.BoxGeometry(8,95,8),iron);
        brace.position.set(sx*28,85,sz*28);
        brace.rotation.set(sz*-0.15,0,sx*0.15);
        grp.add(brace);
      }
      // Arch rings
      const arch=new THREE.Mesh(new THREE.TorusGeometry(32,4,10,24,Math.PI),iron);
      arch.position.set(0,32,44);grp.add(arch);
      const d1=new THREE.Mesh(new THREE.BoxGeometry(84,12,84),iron);d1.position.y=114;
      const mid=new THREE.Mesh(new THREE.CylinderGeometry(16,34,136,4),iron);mid.position.y=184;mid.rotation.y=Math.PI/4;
      const d2=new THREE.Mesh(new THREE.BoxGeometry(44,10,44),iron);d2.position.y=254;
      const spire=new THREE.Mesh(new THREE.CylinderGeometry(3,15,156,8),iron);spire.position.y=334;
      const beacon=new THREE.Mesh(new THREE.SphereGeometry(6,12,12),new THREE.MeshBasicMaterial({color:0xffd166}));beacon.position.y=414;
      grp.add(d1,mid,d2,spire,beacon);
      grp.position.set(x,y,z);
      landmarkGroup.add(grp);
      activeLandmarks.push({name:'Eiffel Tower', pos:new V(x,y+220,z), col:'#fbbf24'});
    }
    else if(key==='giza'){
      const x=-2400, z=1800, y=H(x,z);
      const grp=new THREE.Group();
      const sand=std(0xd6a868,0.88,0.05);
      const cap=std(0xf8fafc,0.35,0.2);
      const p1=new THREE.Mesh(new THREE.ConeGeometry(195,185,4),sand);p1.position.set(0,90,0);p1.rotation.y=Math.PI/4;
      const p2=new THREE.Mesh(new THREE.ConeGeometry(165,165,4),sand);p2.position.set(-280,80,-260);p2.rotation.y=Math.PI/4;
      const c2=new THREE.Mesh(new THREE.ConeGeometry(34,34,4),cap);c2.position.set(-280,146,-260);c2.rotation.y=Math.PI/4;
      const p3=new THREE.Mesh(new THREE.ConeGeometry(105,105,4),sand);p3.position.set(-510,50,-470);p3.rotation.y=Math.PI/4;
      const sphinx=new THREE.Mesh(new THREE.BoxGeometry(36,32,95),sand);sphinx.position.set(220,16,140);
      const sHead=new THREE.Mesh(new THREE.SphereGeometry(20,14,12),sand);sHead.position.set(220,38,185);
      grp.add(p1,p2,c2,p3,sphinx,sHead);
      grp.position.set(x,y,z);
      landmarkGroup.add(grp);
      activeLandmarks.push({name:'Pyramids of Giza', pos:new V(x,y+150,z), col:'#fcd34d'});
    }
    else if(key==='goldengate'){
      const x=4800, z=-4600, y=MAPS[curMap].waterY;
      const grp=new THREE.Group();
      const red=std(0xc8372d,0.38,0.58);
      const road=std(0x1e293b,0.75,0.2);
      const deck=new THREE.Mesh(new THREE.BoxGeometry(38,10,1650),road);deck.position.y=72;
      const stripe=new THREE.Mesh(new THREE.BoxGeometry(2,10.4,1650),new THREE.MeshBasicMaterial({color:0xfacc15}));stripe.position.y=72;
      grp.add(deck,stripe);
      for(const tz of [-380,380]){
        const pier=new THREE.Mesh(new THREE.BoxGeometry(46,24,42),std(0x64748b,0.8,0.1));pier.position.set(0,12,tz);
        grp.add(pier);
        for(const tx of [-17,17]){
          const leg=new THREE.Mesh(new THREE.BoxGeometry(10,270,14),red);
          leg.position.set(tx,135,tz);
          grp.add(leg);
        }
        for(const ty of [110,165,220,262]){
          const strut=new THREE.Mesh(new THREE.BoxGeometry(40,9,12),red);
          strut.position.set(0,ty,tz);
          grp.add(strut);
        }
      }
      // Parabolic suspension cables + vertical suspender ropes!
      for(const tx of [-17,17]){
        const pts=[];
        for(let s=-760;s<=760;s+=40){
          const cy = Math.abs(s)<=380 ? 85 + Math.pow(s/380,2)*180 : 85 + Math.pow((760-Math.abs(s))/380,2)*180;
          pts.push(new THREE.Vector3(tx,cy,s));
          if(s%80===0){
            const hRope=cy-72;
            const rope=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,hRope,6),red);
            rope.position.set(tx,72+hRope*0.5,s);
            grp.add(rope);
          }
        }
        const curve=new THREE.CatmullRomCurve3(pts);
        const cable=new THREE.Mesh(new THREE.TubeGeometry(curve,48,2.2,8,false),red);
        grp.add(cable);
      }
      grp.position.set(x,y,z);
      landmarkGroup.add(grp);
      activeLandmarks.push({name:'Golden Gate Bridge', pos:new V(x,y+180,z), col:'#f87171'});
    }
    else if(key==='liberty'){
      const x=-3200, z=4400, y=H(x,z);
      const grp=new THREE.Group();
      const stone=std(0x9ca3af,0.8,0.1);
      const copper=std(0x4fd1c5,0.42,0.42);
      const base=new THREE.Mesh(new THREE.BoxGeometry(95,32,95),stone);base.position.y=16;
      const ped=new THREE.Mesh(new THREE.BoxGeometry(58,85,58),stone);ped.position.y=74;
      const robe=new THREE.Mesh(new THREE.ConeGeometry(24,115,16),copper);robe.position.y=172;
      const head=new THREE.Mesh(new THREE.SphereGeometry(12,16,14),copper);head.position.y=236;
      const arm=new THREE.Mesh(new THREE.CylinderGeometry(4,5,58,10),copper);arm.position.set(16,252,10);arm.rotation.z=-0.25;
      const torch=new THREE.Mesh(new THREE.SphereGeometry(7,12,12),new THREE.MeshBasicMaterial({color:0xffb703}));torch.position.set(24,282,10);
      grp.add(base,ped,robe,head,arm,torch);
      grp.position.set(x,y,z);
      landmarkGroup.add(grp);
      activeLandmarks.push({name:'Statue of Liberty', pos:new V(x,y+210,z), col:'#2dd4bf'});
    }
    else if(key==='rio'){
      const x=2800, z=2200, y=H(x,z);
      const grp=new THREE.Group();
      const soapstone=std(0xe2e8f0,0.6,0.15);
      const ped=new THREE.Mesh(new THREE.CylinderGeometry(18,22,28,16),std(0x64748b));ped.position.y=14;
      const body=new THREE.Mesh(new THREE.CylinderGeometry(11,15,92,16),soapstone);body.position.y=74;
      const arms=new THREE.Mesh(new THREE.BoxGeometry(96,11,11),soapstone);arms.position.y=106;
      const head=new THREE.Mesh(new THREE.SphereGeometry(10,14,12),soapstone);head.position.y=128;
      grp.add(ped,body,arms,head);
      grp.position.set(x,y,z);
      landmarkGroup.add(grp);
      activeLandmarks.push({name:'Christ the Redeemer', pos:new V(x,y+110,z), col:'#f8fafc'});
    }
    else if(key==='burj'){
      const x=4200, z=3800, y=H(x,z);
      const grp=new THREE.Group();
      const glass=std(0x7dd3fc,0.10,0.92);
      const tiers=[[54,140,70],[42,140,210],[32,140,350],[22,130,485],[13,120,610],[5,110,725]];
      tiers.forEach(([r,h,py],idx)=>{
        const m=new THREE.Mesh(new THREE.CylinderGeometry(r*0.86,r,h,12),glass);
        m.position.y=py;
        m.rotation.y=idx*0.4;
        grp.add(m);
      });
      const tip=new THREE.Mesh(new THREE.SphereGeometry(4,10,10),new THREE.MeshBasicMaterial({color:0xff3b3b}));
      tip.position.y=784;
      grp.add(tip);
      grp.position.set(x,y,z);
      landmarkGroup.add(grp);
      activeLandmarks.push({name:'Burj Khalifa', pos:new V(x,y+520,z), col:'#38bdf8'});
    }
    else if(key==='colosseum'){
      const x=-1400, z=-2200, y=H(x,z);
      const grp=new THREE.Group();
      const travertine=std(0xd6c3a5,0.82,0.1);
      const outer=new THREE.Mesh(new THREE.CylinderGeometry(135,135,58,36,1,true),travertine);
      outer.material.side=THREE.DoubleSide;
      outer.scale.set(1.2,1,0.95);outer.position.y=29;
      const inner=new THREE.Mesh(new THREE.CylinderGeometry(92,92,52,36,1,true),travertine);
      inner.material.side=THREE.DoubleSide;
      inner.scale.set(1.2,1,0.95);inner.position.y=26;
      const floor=new THREE.Mesh(new THREE.CircleGeometry(92,32),std(0xc2a878,0.9,0.05));
      floor.rotation.x=-Math.PI/2;floor.scale.set(1.2,0.95,1);floor.position.y=2;
      grp.add(outer,inner,floor);
      grp.position.set(x,y,z);
      landmarkGroup.add(grp);
      activeLandmarks.push({name:'Roman Colosseum', pos:new V(x,y+65,z), col:'#fde68a'});
    }
    else if(key==='fuji'){
      const x=-4400, z=-4200, y=H(x,z);
      const grp=new THREE.Group();
      const red=std(0xdc2626,0.4,0.2);
      const roof=std(0x1e293b,0.6,0.3);
      for(let f=0;f<5;f++){
        const core=new THREE.Mesh(new THREE.BoxGeometry(22-f*2,16,22-f*2),red);
        core.position.y=10+f*22;
        const rf=new THREE.Mesh(new THREE.ConeGeometry(24-f*2.2,10,4),roof);
        rf.position.y=20+f*22;rf.rotation.y=Math.PI/4;
        grp.add(core,rf);
      }
      grp.position.set(x+1150, H(x+1150,z+1150), z+1150);
      landmarkGroup.add(grp);
      activeLandmarks.push({name:'Mount Fuji', pos:new V(x,y+80,z), col:'#e0f2fe'});
    }
  });
}
