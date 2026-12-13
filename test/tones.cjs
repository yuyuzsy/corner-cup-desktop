const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
module.exports=async function tones(out,s,run,before){
 const prefix=before?'原版':'';
 const result=await run(`(async()=>{
  const {updateScene}=await import('./scene.mjs'),{buildActors}=await import('./actor-art.mjs'),images={};
  const {setPixels}=await import('./pixel-light.mjs'),{FRAMES}=await import('./pixel-art.mjs');
  const node=document.getElementById('scene'),c=node.querySelector('canvas'),s=${JSON.stringify(s)};
  const create=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;const g=a.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return g};
  for(const [key,file]of Object.entries({people:'people-pixel',walk:'customers-profile-v0111',seated:'customers-seated-v010',transitions:'customers-transitions-v0112',linTransitions:'lin-transitions-v0113'})){
    const el=images[key]=new Image();el.src='./assets/'+file+'.png';await el.decode();
  }
  const bank=buildActors(images).guests.chen,frames=[bank.stand,...bank.walk,bank.quarter,bank.front,bank.bend,bank.lower];
  const staff=create(35,58);staff.drawImage(images.people,...FRAMES[0],0,0,35,58);setPixels(staff,false,true);const {colorYang}=await import('./character-colors.mjs');colorYang(staff);frames.push(staff.canvas);
  const g=create(1050,600),maps=[];
  g.fillStyle='#efe6c9';g.fillRect(0,0,1050,600);
  frames.forEach((f,i)=>{
   g.drawImage(f,Math.floor((i%5*42+21)-f.width/2)*5,(Math.floor(i/5)*60+58-f.height)*5,f.width*5,f.height*5);
   const p=f.getContext('2d').getImageData(0,0,f.width,f.height).data,rows=[];
   for(let y=0;y<f.height;y++){let row=[];for(let x=0;x<f.width;x++){const j=4*(y*f.width+x);row.push(p[j+3]?(p[j]*65536+p[j+1]*256+p[j+2]).toString(16).padStart(6,'0'):'-')}rows.push(row)}
   maps.push(rows);
  });
  const scene=create(756,340);
  for(const [i,phase] of ['brew','seat'].entries()){
   s.visitors=[{guest:'chen',employee:'xiaoman',phase,phaseStart:106,duration:12,recipe:'latte',snack:null}];updateScene(s,'full');
   const b=JSON.parse(node.dataset.view),sx=Math.round(-b.x),sy=Math.round(-b.y);
   if(!i)scene.drawImage(c,sx+176,sy+59,49,68,0,0,245,340);
   scene.drawImage(c,sx+(i?104:232),sy+(i?116:105),51,68,246+255*i,0,255,340);
  }
  return {maps,frames:g.canvas.toDataURL().split(',')[1],scene:scene.canvas.toDataURL().split(',')[1]};
 })()`);
 if(!before){
  const blues=['141d35','203255','24385d'];
  const ranges=[[12,23],[9,24],[12,24],[10,24],[12,23],[9,22],[11,24],[11,24],[10,26]];
  ranges.forEach(([left,right],i)=>{
   for(const y of [44,45])for(const color of result.maps[i][y].slice(left,right+1))
    assert.ok(blues.includes(color),'Trouser row '+y+' in pose '+i+' has '+color);
   assert.equal(result.maps[i][14][24],'ffc99c','Skin tone on pose '+i);
  });
  assert.equal(result.maps[9][21][20],'ffc99c','Skin tone on staff');
 }
 for(const [name,data] of Object.entries({人物动作:result.frames,人物近景:result.scene}))fs.writeFileSync(path.join(out,prefix+name+'.png'),Buffer.from(data,'base64'));
 fs.writeFileSync(path.join(out,prefix+'色板.json'),JSON.stringify(result.maps));
};
