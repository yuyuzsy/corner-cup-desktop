const fs=require('node:fs'),path=require('node:path');
exports.run=async function({app,win,E,getState,send,root}){
 const s=getState(),out=path.resolve(root,'../../outputs/v0.18.1-checks');fs.mkdirSync(out,{recursive:true});Object.assign(s,E.newStore());s.cash=10000;s.paused=true;for(const id of ['display','sandwich','takeaway','prep'])E.purchase(s,id);for(const id of ['curtain_green','cushion_moss','poster_sunset'])E.purchase(s,id,'decor');E.selectService(s,'stay');E.selectSnack(s,'cookie');E.createRecipe(s,30,'清晨冰咖');s.seconds=120;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 s.visitors=['lin','chen','yu'].map((guest,i)=>({key:'fixture-'+guest,guest,employee:i%2?'xiaoman':'ajie',phase:'seat',phaseStart:s.seconds,recipe:s.activeRecipe,snack:'cookie',positive:true,actualMilk:1,takeaway:false}));
 s.collection.jar=145;for(const [i,guest] of ['lin','chen','yu'].entries()){const kind=['flowers','bookmark','postcard'][i];s.collection.pending[guest]={guest,kinds:[kind],count:i+1,money:12*(i+1),firstAt:s.seconds,latest:{kind,guest,takeaway:false,recipe:s.activeRecipe,recipeName:'清晨冰咖'}};}
 s.collection.practice={ajie:{employee:'ajie',name:'黄油曲奇',snack:'cookie'},xiaoman:{employee:'xiaoman',name:'清晨冰咖',milk:1}};s.settings.guidance9={welcome:true,reward:true,brew:true,shop:true,skipped:true};s.settings.camera='full';send();await wait(700);await win.webContents.executeJavaScript("document.fonts.ready");
 const capture=async(name,w,h)=>{win.setBounds({...win.getBounds(),width:w,height:h});send();await wait(150);fs.writeFileSync(path.join(out,name+'.png'),(await win.webContents.capturePage(undefined,{stayHidden:true})).toPNG());};
 await capture('预览-坐姿与装修-980',980,640);await capture('预览-坐姿与装修-410',410,274);await capture('预览-坐姿与装修-320',320,230);
 const motion=await import('../motion.mjs');for(const guest of ['lin','chen','yu']){const v=s.visitors.find(v=>v.guest===guest);v.phase='walkSeat';const total=motion.duration(motion.route(v));for(const n of [1,Math.max(1,total-2)]){v.phaseStart=s.seconds-n;await capture('预览-过道-'+guest+'-'+n,700,440);}v.phase='seat';v.phaseStart=s.seconds;}
 if(win.qaErrors.length)throw Error(win.qaErrors.join(String.fromCharCode(10)));const frames=await win.webContents.executeJavaScript("document.getElementById('scene').dataset.seatedFrames");fs.writeFileSync(path.join(out,'坐姿图集边界.json'),frames);app.quit();
};
