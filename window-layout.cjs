// Only explicit size presets may change native bounds. Opening a page never does.
const MIN={width:320,height:230};
const PRESETS={small:{width:320,height:230},regular:{width:520,height:320}};
function fit(bounds,area){const width=Math.min(area.width,Math.max(MIN.width,bounds.width)),height=Math.min(area.height,Math.max(MIN.height,bounds.height));return {x:Math.round(Math.max(area.x,Math.min(bounds.x,area.x+area.width-width))),y:Math.round(Math.max(area.y,Math.min(bounds.y,area.y+area.height-height))),width:Math.round(width),height:Math.round(height)};}
// Some Windows scale factors add a few DIP around a requested frameless window.
// Compensate only while restoring/explicitly setting bounds; ordinary page actions never enter here.
function place(win,target,alreadyRequested=false){let request={...target},previous='';if(!alreadyRequested)win.setBounds(request);for(let i=0;i<5;i++){const actual=win.getBounds(),signature=JSON.stringify(actual);if(['x','y','width','height'].every(k=>actual[k]===target[k])||signature===previous)break;previous=signature;request=Object.fromEntries(['x','y','width','height'].map(k=>[k,request[k]+target[k]-actual[k]]));win.setBounds(request);}return win.getBounds();}
function resizeToPreset(win,name,area){if(!PRESETS[name])return false;const old=win.getBounds();place(win,fit({...old,...PRESETS[name]},area));return true;}
function upgradePreferences(s){s.settings??={};s.settings.uiVersion=10;s.settings.mode='widget';if(!['full','bar'].includes(s.settings.camera))s.settings.camera='full';s.settings.guidance9={welcome:false,reward:false,brew:false,shop:false,skipped:false,...s.settings.guidance9};return s;}
// Miniature and shop have independent geometry, including across monitor changes.
function cupBounds(point,shop,area){
 const width=120,height=108;
 const x=point?.x??shop.x+shop.width-width,y=point?.y??shop.y+shop.height-height;
 return {x:Math.round(Math.max(area.x,Math.min(x,area.x+area.width-width))),y:Math.round(Math.max(area.y,Math.min(y,area.y+area.height-height))),width,height};
}
module.exports={cupBounds,MIN,PRESETS,fit,place,resizeToPreset,upgradePreferences};
