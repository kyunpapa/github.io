/* The same sums on every device. Browsers do not agree on the last digit of a sine or an arc tangent, and in a match one digit is a different match a minute later.
   These use only + - * / and the square root, which are exact everywhere, so two phones that start alike stay alike. Used by the match between two managers (versus.js); every other match keeps the browser's own.
   The series are the classic ones from fdlibm (Sun Microsystems, freely usable). */
const SAME=(()=>{
  const {abs,ceil,floor,max,min,sign,sqrt,round,trunc,PI}=Math,H=1.5707963267948966,Q=.6366197723675814
  const ks=x=>{const z=x*x;return x+x*z*(-.16666666666666632+z*(.00833333333332249+z*(-.0001984126982985795+z*(.0000027557313707070068+z*(-2.5050760253406863e-8+z*1.58969099521155e-10)))))}
  const kc=x=>{const z=x*x;return 1-z*.5+z*z*(.0416666666666666+z*(-.001388888888887411+z*(.00002480158728947673+z*(-2.7557314351390663e-7+z*(2.087572321298175e-9+z*-1.1359647557788195e-11)))))}
  const turn=(x,q)=>{const n=floor(x*Q+.5),r=x-n*1.5707963267341256-n*6.077100506506192e-11;switch(((n+q)%4+4)%4){case 0:return ks(r);case 1:return kc(r);case 2:return -ks(r);default:return -kc(r)}}
  const sin=x=>turn(x,0),cos=x=>turn(x,1)
  const T=[.3333333333333293,-.19999999999876483,.14285714272503466,-.11111110405462356,.09090887133436507,-.0769187620504483,.06661073137387531,-.058335701337905735,.049768779946159324,-.036531572744216916,.016285820115365782]
  const atan=x=>{
    const a=abs(x);let y=a,b=0;if(a>=.4375){if(a<.6875){y=(2*a-1)/(2+a);b=.4636476090008061}else if(a<1.1875){y=(a-1)/(a+1);b=.7853981633974483}else if(a<2.4375){y=(a-1.5)/(1+1.5*a);b=.982793723247329}else{y=-1/a;b=H}}
    const z=y*y,w=z*z,s=z*(T[0]+w*(T[2]+w*(T[4]+w*(T[6]+w*(T[8]+w*T[10])))))+w*(T[1]+w*(T[3]+w*(T[5]+w*(T[7]+w*T[9])))),v=b+(y-y*s);return x<0?-v:v
  }
  const atan2=(y,x)=>x>0?atan(y/x):x<0?y<0||Object.is(y,-0)?atan(y/x)-PI:atan(y/x)+PI:y>0?H:y<0?-H:y
  const asin=x=>x>=1?H:x<=-1?-H:atan2(x,sqrt((1-x)*(1+x))),acos=x=>H-asin(x)
  const exp=x=>{if(x<-700)return 0;let n=floor(x*1.4426950408889634+.5);const h=x-n*.6931471803691238,l=n*1.9082149292705877e-10,r=h-l,t=r*r,c=r-t*(.16666666666666602+t*(-.0027777777777015593+t*(.00006613756321437934+t*(-.0000016533902205465252+t*4.1381367970572385e-8))));let y=1-(l-r*c/(2-c)-h);while(n>0){y*=2;n--}while(n<0){y*=.5;n++}return y}
  const log=x=>{if(!(x>0))return x===0?-Infinity:NaN;let n=0;while(x>1.4142135623730951){x*=.5;n++}while(x<.7071067811865476){x*=2;n--}const s=(x-1)/(x+1),z=s*s;let v=0;for(let i=23;i>0;i-=2)v=v*z+1/i;return 2*s*v+n*.6931471805599453}
  const pow=(x,y)=>y===2?x*x:y===3?x*x*x:y===1.5?x*sqrt(x):y===.5?sqrt(x):y===1?x:y===0?1:exp(y*log(x))
  const hypot=(...a)=>{let s=0;for(const v of a)s+=v*v;return sqrt(s)}
  return {abs,ceil,floor,max,min,sign,sqrt,round,trunc,PI,sin,cos,atan,atan2,asin,acos,exp,log,pow,hypot}
})()
// A row of numbers that looks like chance and is the same for whoever starts from the same word.
function sameDice(word){let h=2166136261;for(const c of String(word))h=Math.imul(h^c.charCodeAt(0),16777619);let a=h>>>0;return ()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
