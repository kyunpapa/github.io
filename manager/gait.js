/* How the bodies move. Each foot is planted on a spot of ground and stays there while the body travels over it;
   hip, knee and ankle are then solved so the leg reaches that spot. Stride, cadence and flight follow the speed. */
function gait(T){
  const J=BODY.joints,HIP=J.hip[0],REST=J.hip[1],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),THIGH=far(J.hip,J.knee),SHIN=far(J.knee,J.ankle),ANKLE=J.ankle[1],REACH=(THIGH+SHIN)*.995
  const clamp=T.MathUtils.clamp,mix=(a,b,t)=>a+(b-a)*t,soft=v=>{v=clamp(v,0,1);return v*v*(3-2*v)}
  const q=new T.Quaternion(),e=new T.Euler(),d=new T.Vector3(),h=new T.Vector3()
  const fresh=()=>[{x:0,z:0,fx:0,fz:0,t:1},{x:0,z:0,fx:0,fz:0,t:1}]
  // Solve one leg for an ankle position given in the player's own space.
  function reach(body,limb,x,y,z,k){
    e.set(body.rotation.x,body.rotation.y,body.rotation.z);q.setFromEuler(e);h.set(limb.sign*HIP,0,0).applyQuaternion(q).add(body.position)
    d.set(x,y,z).sub(h).applyQuaternion(q.invert());let l=d.length();const m=clamp(l,.3,REACH);if(m!==l){d.multiplyScalar(m/l);l=m}
    const bend=Math.PI-Math.acos(clamp((THIGH*THIGH+SHIN*SHIN-l*l)/(2*THIGH*SHIN),-1,1)),p=-(THIGH+SHIN*Math.cos(bend)),s=-SHIN*Math.sin(bend)
    const out=Math.asin(clamp(d.x/-p,-.95,.95));let swing=Math.atan2(d.z,d.y)-Math.atan2(s,p*Math.cos(out));swing=Math.atan2(Math.sin(swing),Math.cos(swing))
    const {leg,knee}=limb;leg.rotation.x+=(swing-leg.rotation.x)*k;leg.rotation.z+=(out-leg.rotation.z)*k;leg.rotation.y=0;knee.rotation.x+=(bend-knee.rotation.x)*k
  }
  /* f: the figure. m: what the player is doing now. */
  return function(f,m){
    const {body,limbs,root}=f,{speed,ahead,aside,step,dt,run,crouch,wide,bank,lean,time}=m,sc=root.scale.x,sin=Math.sin(m.heading),cos=Math.cos(m.heading)
    const first=!f.feet,feet=f.feet??=fresh(),moving=soft((speed-.12)/.5)
    // Ground covered while one foot is down, forwards or sideways, and the share of the cycle it is down for.
    const long=(.5+.42*(1-Math.exp(-speed/2.2)))*(ahead<0?.72:1),side=.3+.05*Math.min(speed,4),S=1/Math.hypot(ahead/long,aside/side,1e-3),free=.72+.44*speed,D=clamp(mix(S/free,.5,aside*aside),.2,.64),L=S/D
    const jump=first||step>.9||f.lost;f.lost=false;if(!jump)f.cycle=((f.cycle||0)+step/(L*sc))%1
    const vx=speed*m.dx,vz=speed*m.dz,base=mix(wide,mix(.085,.045,run),moving*(1-aside*aside*.8))+aside*aside*moving*.07
    // Feet land ahead of the hips when braking, behind them when driving off, and outside the turn when cutting.
    const cx=clamp(bank*1.1,-.3,.3),cz=clamp(-lean*.9,-.2,.24)-.03*run
    const world=(x,z)=>[root.position.x+(x*cos+z*sin)*sc,root.position.z+(-x*sin+z*cos)*sc],own=(x,z)=>{const a=(x-root.position.x)/sc,b=(z-root.position.z)/sc;return [a*cos-b*sin,a*sin+b*cos]}
    // Striking the ball: the other foot is set down beside it and holds until the kick is through.
    if(m.hold>=0&&!jump){
      const foot=feet[m.hold],sg=limbs[m.hold].sign
      if(foot.air||foot.rush){foot.rush=Math.min(1,(foot.rush||0)+dt/.12);const [tx,tz]=world(sg*.1+cx,.1);if(foot.rush<1){foot.x+=(tx+vx*.03-foot.x)*foot.rush;foot.z+=(tz+vz*.03-foot.z)*foot.rush}else foot.rush=0;foot.air=false}
      const [ox,oz]=own(foot.x,foot.z);f.cycle=(D*clamp(.5-((ox-cx)*aside+(oz-cz)*ahead)/S,0,.96)-(m.hold?.5:0)+1)%1
    }else feet[0].rush=feet[1].rush=0
    const turn=[0,0],aim=[]
    limbs.forEach((limb,n)=>{
      const foot=feet[n],sg=limb.sign,u=((f.cycle||0)+(n?.5:0))%1,down=u<D,along=down?.5-u/D:0
      const home=[sg*base+cx,cz];turn[n]=Math.cos(2*Math.PI*(down?u/D*.5:.5+(u-D)/(1-D)*.5))
      let lift=0,pitch=0,x,z
      if(jump){[foot.x,foot.z]=world(home[0]+aside*S*along*moving,home[1]+ahead*S*along*moving);foot.air=false;foot.t=1}
      if(moving>.02){
        foot.t=1
        if(down){
          const ix=home[0]+aside*S*along,iz=home[1]+ahead*S*along
          foot.air=false
          let [ox,oz]=own(foot.x,foot.z)
          // Let go of a spot the leg could only hold by stretching.
          if(Math.hypot(ox-ix,oz-iz)>(m.hold===n?.4:.3)){[foot.x,foot.z]=world(ix,iz);ox=ix;oz=iz}
          x=ox;z=oz;const s=u/D
          pitch=mix(s<.25?-.3*(1-s/.25)*(1-.55*run):0,0,run>.9?1:0)+soft((s-.52)/.48)*mix(.55,.95,run)*Math.max(.25,Math.abs(ahead))
        }else{
          if(!foot.air){foot.air=true;foot.fx=foot.x;foot.fz=foot.z}
          const s=(u-D)/(1-D),left=(1-s)*(1-D)*L/Math.max(.4,speed),go=soft(s*.94+.06*s*s),[tx,tz]=world(home[0]+aside*S*.5,home[1]+ahead*S*.5)
          foot.x=mix(foot.fx,tx+vx*left,go);foot.z=mix(foot.fz,tz+vz*left,go);[x,z]=own(foot.x,foot.z)
          const high=mix(.07,.46,run*Math.max(.3,Math.abs(ahead)));lift=high*Math.sin(Math.PI*Math.pow(s,.72))
          pitch=mix(.55,1.15,run)*Math.pow(1-s,1.4)*Math.max(.3,Math.abs(ahead))-.24*soft((s-.55)/.45)
        }
      }else{
        // Standing: a foot only moves when the body has turned or drifted away from it.
        if(foot.air){foot.air=false;foot.t=0;foot.fx=foot.x;foot.fz=foot.z}
        let [ox,oz]=own(foot.x,foot.z);const other=feet[1-n]
        if(foot.t>=1&&other.t>=1&&Math.hypot(ox-home[0],oz-home[1])>.13){foot.t=0;foot.fx=foot.x;foot.fz=foot.z}
        if(foot.t<1){foot.t=Math.min(1,foot.t+dt/.26);const [tx,tz]=world(...home),k=soft(foot.t);foot.x=mix(foot.fx,tx,k);foot.z=mix(foot.fz,tz,k);[ox,oz]=own(foot.x,foot.z);lift=.07*Math.sin(Math.PI*foot.t);pitch=.3*Math.sin(Math.PI*foot.t)}
        x=ox;z=oz
      }
      foot.down=down||moving<=.02;aim[n]=[x,z,lift,pitch]
    })
    // The sole on the ball: that leg is lifted to it, the other one carries him.
    if(m.sole?.w>.02){const {n,x,y,z,w}=m.sole,a=aim[n];aim[n]=[mix(a[0],x,w),mix(a[1],z,w),mix(a[2],y,w),mix(a[3],-.14,w)];if(w>.4)feet[n].down=false}
    // Hips: up and over the planted foot when walking, down on landing and up in flight when running.
    const u0=((f.cycle||0)-D/2)*4*Math.PI,want=REST-.012-crouch+moving*(mix(.012,-.034,soft(run*1.4))*Math.cos(u0)-.02*run)
    let y=want
    for(let n=0;n<2;n++)if(feet[n].down){const [x,z,,p]=aim[n],flat=Math.hypot(x-limbs[n].sign*HIP,z),top=ANKLE+Math.max(0,Math.sin(p))*.13+Math.sqrt(Math.max(.05,(REACH*.992)**2-flat*flat));if(top<y)y-=(y-top)*.96}
    f.hipY=f.hipY===undefined||step>.9?y:f.hipY+(y-f.hipY)*(1-Math.exp(-34*Math.max(dt,.001)))
    body.position.set((1-moving)*.012*Math.sin(time*.9+f.phase),f.hipY,0)
    // Pelvis turns and dips with the legs; the chest answers the other way in arena.js.
    const twist=(turn[0]-turn[1])/2,load=Math.cos(2*Math.PI*((f.cycle||0)-D/2))
    body.rotation.x=lean+.05*run;body.rotation.y=-(.07+.12*run)*moving*twist*ahead;body.rotation.z=bank+.045*moving*load
    // Blend only the striking leg. The support leg keeps its world-space anchor.
    f.contactLeg=(limb,target)=>{
      const k=target.w
      reach(body,limb,target.x,target.y,target.z,k)
      const pitch=-body.rotation.x-limb.leg.rotation.x-limb.knee.rotation.x
      limb.foot.rotation.x=mix(limb.foot.rotation.x,clamp(pitch,-.68,.92),k)
      limb.foot.rotation.y=mix(limb.foot.rotation.y,limb.sign*target.open,k)
      limb.foot.rotation.z=mix(limb.foot.rotation.z,-body.rotation.z,k)
    }
    f.solve=k=>limbs.forEach((limb,n)=>{
      const [x,z,lift,pitch]=aim[n],up=Math.max(0,Math.sin(pitch))*.13
      reach(body,limb,x,ANKLE+lift+(feet[n].down?up:0),z+(feet[n].down?Math.max(0,1-Math.cos(pitch))*.1:0),k)
      const flat=pitch-(body.rotation.x+limb.leg.rotation.x+limb.knee.rotation.x);limb.foot.rotation.x+=(clamp(flat,-.6,1)-limb.foot.rotation.x)*k;limb.foot.rotation.y=limb.sign*.1;limb.foot.rotation.z=-(body.rotation.z+limb.leg.rotation.z)*.8*k
    })
    return {twist,load,turn,moving}
  }
}
