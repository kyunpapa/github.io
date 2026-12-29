const fs=require('node:fs'),assert=require('node:assert/strict')
const plan=Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return closeAngle')()
const regular=plan(7,1.2,5.8,.4,3,false,false,0)
const heavy=plan(7,1.2,5.8,.72,3,false,false,0)
const square=plan(7,1.2,5.8,.72,3,false,true,0)
assert(heavy.rush&&heavy.target>regular.target&&heavy.cap>regular.cap)
assert(square.target<regular.target)
for(const prepared of [true,false]){
 const stop=plan(5,2.7,prepared?2.3:1.5,.74,4,prepared,false,0)
 assert(stop.set&&!stop.rush&&stop.target===2.7)
}
for(let m=1.6;m<11;m+=.1){
 const a=plan(m,1.1,m-1.1,.8,4,false,false,1)
 assert(a.target<=m-.85&&a.target>=.65&&a.target<=4.45)
}
