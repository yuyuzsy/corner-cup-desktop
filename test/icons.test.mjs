import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';

const asset=name=>readFileSync(new URL('../ui/'+name,import.meta.url));
function unpack(file){
 const icon=asset(file);
 assert.equal(icon.readUInt32LE(0),65536);
 const entries=new Map();
 for(let i=0;i<icon.readUInt16LE(4);i++){
  const h=6+16*i,n=icon[h]||256;
  assert.equal(icon[h+1]||256,n);
  const pos=icon.readUInt32LE(h+12);
  const png=icon.subarray(pos,pos+icon.readUInt32LE(h+8));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),n);
  assert.equal(png.readUInt32BE(20),n);
  assert.equal(png[25],6);
  const rgba=inflateSync(png.subarray(41,41+png.readUInt32BE(33)));
  assert.equal(rgba.length,n*(4*n+1));
  assert.equal(rgba[4],0);
  assert.equal(rgba[Math.floor(n/2)*(4*n+1)+4*Math.floor(n/2)+4],255);
  entries.set(n,png);
 }
 return entries;
}
test('应用和托盘图标包含高分屏、原生小图与透明背景',()=>{
 const full=unpack('cup.ico'),tray=unpack('tray.ico');
 assert.deepEqual([...full.keys()],[16,20,24,32,40,48,64,96,128,256]);
 assert.deepEqual([...tray.keys()],[16,20,24,32]);
 for(const [size,b] of tray)assert.deepEqual(b,full.get(size));
 assert.deepEqual(asset('cup.png'),full.get(256));
 assert.match(asset('cup.svg').toString(),/shape-rendering="crispEdges"/);
});
