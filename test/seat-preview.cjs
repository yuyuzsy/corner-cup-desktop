const fs=require('node:fs'),path=require('node:path');
module.exports=async function preview(out,s,run){
 const {GIFEncoder,quantize,applyPalette}=require(path.resolve(__dirname,'../../../outputs/qa-v0172-render/node_modules/gifenc'));
 const {duration,route}=await import('../motion.mjs');
 const stream=GIFEncoder();
 const guest=(guest,phase,employee,phaseStart)=>({guest,employee,phase,phaseStart,duration:12,recipe:'latte',snack:null});
 const walk=guest('lin','walkSeat','ajie',110),atSeat=110+duration(route(walk));
 const demo=structuredClone(s);
 demo.paused=false;
 await run(`(async()=>{const {updateScene}=await import('./scene.mjs');const node=document.querySelector('#scene'),c=node.querySelector('canvas'),fr=document.createElement('canvas');fr.width=640;fr.height=400;const g=fr.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
 window.seatFrame=(state)=>{
  updateScene(state,'full');
  const box=JSON.parse(node.dataset.view);
  g.drawImage(c,Math.round(-box.x),Math.round(-box.y),320,200,0,0,640,400);
  g.font='20px Pixel10';g.fillStyle='#f6e8be';g.textAlign='center';g.textBaseline='middle';
  node.querySelectorAll('.blackboard-name span').forEach((el,i)=>g.fillText(el.textContent,268,121+i*22));
  const a=g.getImageData(0,0,640,400).data;let data='';
  for(let i=0;i<a.length;i+=32768)data+=String.fromCharCode(...a.subarray(i,i+32768));
  return btoa(data)
 };
})()`);
 let palette;
 for(let f=0;f<=10*(atSeat+3-109);f++){
  const t=109+f/10;
  demo.seconds=Math.floor(t);demo.fraction=t-demo.seconds;
  demo.visitors=[t<110?guest('lin','collect','ajie',109):t<atSeat?walk:guest('lin','seat','ajie',atSeat),guest('chen','brew','xiaoman',108),guest('yu','seat','ajie',104)];
  const rgba=Buffer.from(await run('seatFrame('+JSON.stringify(demo)+')'),'base64');
  if(!palette)palette=quantize(rgba,256);
  const pixels=applyPalette(rgba,palette);
  stream.writeFrame(pixels,640,400,{palette,delay:100});
 }
 stream.finish();fs.writeFileSync(path.join(out,'吧台到左桌.gif'),stream.bytes());
};
