// Run from the desktop project with Electron. gifenc stays in the external preview folder.
const {app,BrowserWindow,nativeImage}=require('electron'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../../outputs'),out=path.join(root,'v0.18.1-checks');
fs.mkdirSync(out,{recursive:true});
app.setPath('userData',path.join(root,'qa-v0172-render'));
const {GIFEncoder,quantize,applyPalette}=require(path.join(root,'qa-v0172-render/node_modules/gifenc'));
app.disableHardwareAcceleration();
app.whenReady().then(async()=>{
 const w=new BrowserWindow({show:false,webPreferences:{offscreen:true,backgroundThrottling:false}});
 w.webContents.on('console-message',d=>console.log(d.message));
 await w.loadFile(path.join(__dirname,'mini-showcase.html'));
 await w.webContents.executeJavaScript('document.fonts.ready.then(()=>true)');
 const stream=GIFEncoder();
 for(let n=0;n<40;n++){
  const img=Buffer.from(await w.webContents.executeJavaScript('window.frame('+n+')'),'base64');
  if(!n)fs.writeFileSync(path.join(out,'猫咪咖啡钟.png'),img);
  const rgba=nativeImage.createFromBuffer(img).toBitmap();
  for(let i=0;i<rgba.length;i+=4){const b=rgba[i];rgba[i]=rgba[i+2];rgba[i+2]=b}
  const palette=quantize(rgba,256);
  stream.writeFrame(applyPalette(rgba,palette),820,208,{palette,delay:200});
 }
 stream.finish();fs.writeFileSync(path.join(out,'猫咪咖啡钟.gif'),stream.bytes());app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});
