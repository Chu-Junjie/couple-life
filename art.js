const paths={
 home:'M3 10 12 3l9 7v10H3ZM9 20v-7h6v7',food:'M3 11h18a9 9 0 0 1-18 0M8 21h8M7 7l1-3m4 3 1-4m4 4 1-3',
 date:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M9 15l2 2 4-4',heart:'M12 21Q-3 11 4 5q4-3 8 2 4-5 8-2 7 6-8 16Z',wallet:'M20 8H5Q1 8 4 5l14-2v5M3 7v12q0 2 2 2h15V8m0 4h-6v5h6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',add:'M5 12h14M12 5v14',next:'m9 5 7 7-7 7',back:'m15 5-7 7 7 7',check:'m5 12 4 4L19 6',spark:'M11 4 9 10l-6 2 6 2 2 6 2-6 6-2-6-2Zm8-2v5m-2-2h5',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',chat:'M4 4h16v13H9l-5 4ZM8 9h8m-8 4h5',bag:'M4 8h16l1 13H3ZM8 10V6a4 4 0 0 1 8 0v4',calc:'M5 3h14v18H5zM8 7h8M9 12h.5m5 0h.5M9 16h.5m5 0h.5',down:'m6 9 6 6 6-6',
 store:'M4 12v9h16v-9M5 3h14l3 7q-2 4-5 0-3 4-5 0-2 4-5 0-3 4-5 0ZM9 21v-6h5v6',pin:'M12 22Q-2 8 8 4q4-2 8 0 10 4-4 18Zm3-13a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
 task:'M6 5H4v16h16V5h-2m-9-3h6v5H9zm-1 12 3 3 5-6',clock:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0ZM12 6v6l4 2',bars:'M4 19V9h3v10Zm7 0V4h3v15Zm7 0v-6h3v6Z',bag2:'M4 7h16v14H4zM4 12h16M9 3h6v4H9z',rice:'M4 3h16v18H4zM4 10h16M8 6v1m0 7v3',x:'M6 6l12 12m0-12L6 18'
 }
 const ic=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
 const make=(path,fill,stroke='none',w=1.4)=>'<path d="'+path+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
 const o=(x,y,rx,ry,c,r=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" transform="rotate('+r+' '+x+' '+y+')"/>'
 const ink='#7a4226',white='#fffcf1',shell='#edb674',light='#ffe7b2',yolk='#ffb52e',green='#599152',red='#ef6443',p=make
 const herbs=(x,y)=>o(x,y,3.7,1.8,green,-34)+o(x+6,y+1,3.6,1.5,'#75a33c',24)
 const bowl=content=>o(33,54,24,4,'#8e592728')+p('M5 32Q9 54 32 55Q55 54 59 32Z','#eaa778',ink)+o(32,31,27,15,'#a45830')+o(32,30,26,14,'#fff6d9')+o(32,30,22,11,'#e7bd78')+content+p('M12 43q20 13 40 0','none','#fff6d9',3)
 const halved=(x,y,r)=>o(x,y+2,14,18,'#c77c42',r)+o(x,y,14,18,white,r)+o(x,y+2,8,9,'#e38b19',r)+o(x-1,y,7,8,yolk,r)+o(x-3,y-4,2,1.2,light,r)
 const tom=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r+')">'+p('M-19-4Q-12-19 0-14Q14-20 20-3Q25 12 10 18Q-4 24-16 13Q-24 6-19-4Z',red,'#b33826')+p('M-20 1Q-6 21 20-1Q21 19 2 19Q-16 20-20 1','#d7472c')+p('M0-12-12-16-5-10-14-7-2-8 2-3 3-9 13-11 5-13 4-21Z',green,'#547032')+o(-11,0,3,5,'#ffab77',31)+'</g>'
 const art={
 egg:o(33,53,25,4,'#92502125')+p('M12 28C16 13 26 7 33 11C43 18 44 45 31 48Q6 54 12 28Z',shell,ink)+o(27,27,9,14,'#ffda9e',13)+o(25,21,3,6,white,20)+p('M22 34Q39 29 40 21Q52 13 54 23L60 36L51 46 28 50Z','#e7aa65',ink)+o(40,38,20,14,white,-17)+o(41,37,11,10,'#ed9118')+o(41,35,10,8,yolk)+o(38,32,4,2,light,-19),
 tomato:tom(36,30,1.1)+tom(19,41,.68),
 meat:o(34,51,25,4,'#794b241d')+p('M8 37Q7 18 30 16Q43 14 57 34Q62 51 40 50Q7 54 8 37Z','#ea9063',ink)+p('M7 33C8 21 18 12 31 12Q45 13 57 32Q58 43 39 44Q8 49 7 33Z','#ffbd91',ink)+p('M14 32q4-13 17-14m-10 19q9-13 20-14m-9 15 15-9','none','#fff0d1',3)+herbs(46,46),
 potato:o(31,51,24,4,'#8e5b2924')+p('M8 40Q3 23 19 17Q38 6 45 24Q47 35 32 43Q13 55 8 40Z','#de9940',ink)+o(23,28,15,11,'#f9c86c',-37)+o(40,38,19,14,'#a96831',27)+o(40,36,19,14,'#f5bd58',27)+o(36,32,10,6,'#ffda8d',20)+o(17,29,1.6,2,ink)+o(26,20,1.5,1,ink)+o(47,39,1.7,1.2,ink)+o(35,41,1.5,1,ink),
 veg:p('M27 49 17 26 24 23 30 32 36 20 44 21 38 34 50 30 48 37 37 51Z','#a8c970','#508950')+o(20,23,13,12,'#4c9448')+o(46,24,13,13,'#508244')+o(33,18,15,13,'#659e43')+o(31,15,9,7,'#91bd51')+o(16,21,6,6,'#7bad48'),
 scramble:bowl(o(32,29,21,11,'#e77528')+o(19,29,8,7,red)+o(42,22,10,7,'#df482e',30)+o(34,35,12,6,'#d94323')+p('M13 31 25 23 31 27 33 21 42 26 53 28 44 35 31 32 26 39 15 34Z','#ffcc42','#e59719')+o(27,21,10,4,'#ffe586',-9)+herbs(28,21)+herbs(37,31)),
 boiled:o(33,53,24,4,'#8e5b2927')+halved(23,28,-28)+halved(42,35,36)+herbs(17,48),
 roll:bowl(p('M12 20 42 14 51 24 51 35 21 39 12 31Z','#e2982e','#a86931')+p('M12 20 43 14 51 24 20 30Z','#ffdb65')+p('M21 30 21 39M23 18l8 10v8m2-19 8 9v9','none','#bd772b',2)+herbs(27,18)),
 soup:bowl(o(32,29,22,12,'#e8833d')+p('M17 27l12 6 12-9 6 9M20 22l11 1','none','#ffe9a2',4)+herbs(36,26)),
 rice:bowl(o(31,26,20,12,'#fff2c7')+o(25,30,6,4,'#f4af20')+o(38,28,6,4,'#e98933')+o(30,20,5,4,'#ffb947')+herbs(19,21)+herbs(40,33)),
 cat:p('M10 26 9 8 24 16Q32 13 40 16L54 8 53 27Q65 54 32 55Q0 53 10 26Z','#ffbb67',ink,2)+o(21,32,2.6,3,ink)+o(43,32,2.6,3,ink)+p('M26 39q4 5 6 0 3 5 7 0','none',ink,2)+o(15,39,4,2,'#ef865e')+o(49,39,4,2,'#ef865e'),
 bunny:p('M17 23Q11 0 22 3Q28 3 30 20L35 20Q40 1 48 4Q56 6 48 25Q65 55 31 56Q0 54 17 23Z',white,ink,2)+o(23,34,2.4,3,ink)+o(42,34,2.4,3,ink)+p('M30 40q2 4 6 0','none',ink,2)+o(17,41,4,2,'#f5a082')+o(47,41,4,2,'#f5a082')
 }
 const pic=k=>art[k]?'<svg class="illo" viewBox="0 0 64 64" aria-hidden="true">'+art[k]+'</svg>':ic(k)
 const landscape='<svg viewBox="0 0 390 94" aria-hidden="true"><path fill="#a7c8b3" d="M0 0h390v94H0z"/>'+o(298,36,26,26,'#ffe390')+p('M0 59Q60 2 149 53Q239 28 290 52Q346 12 390 40V94H0Z','#709971')+p('M0 66Q80 37 184 69Q303 45 390 65V94H0Z','#b9ca77')+p('M118 94Q109 78 236 60Q140 83 181 94','#f7dda1')+p('M260 74V44L283 30 306 45V74Z','#fff3d1')+p('M252 46 282 23 315 46Z','#c75436')+p('M281 73V55H292V73ZM266 51H275V61H266Z','#895635')+p('M27 75 45 27 63 75ZM317 75 339 16 361 75ZM67 70 83 42 98 70Z','#326554')+o(199,56,6,6,'#764936')+o(215,58,6,6,'#603b2a')+p('M192 73V62H206V73Z','#e86733')+p('M209 75V64H222V75Z','#ffe8be')+p('M196 73v10M203 73v10M213 75v10M219 75v10','none','#634837',3)+p('M75 17q6-4 11 2 6-7 13-4M139 30q7-6 14 0 6-7 12-4','none','#476754',2)+'</svg>'
export {ic,pic,landscape}
 export function season(name){
   if(!['冬至','圣诞节'].includes(name))return landscape
   const night=name==='圣诞节'
   const stars=Array.from({length:32},(_,j)=>o((j*71)%390,(j*19)%57,1.35,1.35,'#fff7d8')).join('')
   const decorations=night?Array.from({length:12},(_,i)=>o(14+i*33,8+Math.sin(i*.9)*5,3.2,3.6,['#ff8c6a','#fff3a0','#ecbb58'][i%3])).join(''):''
   return landscape.replace('#a7c8b3',night?'#24475b':'#e6b69e').replace('#709971',night?'#396479':'#b47e69').replace('#b9ca77','#fff6e3').replace('#f7dda1','#c4dada').replace('#895635','#fcac47').replace('</svg>',stars+decorations+'</svg>')
 }
