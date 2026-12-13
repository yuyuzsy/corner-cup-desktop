const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('mug',{
 onClock:fn=>ipcRenderer.on('mug:clock',(_event,f)=>fn(f)),
 action:(action,x,y)=>ipcRenderer.send('mug:input',action,x,y)
});
