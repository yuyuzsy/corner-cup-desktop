import {teaTable} from './shelf.mjs';
export function side(c,id,b,free,rest,t){
    const {r,box,mint,berry,night}=b;
    teaTable(c,id,74,191);r(68,177,12,1,'honey');r(68,180,11,1,'wood');r(72,182,5,1,'bark');r(73,183,1,5,'trim');r(70,188,9,1,'oak');r(68,190,12,1,'ink');
    if(!free)return;
    if(rest){
     // A reserved cup at the edge of the sofa. Gifts and paid food take priority.
     b.print(66,165,[
      '...xxxxxxxxx....',
      '..xweeeeeewx....',
      '..xwbccbbewxxx..',
      '..xwwwwwwwwxwx..',
      '..xweswsewex.x..',
      '...xwssseexwx...',
      '...xewseebxx....',
      '....xbbbbx......',
      '.xxxxxxxxxxxxx..',
      'xwwweeeeeewwwwx.',
      '.xeeeeeeeeeeex..',
      '..xxxxxxxxxxx...'
     ],{x:'#502431',w:'#fffae5',e:'#f6d79e',b:'#70362d',c:'#c47642',s:'#cd5141'});
     for(let i=0;i<2;i++){
      const q=(t*.42+i*.5)%1;
      for(let j=0;j<4;j++)r(71+i*4+Math.round(Math.sin(q*5+j*.9)),164-Math.round(6*q)-j,1,1,q<.65?'#fff4bfbd':'#fff4bf76');
     }
     return;
    }
    if(mint){box(70,170,7,7,'ink',1);r(71,171,5,5,'milk');r(72,171,4,1,'bark');r(77,171,2,4,'honey');r(78,172,1,2,'bark');r(70,170,7,1,'milk');r(71,171,5,1,'deep');r(70,173,1,2,'honey');r(75,173,2,3,'oak');r(68,176,12,1,'milk');r(71,170,3,1,'#fffae4');}
    if(berry){r(68,175,12,2,'milk');box(70,171,8,4,'bark',1);r(71,171,6,3,'#ec9a67');r(72,171,1,1,'milk');}
    if(night){r(67,172,13,5,'ink');r(68,173,11,2,'milk');r(69,172,11,1,'#bd5743');r(68,168,12,4,'ink');r(69,169,10,2,'#92a695');r(71,169,6,1,'milk');}
}
export function mat({r,mint,berry,night}){
    const ground=mint?'#88a489':berry?'#d58c71':'#677989', selvage=mint?'#5c7764':berry?'#b96b54':'#404b64';
    const cord=berry?'#ffe0a6':mint?'#e8d8a4':'#e0b279';
    for(let i=0;i<24;i++){
      const n=Math.round((23-i)*.27),w=102-n*2,l=149+n,h=169+i;
      r(l+1,h+2,w,1,'#5e2a2477');
      if(i%3===1){r(l-2,h,3,1,cord);r(l+w-1,h,3,1,cord);}
      r(l,h,w,1,selvage);
      if(i&&i<23)r(l+1,h,w-2,1,ground);
      if(i===3||i===20)r(l+1,h,w-2,1,cord);
      if(i%4===0)r(l+1,h,w-2,1,'#ffebb51e');
      for(const x of [l+5,l+w-7])r(x,h,2,1,cord);
    }
    if(berry)for(const x of [192,200,208]){r(x-1,179,3,3,selvage);r(x,179,1,1,cord);}
    if(mint)for(const x of [192,200,208]){r(x-2,180,4,1,cord);r(x-1,179,2,3,cord);}
    if(night)for(const x of [192,200,208]){const k=x===200?3:1;r(x-k,180,k*2+1,1,cord);r(x,180-k,1,k*2+1,cord);}
}
