// 街角一杯 · integer pixel art, without browser rasterization or font dependencies.
const fs=require('node:fs');
const path=require('node:path');
const {deflateSync,crc32}=require('node:zlib');
const palette={
 '.':'00000000', x:'4a3037',o:'784039',b:'9b5642',c:'ba7048',t:'df9f65',a:'f3c48e',
 m:'fff0c8',w:'fffbe8',f:'ffe0b0',p:'f59482',r:'d76762',d:'a34b51',h:'ffc1a3',
 y:'ffdc77',g:'4b7165',s:'79aaa0',l:'b4dfbd',i:'e3f2cc'
};
const surface=n=>Array.from({length:n},()=>Array(n).fill('.'));
function emblem(){
 const pixels=surface(32);
 const row=(x,y,n,k)=>pixels[y].fill(k,x,x+n);
 // Center the porcelain on the saucer. Leave the right margin for the handle.
 function tile(x,y,rows,mirror=false){
  rows.forEach((s,j)=>[...s].forEach((k,i)=>{
   if(k===' ')return;
   pixels[y+j][x+i]=k;
   if(mirror)pixels[y+j][27-x-i]=k;
  }));
 }
 tile(0,24,[
 '      xxxxxxxx',
 '   xxxiiilllll',
 ' xxwwiiiiiiiii',
 'xwllllliiiiiii',
 'xgssllllllllll',
 ' xxggsssssssss',
 '   xxxgggggggg',
 '      xxxxxxxx'
 ],true);
 // Warm, stepped wisps of steam and a rising heart.
 tile(6,1,['  a',' af','af ','af ',' af',' a '],true);
 tile(11,0,[' xx xx','xhxxpx','xprrdx',' xrdx ','  xx  ']);
 tile(23,12,[
  ' xxxxxx',
  ' xwmmmmx',
  ' xfaafmmx',
  ' xxxxxfmx',
  '     xtmx',
  '     xtmx',
  '     xamx',
  '    xafmx',
  '   xafmx',
  ' xxafmmx',
  'xafmmxx',
  'xtxxx'
 ]);
 // Round belly with a glazed foot.
 for(let y=10;y<=27;y++){
  const l=y<20?2:y<22?3:y<24?4:y<25?5:y<26?7:9;
  const n=28-2*l;
  row(l,y,n,'x');
  if(y===27)continue;
  row(l+1,y,n-2,'t');row(l+1,y,n-3,'a');
  if(y<=24)row(l+1,y,n-4,'f');
  if(y<=22)row(l+1,y,n-6,'m');
 }
 row(8,25,11,'t');row(10,26,8,'m');
 // Two small ears grow out of the lip, around a wide oval of espresso.
 tile(2,6,[
 ' xx         ',
 'xwmx    xxxx',
 'xwhmxxxxwwww',
 'xwpmmwwwoooo',
 'xwmmwooooooo',
 'xmwobbbbbbbb',
 'xmwobbbbcccc',
 'xmmwoccccccc',
 'xwmmwwtttttt',
 'xwmmmmwwwwww',
 'xwmmmmffffff'
 ],true);
 row(23,14,2,'a');row(23,15,2,'a');row(23,16,2,'a');
 tile(10,10,['bwwbbwwb','bwwwwwwb','ccwwwwcc','cccmmccc']);
 tile(3,17,['w   xx','w   wx','    xx','  hpp ','   pp ']);
 tile(19,17,['xx','xw','xx',' pph',' pp']);
 tile(10,19,['   oo   ','x  xx  x',' xx  xx ']);
 return pixels;
}
// Optical-size drawing. A one-pixel eye highlight would erase the face here.
function tray(){
 return [
 '   a    a       ',
 '  af    fa      ',
 ' x a    a x     ',
 'xmx xxxx xmx    ',
 'xmmxwwwwxmmx    ',
 'xmobmbbmbomx    ',
 'xmbbbmmbbbmxxxx ',
 'xmmccccccmmxmmmx',
 'xmmxmmmmxmmx xmx',
 'xmpxmmmmxpmx xmx',
 ' xmmmxxmmmxamxx ',
 ' xmmxmmxmmxxx   ',
 '  xxmffmxx      ',
 'xillxxxxllix    ',
 'xgssssssssgx    ',
 ' xxxxxxxxxx     '
 ].map(s=>[...s.replaceAll(' ','.')]);
}
const color=k=>Buffer.from(palette[k]+(k==='.'?'':'ff'),'hex');
const be=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b};
function chunk(id,data){
 const b=Buffer.concat([Buffer.from(id),data]);
 return Buffer.concat([be(data.length),b,be(crc32(b))]);
}
function png(size,pixels){
 const n=pixels.length,scale=i=>Math.floor((i+.5)*n/size);
 const data=Buffer.alloc(size*(size*4+1));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)
  color(pixels[scale(y)][scale(x)]).copy(data,(size*4+1)*y+1+4*x);
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([be(size),be(size),Buffer.from([8,6,0,0,0])])),
  chunk('IDAT',deflateSync(data,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
function svg(pixels){
 const paths={};
 pixels.forEach((line,y)=>{
  for(let x=0;x<line.length;){
   const k=line[x];let end=x+1;
   while(line[end]===k)end++;
   if(k!=='.')paths[k]=(paths[k]||'')+'M'+x+' '+y+'h'+(end-x)+'v1H'+x+'z';
   x=end;
  }
 });
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="256" height="256" shape-rendering="crispEdges">\n<title>街角一杯</title>\n'+
  Object.entries(paths).map(([k,d])=>'<path fill="#'+palette[k]+'" d="'+d+'"/>').join('\n')+'\n</svg>\n';
}
function ico(entries){
 const header=Buffer.alloc(6+entries.length*16);
 header.writeUInt16LE(1,2);header.writeUInt16LE(entries.length,4);
 let offset=header.length;
 entries.forEach(([n,b],i)=>{
  const at=6+16*i;
  header[at]=header[at+1]=n%256;
  header.writeUInt16LE(1,at+4);header.writeUInt16LE(32,at+6);
  header.writeUInt32LE(b.length,at+8);header.writeUInt32LE(offset,at+12);
  offset+=b.length;
 });
 return Buffer.concat([header,...entries.map(([,b])=>b)]);
}
const big=emblem(),small=tray();
for(const a of [big,small])if(a.some(row=>row.length!==a.length||row.some(k=>!Object.hasOwn(palette,k))))throw Error('Invalid pixel grid');
const icons=[16,20,24,32,40,48,64,96,128,256].map(n=>[n,png(n,n<32?small:big)]);
const save=(name,data)=>fs.writeFileSync(path.join(__dirname,'ui',name),data);
save('cup.ico',ico(icons));
save('cup.svg',svg(big));
save('cup.png',icons.at(-1)[1]);
save('tray.ico',ico(icons.filter(([n])=>n<=32)));
