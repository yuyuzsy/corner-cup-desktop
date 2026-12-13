const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('cafe',{
 snapshot:()=>ipcRenderer.invoke('cafe:snapshot'),
 command:(name,args)=>ipcRenderer.invoke('cafe:command',name,args),
 window:(name,value)=>ipcRenderer.invoke('cafe:window',name,value),
 onUpdate:callback=>{const handler=(_event,data)=>callback(data);ipcRenderer.on('cafe:update',handler);return()=>ipcRenderer.removeListener('cafe:update',handler);}
});
