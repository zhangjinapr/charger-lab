const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)]
let phase=90, reversed=false, running=!matchMedia('(prefers-reduced-motion: reduce)').matches, speed=1, last=0
const narrow=matchMedia('(max-width:760px)'), blue='#0649f9', orange='#ff8000', ink='#071333'
function page(i){
 all('section').forEach((s,j)=>s.hidden=j!==i)
 all('nav button').forEach((b,j)=>b.classList.toggle('active',i===j))
 if(i) pause()
 scrollTo(0,0)
}
all('nav button').forEach((b,i)=>b.onclick=()=>page(i))
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{alert('当前浏览器不支持网页全屏，可使用浏览器的全屏模式。')}
}
if(!document.fullscreenEnabled)$('full').hidden=true
document.onfullscreenchange=()=>$('full').querySelector('span').textContent=document.fullscreenElement?'退出':'全屏'
let docPage=1,zoom=1
for(let i=1;i<=41;i++) $('num').add(new Option(i+' / 41',i))
function showDoc(n){
 docPage=Number(n);$('num').value=n
 $('sheet').src='pages/'+n+'.jpg';$('sheet').alt='DER-267 第 '+n+' 页'
 $('open').href='der267.pdf#page='+n
 $('back').disabled=n==1;$('forward').disabled=n==41
 $('paper').scrollTo(0,0)
}
function manual(n=docPage){pause();document.querySelector('dialog').showModal();showDoc(n)}
$('num').onchange=e=>showDoc(e.target.value)
$('back').onclick=()=>showDoc(docPage-1)
$('forward').onclick=()=>showDoc(docPage+1)
function scale(z){zoom=Math.max(1,Math.min(5,z));$('sheet').style.width=zoom*100+'%';$('less').disabled=zoom===1;$('more').disabled=zoom===5}
$('less').onclick=()=>scale(zoom-.5);$('more').onclick=()=>scale(zoom+.5);$('fit').onclick=()=>scale(1);scale(1)
const label=(x,y,t,size=22,c=ink)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle">${t}</text>`
const line=(d,c,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const dot=(x,y,c=ink,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
function arrow(x,y,a){return `<path transform="translate(${x} ${y}) rotate(${a})" fill="${orange}" d="M9 0L-7 -7V7Z"/>`}
function diode(x,y,a,id,on,dx,dy){
 const c=on?orange:'#737e93'
 return `<g transform="translate(${x} ${y}) rotate(${a})" stroke="${c}" stroke-width="3.5">
 <path d="M-88.4 0H88.4"/><path d="M-15 -17V17L15 0Z" fill="${on?'#ffd183':'#dce2eb'}"/><path d="M15 -19V19"/></g>`+
 (on?arrow(x+dx*0.69,y+dy*0.69,a):'')+label(x-dx*.13+(x<720?-31:31),y+(y<160?-19:34),id,21,on?'#b95400':ink)
}
let previous=''
function draw(sign){
 const m=narrow.matches,key=[sign,reversed,m].join()
 if(key===previous)return
 previous=key
 const pos=sign>0,neg=sign<0,c=sign?orange:'#737e93'
 const board=$('board')
 board.setAttribute('viewBox',m?'0 0 540 506':'0 0 1170 320')
 const plug=`<g transform="${m?'translate(43 -24) scale(.69)':''}">
 <image href="plug.webp" x="38" y="52" width="420" height="210" style="filter:drop-shadow(0px 9px 9px #233d6126);transform-origin:240px 160px;transform:scaleY(${reversed?-1:1})"/>
 <rect x="183" y="261" width="112" height="36" rx="18" fill="#cee1ff"/>
 ${label(239,286,reversed?'反插':'正插',22)}
 ${label(50,136,reversed?'B':'A',22)}${label(50,199,reversed?'A':'B',22)}</g>`
 const wires=m?['M839 -107C922 -107 916 -8 822 -8H617Q564 -8 564 43V160H595','M839 -87C935 -87 920 -20 920 0V105Q920 160 845 160']:['M380 148C490 148 502 102 565 149Q580 160 595 160','M380 171C475 171 502 205 550 193Q580 184 615 184H744Q800 184 845 160']
 if(reversed){
  wires[0]=wires[0].replace('M380 148','M380 171').replace('M839 -107','M839 -87')
  wires[1]=wires[1].replace('M380 171','M380 148').replace('M839 -87','M839 -107')
 }
 const red=reversed?'#1662eb':'#ec3b44',blu=reversed?'#ec3b44':'#1662eb'
 const stem=sign?arrow(862,35,0)+arrow(1000,81,90)+arrow(1000,242,90)+arrow(930,285,180):''
 board.innerHTML=`<g font-family="Arial,Microsoft YaHei,sans-serif" font-weight="600">
 <g transform="${m?'translate(-533 186)':''}">
 ${line(wires[0],red,6)}${line(wires[1],blu,6)}
 ${line('M720 35H1000V285H720',c,4)}${stem}
 <rect x="987" y="125" width="26" height="70" fill="white" stroke="${ink}" stroke-width="3"/>
 ${label(1032,167,'R',22)}
 ${diode(657.5,97.5,-45,'D3',pos,62,-62)}
 ${diode(782.5,97.5,-135,'D2',neg,-62,-62)}
 ${diode(657.5,222.5,-135,'D5',neg,-62,-62)}
 ${diode(782.5,222.5,-45,'D4',pos,62,-62)}
 ${m?line('M920 28V42','white',12)+line('M920 18V55',blu,6):line('M611 184H627','white',12)+line('M604 184H636',blu,6)}
 ${dot(595,160)}${dot(845,160)}${dot(720,35)}${dot(720,285)}
 ${label(m?586:585,138,'A')}${label(862,149,'B')}${label(720,24,'⊕',26)}${label(720,313,'⊖',26)}
 </g>${plug}</g>`
 $('state').textContent=sign?(pos?'A 比 B 电位高，D3 和 D4 导通':'B 比 A 电位高，D2 和 D5 导通'):'过零点，A 和 B 电位相等'
 $('route').textContent=sign?(pos?'A → D3 → 正极 → 电阻 R → 负极 → D4 → B':'B → D2 → 正极 → 电阻 R → 负极 → D5 → A'):'输入和输出都为 0 V，电阻中暂时没有电流。'
 $('reason').textContent=(reversed?'反插后，A、B 对调。':'正插时，上方插脚接 A，下方插脚接 B。')+'红、蓝线区分两个插孔，橙色箭头表示电流。试着在同一相位翻转插头，比较两张图的读数。'
}
function sine(t){return Math.sin(t*Math.PI/180)*(reversed?-1:1)}
function yAt(t,j){return j?122-104*Math.abs(sine(t)):70-52*sine(t)}
function charts(){
 for(let j=0;j<2;j++){
 let svg=$('wave'+j),c=j?orange:blue
 svg.setAttribute('viewBox','0 0 520 170')
 let s=''
 for(let x=0;x<=360;x+=90)s+=line('M'+(65+x*1.2)+' 18v104','#c7d2e5',1)+label(65+x*1.2,144,x+'°',15)
 for(let y of j?[18,122]:[18,70,122])s+=line('M65 '+y+'H497','#c7d2e5',1)+label(40,y+5,y===18?'311':y===70||j?'0':'−311',15)
 let path=''
 for(let x=0;x<=360;x+=2)path+=(x?'L':'M')+(65+x*1.2)+' '+yAt(x,j)
 svg.innerHTML=s+label(13,75,'V',14)+label(281,165,'相位 θ',14)+line(path,c,3)+`<g id="cursor${j}"><path d="M0 18V122" stroke="${c}" stroke-dasharray="4 4"/><circle r="6" fill="${c}" stroke="white" stroke-width="2"/></g>`
 svg.style.cursor='crosshair'
 svg.onclick=e=>{let r=svg.getBoundingClientRect();jump(Math.max(0,Math.min(360,Math.round(((e.clientX-r.left)/r.width*520-65)/1.2))))}
 }
}
function update(){
 let v=311.127*sine(phase)
 if(Math.abs(v)<.05)v=0
 draw(Math.sign(v))
 $('phase').value=phase
 $('vin').value=v.toFixed(1)+' V';$('vout').value=Math.abs(v).toFixed(1)+' V'
 for(let j=0;j<2;j++){
 let g=$('cursor'+j);g.setAttribute('transform','translate('+(65+1.2*phase)+' 0)');g.lastChild.setAttribute('cy',yAt(phase,j))
 }
}
function playback(){
 $('play').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(running?'M5 3h5v18H5zM14 3h5v18h-5z':'M6 3L21 12L6 21Z')+'"/></svg>'
 $('play').ariaLabel=running?'暂停':'播放'
}
function pause(){running=false;playback()}
function jump(x){pause();phase=x;update()}
$('phase').oninput=e=>jump(+e.target.value)
for(let x=0;x<=360;x+=90)$('ticks').innerHTML+='<button onclick="jump('+x+')">'+x+'°</button>'
$('play').onclick=()=>{running=!running;playback()}
$('speed').onclick=()=>{speed=speed===1?2:speed===2?.5:1;$('speed').textContent=speed===1?'慢放':speed===2?'快放':'极慢'}
$('flip').onclick=()=>{pause();reversed=!reversed;charts();update();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('board').querySelector('image').animate([{scale:'1 -1'},{scale:'1 1'}],350)}
$('reset').onclick=()=>{reversed=false;speed=1;$('speed').textContent='慢放';charts();jump(90)}
narrow.onchange=update
function frame(now){if(running){phase=(phase+Math.min(now-last,60)*.03*speed)%360;update()}last=now;requestAnimationFrame(frame)}
charts();update();playback();page(0);requestAnimationFrame(frame)


