/* Light for every hour and every kind of weather. Plain numbers only: venue.js hangs them on the lamps, yard.js lets things fall.
   Shirts and the ball must stay readable, so nothing here goes darker than the floodlit night and fog never starts on the near half. */
const SKY_HOURS={
  // sky: top, middle, horizon. fog: colour, near, far. hemi: sky, ground, strength. sun: colour, strength, direction (long shadows when low).
  dawn:{sky:['#3b4c78','#a98fa8','#f0bf9e'],fog:['#b7a9b4',52,150],hemi:['#ccd3f0','#66735f',1.75],sun:['#ffc9a0',3.3,[26,14,7]],lamps:true,flats:'night'},
  morning:{sky:['#7fb8e2','#cfe5f0','#f6efdb'],fog:['#dbe6e4',58,185],hemi:['#dcecff','#70895a',1.5],sun:['#fff0cf',2.8,[23,19,10]]},
  day:{sky:['#7fb0d8','#cfe2ec','#e9ecdf'],fog:['#d5e2e4',60,190],hemi:['#dcecff','#6f8a55',1.55],sun:['#fff0d2',3,[-19.6,27.6,10.4]],roof:true},
  golden:{sky:['#5d83b4','#f0b684','#ffd59c'],fog:['#eec7a0',56,170],hemi:['#ffe2cc','#7d8456',1.5],sun:['#ffb877',4.6,[-26,15,8]]},
  dusk:{sky:['#17204a','#54426f','#dc8260'],fog:['#463f5c',50,150],hemi:['#cda4d6','#5a4f68',1.2],sun:['#ffe6cc',2.2,[-11,29,15]],lamps:true,flats:'night'},
  night:{sky:['#0a101c','#17233a','#2c3a4e'],fog:['#151d2a',48,150],hemi:['#b9c8ea','#44553f',.82],sun:['#f6f8ff',2.6,[-11,29,15]],lamps:true,flats:'night'}
}
/* veil: what the sky is washed with and how much. sun/hemi: multipliers. floor: how the turf takes it. fall: what comes down, how much, how slanted. fog: thick air, from and to in times the distance to the play. */
const SKY_LOOKS={
  clear:{},
  heat:{veil:['#fff3d8',.3],sun:1.1,warm:'#ffe2a8',floor:[1.06,1.03,.88],far:.8},
  cloud:{veil:['#a9b3b8',.72],sun:.42,hemi:1.22,flat:true},
  fog:{veil:['#cfd5d6',.8],sun:.4,hemi:1.12,flat:true,fog:[.5,2.05]},
  dust:{veil:['#cbb78c',.74],sun:.62,hemi:1.04,warm:'#ffd79a',flat:true,fog:[.66,3]},
  wind:{veil:['#e6eef2',.12],fall:['leaf',170,9]},
  petal:{fall:['petal',460,1.5]},
  leaf:{fall:['leaf',300,2.2]},
  drizzle:{veil:['#aab4b7',.66],sun:.45,hemi:1.2,flat:true,floor:[.9,.92,.92],fall:['rain',230,.2]},
  rain:{veil:['#a3aeb2',.8],sun:.38,hemi:1.26,flat:true,floor:[.8,.84,.84],fall:['rain',520,.6]},
  storm:{veil:['#59646e',.86],sun:.32,hemi:.98,flat:true,floor:[.7,.75,.77],fall:['rain',900,2.4],flash:true},
  snow:{veil:['#c3ccd1',.74],sun:.45,hemi:1.24,flat:true,cover:.3,fall:['snow',300,.5]},
  blizzard:{veil:['#d3d9dc',.82],sun:.4,hemi:1.2,flat:true,cover:.5,fog:[.7,2.7],fall:['snow',640,1.6]}
}
const hexOf=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blend=(a,b,t)=>{const x=hexOf(a),y=hexOf(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function lightOf(part='day',look='clear'){
  const h=SKY_HOURS[part]||SKY_HOURS.day,l=SKY_LOOKS[look]||SKY_LOOKS.clear,lit=!!h.lamps&&part!=='dawn'
  // The veil itself has the colour of the hour: grey at noon, slate blue under the lamps.
  const deep={dawn:['#6f7690',.45],golden:['#c79a78',.35],dusk:['#2a2f4a',.78],night:['#141c2a',.86]}[part],wash=c=>deep?blend(c,deep[0],deep[1]*(look==='fog'?.6:1)):c
  const veil=l.veil?[wash(l.veil[0]),l.veil[1]]:null,over=c=>veil?blend(c,...veil):c
  const [fc,near,far]=h.fog,thick=l.fog
  return {
    // Thick air is measured from whoever is being filmed, so it hangs behind him on every camera.
    sky:h.sky.map(over),fog:[over(fc),near,far*(l.far||1)],thick:thick||null,
    // Lamps burn on whatever the clouds do; only daylight is taken away.
    hemi:[l.flat&&!lit?blend(h.hemi[0],'#e8edf0',.6):h.hemi[0],h.hemi[1],+Math.max(.8,h.hemi[2]*(lit?Math.min(1.12,l.hemi||1):l.hemi||1)*(l.flat&&!lit?1.06:1)).toFixed(3)],
    sun:[l.warm?blend(h.sun[0],l.warm,.6):l.flat&&!lit?blend(h.sun[0],'#eef2f4',.6):h.sun[0],+(h.sun[1]*(lit?1-(1-Math.min(1,l.sun||1))*.28:l.sun||1)).toFixed(3),l.flat&&!lit?[-6,30,8]:h.sun[2]],
    lamps:!!h.lamps||l.flash===true||look==='fog'||look==='blizzard',night:h.flats==='night',roof:!!h.roof&&!l.flat,soft:!!l.flat,
    floor:l.floor||[1,1,1],cover:l.cover||0,fall:l.fall||null,flash:!!l.flash
  }
}
