const fs=require('node:fs'),path=require('node:path');
module.exports=async function detail(out,s,run,before){
 const prefix=before?'原版':'';
 const result=await run(`(async()=>{
  const {updateScene}=await import('./scene.mjs'),{motionPlan}=await import('../actor-motion.mjs');
  const node=document.getElementById('scene'),c=node.querySelector('canvas'),s=${JSON.stringify(s)};
  const person=(guest,phase='seat',age=3)=>({guest,employee:'ajie',phase,phaseStart:109-age,duration:12,recipe:'latte',snack:null});
  const create=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;const g=a.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return g};
  const shots={};
  const draw=(v,key='lin',w=62,h=75)=>{
   s.visitors=v?[v]:[];updateScene(s,'full');const box=JSON.parse(node.dataset.view),g=create(w,h);
   g.drawImage(c,Math.round(-box.x)+(key==='lin'?54:104),Math.round(-box.y)+104,w,h,0,0,w,h);return g.canvas;
  };
  function sheet(name,guests,key='lin',scale=5,cols=3){
   const w=62,h=75,g=create(cols*(w*scale+2)-2,Math.ceil(guests.length/cols)*(h*scale+2)-2);
   guests.forEach((v,i)=>g.drawImage(draw(v,key),(i%cols)*(w*scale+2),Math.floor(i/cols)*(h*scale+2),w*scale,h*scale));
   shots[name]=g.canvas.toDataURL().split(',')[1];
  }
  sheet('细节',[null,...[.02,.36,.56,.81,1.2,2.9,3.8,5.4].map(t=>person('lin','seat',t))]);
  const plan=motionPlan(person('lin','walkSeat')).total;
  sheet('转身',[...[-.5,-.28,-.15,-.07].map(t=>person('lin','walkSeat',plan+t)),...[0,.38,.87,1.35].map(t=>person('lin','leave',t))],'lin',4,4);
  sheet('右桌',[null,person('chen','seat',1.25),person('chen','seat',3)],'chen');
  for(const id of ['style_mint','style_berry','style_night']){
   s.shop.equipped.style=id;s.shop.parts={};sheet(id+'细节',[person('lin','seat',1.3),person('lin','seat',4),{...person('lin','seat',2.45),snack:'cake'}],'lin',4);
  }
  // Compare the front lip at native pixel resolution against the empty table.
  for(const style of ['style_mint','style_berry','style_night']){
   s.shop.equipped.style=style;
   const lip=v=>draw(v).getContext('2d').getImageData(76-54,156-104,20,3).data;
   const empty=lip(null);
   for(let j=0;j<90;j++){
    const v=j<75?person('lin','seat',j/12):person('lin','leave',(j-75)/12);
    if(lip(v).some((c,i)=>c!==empty[i]))throw Error('桌沿被遮挡 '+style+' '+j);
   }
  }
  return shots;
 })()`);
 for(const [name,data] of Object.entries(result))fs.writeFileSync(path.join(out,prefix+name+'.png'),Buffer.from(data,'base64'));
};
