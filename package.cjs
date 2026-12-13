const path=require('node:path');
const fs=require('node:fs');
function copyNotices(source,dest){fs.mkdirSync(dest,{recursive:true});for(const entry of fs.readdirSync(source,{withFileTypes:true})){const a=path.join(source,entry.name),b=path.join(dest,entry.name);if(entry.isDirectory())copyNotices(a,b);else if(entry.isFile())fs.copyFileSync(a,b);}}
(async()=>{
 const {packager}=await import('@electron/packager');
 const en=process.argv.includes('--english');
 const out=path.resolve(__dirname,'../../outputs/desktop-companion-v0.18.1'+(en?'-en':''));
 const target=path.join(out,'CornerCup-win32-x64');
 if(fs.existsSync(target)&&(!fs.realpathSync(target).toLowerCase().startsWith(fs.realpathSync(out).toLowerCase()+path.sep)||fs.lstatSync(target).isSymbolicLink()))throw Error('拒绝覆盖输出目录以外的路径');
 // Use a matching local Electron release when offline, after verifying the pinned checksum.
 const zipName='electron-v45.7.0-win32-x64.zip',cache=process.env.LOCALAPPDATA&&path.join(process.env.LOCALAPPDATA,'electron','Cache');
 const checksum=require('./node_modules/electron/checksums.json')[zipName];
 const electronZipDir=cache&&fs.existsSync(cache)?fs.readdirSync(cache).map(id=>path.join(cache,id)).find(dir=>{
  const zip=path.join(dir,zipName);
  return fs.existsSync(zip)&&require('node:crypto').createHash('sha256').update(fs.readFileSync(zip)).digest('hex')===checksum;
 }):undefined;
 const apps=await packager({dir:__dirname,electronZipDir,name:'CornerCup',executableName:en?'Corner Cup':'街角一杯',platform:'win32',arch:'x64',electronVersion:'45.7.0',out,asar:true,icon:path.join(__dirname,'ui/cup.ico'),overwrite:true,prune:true,ignore:[/^\/node_modules(?:\/|$)/,/^\/test(?:\/|$)/,/^\/test-profile(?:\/|$)/,/^\/release(?:\/|$)/,/^\/package\.cjs$/,/^\/create-icon\.(?:ps1|cjs)$/,/^\/\.git(?:\/|$)/,/^\/.+\.log$/],win32metadata:en?{CompanyName:'Corner Cup',FileDescription:'Corner Cup · Desktop Café',ProductName:'Corner Cup',InternalName:'CornerCup'}:{CompanyName:'街角一杯原型',FileDescription:'街角一杯 · 桌面放置陪伴',ProductName:'街角一杯',InternalName:'CornerCup'}});
 for(const folder of apps){if(en)fs.copyFileSync(path.join(__dirname,'QUICKSTART.txt'),path.join(folder,'QUICKSTART.txt'));else fs.copyFileSync(path.join(__dirname,'使用说明.txt'),path.join(folder,'使用说明.txt'));const notices=path.join(folder,en?'Font licenses':'字体许可');fs.mkdirSync(notices,{recursive:true});fs.copyFileSync(path.join(__dirname,'ui/assets/fonts/字体来源.txt'),path.join(notices,'字体来源.txt'));for(const size of [10,12]){const source=path.join(__dirname,'ui/assets/fonts/pixel-'+size),dest=path.join(notices,'pixel-'+size);fs.mkdirSync(dest,{recursive:true});fs.copyFileSync(path.join(source,'OFL.txt'),path.join(dest,'OFL.txt'));copyNotices(path.join(source,'LICENSES'),path.join(dest,'LICENSES'));}console.log(folder);}
})().catch(error=>{console.error(error);process.exitCode=1;});
