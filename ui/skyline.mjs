import {outside} from '../clock.mjs';
import {winterSky,snowyRoof,winterStreet,snowfall} from './winter.mjs';
// Coordinates are room pixels. Keep scenery separate from the simulation RNG.
const skies={
 清晨:['#82b5c9','#bee0dc','#ffe2ad','#a4b7b2','#718596','#58657a','#94706a','#e9c498','#c48358','#557985','#fff2c2'],
 午后:['#69a1c7','#aad3da','#ffe6ab','#a3acb2','#858ca1','#655a6b','#a55f48','#f1bc86','#cf7b4a','#48697a','#ffe8a6'],
 黄昏:['#99729c','#eb8a72','#ffcb77','#ba7880','#966278','#583f60','#7c4345','#d88258','#955041','#4b3953','#ffdf77'],
 灯下:['#192444','#344572','#67618a','#4a5178','#34385b','#1d233f','#37304a','#55506a','#343353','#23233b','#ffe792'],
 雨天:['#546989','#7c93a1','#b0c1bb','#718999','#4f677e','#36455c','#5a5260','#858278','#685b60','#313f55','#ffdc90']
};
export function ambience(s,stage){
 const weather=s.settings.weather||'auto',light=s.settings.daylight||'auto';
 const actual=weather==='auto'?outside(s.lastWall):weather;
 return {rain:actual==='rain',snow:actual==='snow',stage:light==='auto'?stage:light};
}
const ink=c=>(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
function edges(y,curtains){
 const distance=Math.abs(y-76);
 if(!curtains)return [7,95];
 const fold=y<77?Math.pow((77-y)/67,.78):0;
 return y<77?[15+Math.ceil(14*fold),86-Math.ceil(14*fold)]:[14+Math.floor(distance*.28),87-Math.floor(distance*.28)];
}
export function pane(x,y,curtains){
 const [l,h]=edges(y,curtains);
 return x>=l&&x<h&&y>=10+Math.floor(x*.22)&&y<106&&!(x>=32&&x<36||x>=66&&x<70||Math.abs(y-34.5-Math.floor(.12*x))<=1.5||Math.abs(y-72.5-Math.floor(.07*x))<=1.5);
}
export function landscape(c,{stage,rain,snow},curtains){
 const night=stage==='灯下',dusk=stage==='黄昏',lit=night||dusk||rain||snow;
 const [sky,haze,horizon,far,mid,shadow,roof,wall,side,glass,sun]=snow?winterSky(stage):skies[night?stage:rain?'雨天':stage];
 const r=ink(c);
 c.save();c.beginPath();
 for(let y=10;y<110;y++){
  const [left,right]=edges(y,curtains),end=Math.min(right,Math.ceil((y-9)/.22));
  if(end>left)c.rect(left,y,end-left,1);
 }
 c.clip();r(0,0,100,110,sky);r(0,36,100,74,haze);r(0,58,100,52,horizon);
 if(!rain&&!snow){
  if(night){
   for(const [x,y] of [[27,24],[39,31],[63,26],[77,39],[47,51],[30,53],[88,49],[50,29]])r(x,y,1,1,'#ffe8ae');
   r(52,30,7,10,'#fff0b0');r(50,32,11,6,'#fff0b0');r(55,29,6,8,sky);r(58,36,3,1,haze);
  }else{
   if(dusk){r(47,49,13,12,'#ffec9e');r(49,47,9,16,'#ffec9e');}
   for(const [x,y,w] of [[12,32,19],[38,39,12],[71,46,16],[12,51,26],[53,57,15]]){
    r(x,y,w,2,sun);r(x+3,y-2,Math.floor(w*.5),2,sun);r(x+w+2,y,4,1,sun);
   }
  }
 }
 for(let i=0;i<10;i++){
  const x=i*11,y=57+(i*17%13);
  r(x,y,10,39,far);r(x+2,y-2,5,3,far);r(x+6,y-5,1,4,far);
  for(let n=0;n<3;n++)if((i+n)%2)r(x+2+n*3,y+3,1,3,horizon);
 }
 for(const [x,y,w] of [[4,80,20],[23,72,17],[38,83,23],[58,69,21],[78,80,20]]){
  r(x,y,w,40,mid);r(x,y+3,w-4,38,wall);r(x+w-4,y,w>20?5:4,36,side);
  r(x+4,y-8,3,8,shadow);r(x+3,y-8,5,2,roof);
  for(let j=0;j<7;j++)r(x-1+j,y-j,w+2-j*2,1,j===0?shadow:j===6?side:roof);
  if(snow)snowyRoof(r,stage,x,y,w);
  for(let j=0;j<3;j++)for(let n=0;n<2;n++){
   const xx=x+3+n*6,yy=y+5+j*9;
   r(xx,yy,4,6,shadow);r(xx,yy+1,3,4,lit&&(x+j*5+n)%3?sun:glass);r(xx-1,yy+5,6,1,roof);
  }
 }
 // A cool tiled awning separates the ginger cat from the distant street.
 for(let y=0;y<8;y++){
  r(42-y,88+y,29+2*y,1,y%4===0?(night?'#354968':'#63838a'):(night?'#28365b':'#466474'));
 }
 r(33,96,46,2,'#263047');r(34,98,44,12,night?'#343152':'#577583');
 for(let x=37;x<=75;x+=9){r(x,99,5,8,shadow);r(x+1,100,3,6,lit?sun:glass);}
 if(snow)winterStreet(r,stage);else{
 // Rounded clusters of maple leaves along the window, with sparse warm highlights.
 const leaf=night?['#232336','#463048','#703f4e','#a0534e']:rain?['#3c4050','#67494b','#9c5e4d','#c38657']:dusk?['#632f42','#9b4140','#d85736','#f68b39']:['#79383b','#b34532','#df6232','#ffa247'];
 for(let j=0;j<30;j++){r(7+j,74-j,4,3,leaf[0]);if(j<18)r(11,54+j,4,24,leaf[0]);}
 for(const [x,y] of [[10,21],[27,29],[17,33],[36,32],[44,34],[28,42],[19,49],[13,58],[27,52],[12,73],[93,49],[86,54],[95,61],[91,69],[82,63],[75,59],[82,98],[77,105],[96,91],[39,108],[12,86],[23,97]]){
  r(x-6,y-3,13,8,leaf[0]);r(x-9,y,18,3,leaf[1]);r(x-5,y-6,9,10,leaf[1]);
  r(x-3,y-5,9,5,leaf[2]);r(x-6,y-3,6,4,leaf[2]);r(x+1,y-6,4,3,leaf[3]);r(x-4,y-4,3,2,leaf[3]);r(x+7,y-2,3,2,leaf[2]);r(x-3,y+4,3,2,leaf[1]);
 }
 }
 for(const x of [32,66]){r(x,0,4,111,'#492637');r(x,0,1,111,'#794137');}
 for(let x=6;x<96;x++)for(const [base,k]of [[35,.12],[73,.07]]){
  const y=base+Math.floor(x*k);r(x,y-2,1,4,'#4e2830');r(x,y-2,1,1,'#895039');
 }
 c.restore();
}
export function weatherPixels(c,t,{rain,snow,stage},curtains){
 const r=ink(c),night=stage==='灯下';
 if(snow){snowfall(r,t,stage,(x,y)=>pane(x,y,curtains));return;}
 if(rain){
  for(let i=0;i<52;i++){
   const y=(Math.floor(t*(32+i%5*7))+i*31)%120,x=(i*37+93-Math.floor(y*.12))%91;
   if(pane(x,y,curtains)&&pane(x,y+3,curtains)){r(x,y,1,3,night?'#99b6d790':'#dbedf0ab');r(x-1,y+3,1,1,'#bde6f888');}
  }
  for(let i=0;i<12;i++){
   const x=(i*19+5)%81+7,y=20+(i*43+Math.floor(t*(1+i%3)))%82;
   if(pane(x,y,curtains)){r(x,y,1,3,'#33456599');r(x+1,y,1,2,'#deeff5bb');}
  }
 }else{
  for(let i=0;i<3;i++){
   const y=Math.floor((t*(5+i)+i*36)%142),x=Math.floor(30+i*18+11*Math.sin(t*.9+i)+y*.09);
   if(pane(x,y,curtains)&&pane(x+2,y+2,curtains)){r(x,y,3,1,night?'#9a5345':'#e78232');r(x+i%2,y+1,2,1,night?'#d88145':'#ffb347');}
  }
 }
}
