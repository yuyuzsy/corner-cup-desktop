const fs=require('node:fs');
const path=require('node:path');
class StoreFile{
 constructor(dir){this.dir=dir;this.file=path.join(dir,'小店存档.json');fs.mkdirSync(dir,{recursive:true});}
 load(validate,fresh){let error=null;for(const file of [this.file,this.file+'.bak']){if(!fs.existsSync(file))continue;try{return {state:validate(JSON.parse(fs.readFileSync(file,'utf8'))),recovered:file.endsWith('.bak'),error};}catch(e){error=e.message;fs.renameSync(file,file+'.unreadable-'+Date.now());}}
 return {state:fresh(),recovered:false,error};}
 save(state){const temporary=this.file+'.tmp';fs.writeFileSync(temporary,JSON.stringify(state),'utf8');if(fs.existsSync(this.file))fs.copyFileSync(this.file,this.file+'.bak');fs.renameSync(temporary,this.file);}
}
module.exports={StoreFile};
