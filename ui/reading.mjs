// Window alcove, on the back wall between the sill and sofa. All geometry is
// in the room's 320 x 200 grid. Draw before actors, never over a head.
export function readingShelf(r,book,style){
 const ink='#55302b',wood=style==='style_night'?'#835044':style==='style_berry'?'#b76651':'#af6d40',rim='#e5ae6a',cream='#ffe2a0';
 const covers={forest:'#658563',sea:'#588096',moon:'#a55552'};
 r(6,125,52,21,'#936345');r(7,146,49,1,'#ac8159');
 r(5,124,52,21,ink);r(6,125,50,18,wood);r(8,126,46,15,'#65372d');
 r(9,127,44,12,'#8e5539');r(6,125,49,1,rim);
 for(const [x,h,c] of [[10,11,'#aa4b41'],[15,13,'#607964'],[20,10,'#c38b43'],[25,12,'#556571']]){
  const y=141-h;r(x,y,5,h,ink);r(x+1,y+1,3,h-1,c);r(x+1,y+2,3,1,rim);r(x+1,138,3,1,cream);
 }
 r(28,139,23,2,ink);r(30,137,19,3,'#9b5039');r(30,137,17,2,cream);
 r(34,126,14,13,ink);r(35,127,12,11,covers[book]);r(36,127,1,11,'#efc485');
 r(39,129,6,1,cream);
 if(book==='forest'){r(41,131,2,5,cream);r(40,132,4,2,cream);r(39,134,6,1,cream)}
 else if(book==='sea'){r(38,134,8,1,cream);r(41,131,1,3,cream);r(42,132,1,2,cream);r(43,133,1,1,cream);r(39,135,6,1,rim)}
 else{r(40,131,4,5,cream);r(39,132,6,3,cream);r(42,131,3,3,covers.moon)}
 r(8,127,1,12,wood);r(6,127,1,12,rim);r(55,127,1,12,rim);
 r(48,131,5,9,ink);r(49,132,3,7,'#c07b49');
 r(4,140,54,4,ink);r(5,141,52,2,wood);r(5,141,51,1,rim);r(10,144,6,2,ink);r(47,144,6,2,ink);
}
