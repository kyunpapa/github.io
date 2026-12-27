/* The manager's look: pictures on navy were supplied by the club; those on grey are people who do not exist, made with an open generative face model
   (MobileStyleGAN, Apache 2.0) and set on one studio background. Types of manager, not real ones. */
const BOSSES=[['keep','점유율 철학자'],['data','데이터 신봉자'],['winner','우승 청부사'],['suit','정장 전술가'],['poker','헤어드라이어'],['metal','전방압박 광신도'],['young','최연소 사령탑'],['fire','터치라인 불꽃'],['steady','엘리트 지도자'],['bolt','빗장 수비 장인'],['brother','선수들의 큰형'],['rock','재택근무의 달인']]
const cleanLook=l=>{const n=(v,m)=>Number.isInteger(v)&&v>=0&&v<m?v:0;l=l||{};if(/^data:image\/jpeg;base64,[\w+/=]+$/.test(l.photo||''))return {photo:l.photo};return {who:n(l.who,BOSSES.length)}}
const bossFile=l=>l.photo||'bosses/'+BOSSES[l.who][0]+'.webp?v=4'
const bossArt=(look,size=520)=>{const l=cleanLook(look);return '<img class="boss'+(l.photo?' shot':'')+'" src="'+bossFile(l)+'" width="'+size+'" height="'+size+'" alt="'+(l.photo?'감독 사진':BOSSES[l.who][1])+'">'}
const faceOf=look=>'<span class="face shot" style="background-image:url('+bossFile(cleanLook(look))+')"></span>'
