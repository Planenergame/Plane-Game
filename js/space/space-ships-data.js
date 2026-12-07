/* ==========================================================================
 * space/space-ships-data.js
 * SHIPS (X-Wing, TIE, Falcon ...), missile counts for them and the laser materials.
 * Moved as-is from the original index.html (lines 1519-1528, 1529-1529, 1530-1530, 1530-1530, 1531-1531). No code was changed.
 * ========================================================================== */

// ----- STAR WARS style ships -----
const SHIPS={
 xwing:{n:'X-Wing T-65',tag:'REBEL',role:'Multirole Starfighter',fac:'rebel',spd:330,pitch:1.9,roll:3.2,yaw:1.1,rate:.11,dmg:7,wh:70,th:60,eh:70,fh:115,span:3.7,sc:1.7,missiles:2,style:'xwing'},
 ywing:{n:'Y-Wing BTL-S3',tag:'REBEL',role:'Heavy Bomber',fac:'rebel',spd:270,pitch:1.35,roll:2.2,yaw:.8,rate:.13,dmg:8.5,wh:100,th:80,eh:100,fh:175,span:4,sc:2.1,missiles:3,style:'ywing',strike:1},
 falcon:{n:'Millennium Falcon',tag:'REBEL',role:'Modified Freighter',fac:'rebel',spd:360,pitch:1.5,roll:2.0,yaw:1,rate:.1,dmg:9,wh:140,th:100,eh:120,fh:220,span:4,sc:2.8,missiles:2,style:'falcon',strike:1},
 awing:{n:'A-Wing RZ-1',tag:'REBEL',role:'Interceptor',fac:'rebel',spd:460,pitch:2.3,roll:3.8,yaw:1.4,rate:.09,dmg:5.5,wh:45,th:40,eh:50,fh:70,span:2.4,sc:1.4,missiles:0,style:'awing'},
 tief:{n:'TIE/ln Fighter',tag:'EMPIRE',role:'Light Fighter',fac:'empire',spd:350,pitch:1.9,roll:3.0,yaw:1.1,rate:.1,dmg:6,wh:35,th:30,eh:45,fh:55,span:2.6,sc:1.6,missiles:0,style:'tie'},
 tiei:{n:'TIE Interceptor',tag:'EMPIRE',role:'Interceptor',fac:'empire',spd:470,pitch:2.4,roll:3.6,yaw:1.3,rate:.075,dmg:6,wh:35,th:30,eh:45,fh:62,span:2.4,sc:1.5,missiles:0,style:'tiei'},
 tied:{n:'TIE Defender',tag:'EMPIRE',role:'Heavy Fighter',fac:'empire',spd:400,pitch:1.8,roll:2.8,yaw:1,rate:.09,dmg:9,wh:90,th:70,eh:100,fh:165,span:3,sc:1.9,missiles:4,style:'tied',strike:1},
 tiea:{n:'TIE Advanced x1',tag:'EMPIRE',role:'Elite Fighter',fac:'empire',spd:340,pitch:1.7,roll:2.6,yaw:1,rate:.095,dmg:8,wh:70,th:55,eh:85,fh:130,span:3,sc:1.8,missiles:2,style:'tiea',strike:1}
};
for(const k in SHIPS)DEF[k]=Object.assign({space:true,min:6,accel:1.2,bombs:0,d:''},SHIPS[k],{spd0:SHIPS[k].spd});
const MSLN={xwing:6,ywing:8,falcon:6,awing:4,tief:4,tiei:4,tied:8,tiea:6};
for(const k in MSLN)DEF[k].missiles=MSLN[k];
const LASER_R=new THREE.MeshBasicMaterial({color:0xff2a2a,fog:false}),LASER_G=new THREE.MeshBasicMaterial({color:0x3dff4a,fog:false});
