// Isolated offscreen renderer integration test. No native desktop input or real save.
const {app,BrowserWindow,ipcMain}=require('electron');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.resolve(root,'../../outputs/pixel-v0.8-checks');
fs.mkdirSync(out,{recursive:true});app.setPath('userData',path.join(out,'test-profile'));
app.disableHardwareAcceleration();
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let win,E,s,mode='widget';const errors=[],checks=[];
const packet=()=>({state:s,desktop:{mode,pinned:true,visible:true,version:'0.8.0',hasTray:true}});
const send=()=>win.webContents.send('cafe:update',packet());
async function size(m,w,h){mode=m;win.setSize(w,h);send();await delay(350);}
async function capture(name){await delay(250);const img=await win.webContents.capturePage(undefined,{stayHidden:true});assert(!img.isEmpty());fs.writeFileSync(path.join(out,name+'.png'),img.toPNG());}
const run=code=>win.webContents.executeJavaScript(code);
async function click(selector){await run(`document.querySelector(${JSON.stringify(selector)}).click()`);await delay(250);}
app.whenReady().then(async()=>{
 E=await import('../engine.mjs');s=E.newStore();E.advance(s,160);E.createRecipe(s,30,'窗边轻奶');E.train(s,'ajie');E.advance(s,35);
 s.visitors=[{key:'art-lin',guest:'lin',phase:'seat',phaseStart:s.seconds-5,employee:'ajie',actualMilk:1},{key:'art-chen',guest:'chen',phase:'seat',phaseStart:s.seconds-5,employee:'xiaoman',actualMilk:0}];
 s.collection.decor.push('plant','drawing');
 win=new BrowserWindow({width:520,height:320,frame:false,show:false,webPreferences:{offscreen:true,preload:path.join(root,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
 win.webContents.on('console-message',d=>{if(d.level==='error')errors.push(d.message);});
 ipcMain.handle('cafe:snapshot',()=>packet());
 ipcMain.handle('cafe:window',async(_e,name,value)=>{if(name==='mode'){mode=value;const dims=mode==='expanded'?[820,590]:mode==='compact'?[320,230]:[520,320];win.setSize(...dims);}return packet();});
 ipcMain.handle('cafe:command',(_e,name,args={})=>{let result={};if(name==='collect')result=E.collect(s,args.target);if(name==='recipe')result=E.createRecipe(s,args.amount,args.name);if(name==='train')result=E.train(s,args.employee);if(name==='read')s.notes.forEach(n=>n.read=true);if(name==='activate')result=E.activateRecipe(s,args.recipe);return {...result,...packet()};});
 await win.loadFile(path.join(root,'ui/index.html'));await delay(800);send();await delay(300);
 assert.equal(await run("document.getElementById('scene').dataset.assetError||''"),'');
 assert.equal(await run("document.querySelector('canvas.scene').getContext('2d').imageSmoothingEnabled"),false);checks.push('本地像素素材加载，无模糊插值');
 await capture('01-标准小窗');
 await size('widget',640,400);await capture('02-完整小店');
 await size('compact',320,230);await capture('03-吧台小窗');
 for(const id of ['ajie','xiaoman','machine','jar','gift-lin']){assert(await run(`(()=>{const b=document.querySelector('[data-world-id="${id}"]');if(!b)return false;const r=b.getBoundingClientRect();return r.left+r.width/2>0&&r.left+r.width/2<innerWidth&&r.top+r.height/2>0&&r.top+r.height/2<innerHeight})()`),id+' 在小窗内');}
 checks.push('320×230 小窗的两位员工、咖啡机、心意罐、回礼均可触达');
 const before=s.cash,jar=s.collection.jar;await click('[data-collect="jar"]');assert.equal(s.cash,before+jar);assert.equal(s.collection.jar,0);assert(await run("!!document.querySelector('.pickup-card')"));checks.push('点击像素心意罐，收入与反馈正确');await capture('04-领取反馈');
 await click('[data-collect="gift-lin"]');assert(s.collection.decor.includes('sleeve'));checks.push('回礼点击解锁持久装饰');
 await click('[data-world-id="machine"]');assert(await run("!!document.getElementById('milk')"));await capture('05-调制面板');
 await run("const milk=document.getElementById('milk');milk.value=30;milk.dispatchEvent(new Event('input',{bubbles:true}));");await click('#taste');
 await run("document.getElementById('recipe-name').value='像素测试冰咖'");await click('#save-recipe');assert.equal(s.recipes.at(-1).name,'像素测试冰咖');assert(await run("!!document.querySelector('.pixel-portrait')"));checks.push('调制、试饮、命名、员工页联动保留');await capture('06-伙伴与像素头像');
 await size('expanded',680,520);await capture('07-较窄互动窗');
 for(const id of ['ajie','xiaoman','machine'])assert(await run(`(()=>{const r=document.querySelector('[data-world-id="${id}"]').getBoundingClientRect();const scene=document.getElementById('scene').getBoundingClientRect();return r.left+r.width/2>=scene.left&&r.left+r.width/2<=scene.right})()`));checks.push('680×520 展开模式未裁掉员工和咖啡机');
 E.advance(s,120);send();await delay(250);await click('#back');await delay(250);assert(s.employees.ajie.known.includes('house-1'));assert(s.collection.practice.ajie);await capture('08-员工练习杯');await click('[data-collect="practice-ajie"]');assert(!s.collection.practice.ajie);checks.push('学习完成生成像素练习杯，领取保留员工技能');
 assert.deepEqual(errors,[]);checks.push('渲染过程中无控制台错误');
 fs.writeFileSync(path.join(out,'结果.json'),JSON.stringify({ok:true,checks,errors},null,2));console.log(JSON.stringify({ok:true,checks}));app.quit();
}).catch(error=>{fs.writeFileSync(path.join(out,'结果.json'),JSON.stringify({ok:false,error:error.stack,checks,errors},null,2));console.error(error);app.exit(1);});
