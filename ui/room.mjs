import {DINING,SOFA} from '../motion.mjs';
import {brushes,flooring,dado,counter,stool,chair,table} from './furnishings.mjs';
import {outfit} from './shelf.mjs';
import {plasterWall} from './interior.mjs';
import {machine,vine,pickup,tipJar} from './joinery.mjs';
import {cupboard,cakes,glazing,prep,serving} from './patisserie.mjs';
import {drapes,windowCharm,sill,leftPlant,bouquet,chalkboard,printArt,souvenirs} from './study.mjs';
import {mat,side} from './accents.mjs';
import {drawWallPicture,drawChime} from './scene-art.mjs';
import {weave,hang} from './textiles.mjs';
import {finishFor,has} from '../shop.mjs';
import {makeCharacterPainter} from './characters.mjs';

function surface(){
 const a=document.createElement('canvas');a.width=320;a.height=200;
 const c=a.getContext('2d');c.imageSmoothingEnabled=false;return c;
}
// Paint static layers only when the room selection or weather changes.
// The shelf, tabletops, arms of the sofa and filled cabinet have distinct depths.
export function makeRoom(back,world){
 const front=[surface(),surface()],windows=surface(),facilities=surface(),couchFront=surface();
 const couch=[surface(),surface()],rack=surface();
 const painter=makeCharacterPainter(world);
 let style,slot,d;
 function prepare(s,sky){
  const shop=s.shop,decor=s.collection.decor;
  d=shop.equipped;style=k=>finishFor(shop,k);
  slot=(k,c=back)=>brushes(c,style(k));
  for(const g of [back,windows,facilities,rack,...front,...couch,couchFront])g.clearRect(0,0,320,200);
  back.fillStyle='#784a31';back.fillRect(0,0,320,200);
  flooring(back,style('floor'),sky);
  outfit(back,style('bar'),style('shelf'));
  plasterWall(back,style('wallPaint'),!d.style&&!shop.parts?.wallPaint);
  counter(back,style('bar'));
  drapes(back,slot('windowFrame'),sky,d.window);
  dado(back,style('sill'));
  if(d.garland)hang(windows,d.garland);
  else if(d.style||shop.parts?.ornament)windowCharm(windows,slot('ornament',windows));
  if(d.window==='gift_window')drawChime(windows);
  sill(slot('sill',windows));
  if(decor.includes('plant')||d.style||shop.parts?.pot)leftPlant(slot('pot',windows));
  if(decor.includes('flowers')||d.style||shop.parts?.vase)bouquet(slot('vase',windows));
  chalkboard(slot('board'));printArt(slot('art'));
  if(d.wall)drawWallPicture(back,d.wall);
  souvenirs(slot('shelf'),decor);vine(slot('shelf'));
  machine(slot('machine'));
  if(has(s,'display')){
   const cabinet=slot('display',facilities);
   cupboard(cabinet);cakes(slot('cakes',facilities),shop.snack);glazing(cabinet);
  }
  if(has(s,'prep'))prep(slot('prep',facilities),shop.snack);
  back.save();back.translate(6,0);
  if(d.rug)weave(back,d.rug);else if(d.style||shop.parts?.mat)mat(slot('mat'));
  back.restore();
  const withRack=has(s,'takeaway');
  if(withRack)pickup(slot('rack',rack),s.collection.pending.chen?.latest.takeaway,s.collection.pending.yu?.latest.takeaway);
  back.save();back.translate(0,2);
  for(const x of (withRack?[179,230]:[179,230,282]))stool(slot('stool'),x);
  back.restore();
  for(const seat of DINING)chair(slot('chairs'),...seat.chair,d.seat);
  DINING.forEach((seat,i)=>{
   table(slot('tables'),...seat.table,false,seat.post);
   table(slot('tables',front[i]),...seat.table,true,seat.post);
  });
  couch.forEach((c,i)=>makeCharacterPainter(c).sofa(style('sofa'),!!i,d.seat));
  makeCharacterPainter(couchFront).sofa(style('sofa'),false,d.seat,true);

 }
 return {prepare,painter,
  background(){world.drawImage(back.canvas,0,0)},
  sofa(occupied){world.drawImage(couch[+occupied].canvas,0,0)},
  window(){world.drawImage(windows.canvas,0,0)},
  tabletop(i){world.drawImage(front[i].canvas,0,0)},
  sofaFront(){world.drawImage(couchFront.canvas,0,0)},
  cabinet(){world.drawImage(facilities.canvas,0,0)},
  rack(){world.drawImage(rack.canvas,0,0)},
  side(free,rest,t){
   world.save();world.translate(SOFA.side[0]-74,SOFA.side[1]-191);
   side(world,style('side'),slot('side',world),free,rest,t);world.restore();
  },
  jar(fill,nudge){world.save();world.translate(nudge,0);tipJar(slot('bar',world),fill);world.restore()},
  apron(){return style('aprons')},
  plated(snack){
   const index={cake:0,croissant:2,roll:3}[snack];
   if(index===undefined)return false;
   world.save();world.translate(DINING[1].dish[0]-78,DINING[1].dish[1]-96);world.scale(.64,.64);
   serving(brushes(world,'style_mint'),index);
   world.restore();return true;
  }
 };
}

