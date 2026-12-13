const fs=require('node:fs'),path=require('node:path');
module.exports=async function closeup(out,s,run){
 const {GIFEncoder,quantize,applyPalette}=require(path.resolve(__dirname,'../../../outputs/qa-v0172-render/node_modules/gifenc'));
 const {motionPlan}=await import('../actor-motion.mjs');
 const stream=GIFEncoder(),start=110;
 const plan=motionPlan({guest:'lin',employee:'ajie',phase:'walkSeat',phaseStart:0}).total;
 const demo=structuredClone(s);
 demo.paused=false;
 await run(`(async()=>{const {updateScene}=await import('./scene.mjs');const node=document.querySelector('#scene'),c=node.querySelector('canvas'),fr=document.createElement('canvas');fr.width=476;fr.height=388;const g=fr.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
 window.closeup=(state)=>{
  updateScene(state,'full');
  const box=JSON.parse(node.dataset.view);
  g.drawImage(c,Math.round(-box.x)+41,Math.round(-box.y)+103,119,97,0,0,476,388);
  const a=g.getImageData(0,0,476,388).data;let data='';
  for(let i=0;i<a.length;i+=32768)data+=String.fromCharCode(...a.subarray(i,i+32768));
  return btoa(data)
 };
})()`);
 let palette;
 for(let f=-17;f<=112;f++){
  const t=start+f*.08;
  demo.seconds=Math.floor(t);demo.fraction=t-demo.seconds;
  demo.visitors=[
   {guest:'lin',employee:'ajie',recipe:'latte',snack:null,phase:f<0?'walkSeat':f<80?'seat':'leave',phaseStart:f<0?start-plan:f<80?start:start+6.4},
   {guest:'yu',employee:'xiaoman',phase:'seat',phaseStart:106,recipe:'latte',snack:null}
  ];
  const rgba=Buffer.from(await run('closeup('+JSON.stringify(demo)+')'),'base64');
  if(!palette)palette=quantize(rgba,256);
  stream.writeFrame(applyPalette(rgba,palette),476,388,{palette,delay:80});
 }
 stream.finish();fs.writeFileSync(path.join(out,'左桌近景.gif'),stream.bytes());
};
