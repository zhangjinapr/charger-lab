const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)]
let time=0, polarity=0, reversed=false, running=false, last=0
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
const paper=$('paper'),sheet=$('sheet'),reader=document.querySelector('dialog')
const pageCount=41
let docPage=1,zoom=1
for(let n=1;n<=pageCount;n++)$('num').add(new Option(n+' / '+pageCount,n))
function prepareDocument(){
 if(sheet.childElementCount)return
 for(let n=1;n<=pageCount;n++){
  const frame=document.createElement('div'),img=new Image(),caption=document.createElement('small')
  frame.className='docpage'
  img.width=1530;img.height=1980
  img.alt='DER-267 第 '+n+' 页'
  img.loading='lazy';img.decoding='async'
  caption.textContent='第 '+n+' 页 / 共 41 页'
  img.onerror=()=>{
   if(frame.querySelector('button'))return
   const retry=document.createElement('button')
   retry.textContent='第 '+n+' 页加载失败，点击重试'
   retry.onclick=()=>{retry.remove();img.src='pages/'+n+'.jpg?retry='+Date.now()}
   frame.append(retry)
  }
  img.src='pages/'+n+'.jpg'
  frame.append(img,caption)
  sheet.append(frame)
 }
}
function setPageNumber(n){
 docPage=n;$('num').value=n
 $('open').href='der267.pdf#page='+n
 $('back').disabled=n===1;$('forward').disabled=n===pageCount
}
function syncPage(){
 if(!reader.open||!sheet.firstChild)return
 const stride=sheet.firstChild.getBoundingClientRect().height+14
 const y=paper.scrollTop+Math.min(paper.clientHeight*.35,stride*.48)
 const last=paper.scrollTop+paper.clientHeight>=paper.scrollHeight-2
 const n=last?pageCount:Math.min(pageCount,Math.floor(y/stride)+1)
 if(n!==docPage)setPageNumber(n)
}
paper.addEventListener('scroll',syncPage,{passive:true})
function showDoc(n){
 n=Math.max(1,Math.min(pageCount,Number(n)))
 const frame=sheet.children[n-1]
 frame.firstChild.loading='eager'
 setPageNumber(n)
 paper.scrollTo(0,frame.offsetTop)
}
function manual(n=docPage){
 pause();prepareDocument();reader.showModal()
 showDoc(n);paper.focus({preventScroll:true})
}
$('num').onchange=e=>showDoc(e.target.value)
$('back').onclick=()=>showDoc(docPage-1)
$('forward').onclick=()=>showDoc(docPage+1)
function scale(z){
 const frame=sheet.children[docPage-1]
 const ratio=frame?(paper.scrollTop-frame.offsetTop)/frame.offsetHeight:0
 const center=(paper.scrollLeft+paper.clientWidth/2)/Math.max(1,sheet.offsetWidth)
 zoom=Math.max(1,Math.min(5,z));sheet.style.width=zoom*100+'%'
 $('less').disabled=zoom===1;$('more').disabled=zoom===5
 if(frame)paper.scrollTo(center*sheet.offsetWidth-paper.clientWidth/2,frame.offsetTop+ratio*frame.offsetHeight)
}
$('less').onclick=()=>scale(zoom-.5);$('more').onclick=()=>scale(zoom+.5);$('fit').onclick=()=>scale(1);scale(1)
window.addEventListener('resize',()=>{if(reader.open)showDoc(docPage)})
const label=(x,y,t,size=22,c=ink)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle">${t}</text>`
const line=(d,c,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const dot=(x,y,c=ink,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
function arrow(x,y,a){return `<path transform="translate(${x} ${y}) rotate(${a})" fill="${orange}" d="M9 0L-7 -7V7Z"/>`}
function diode(x,y,a,id,on,dx,dy){
 const c=on?'currentColor':'#737e93'
 return `<g class="${on?'conducting':'blocked'}" data-diode="${id}" transform="translate(${x} ${y}) rotate(${a})" stroke="${c}" stroke-width="3.5">
 <path d="M-88.4 0H88.4"/><path d="M-15 -17V17L15 0Z" fill="${on?'#ffd183':'#dce2eb'}"/><path d="M15 -19V19"/></g>`+
 (on?arrow(x+dx*0.69,y+dy*0.69,a):'')+label(x-dx*.13+(x<720?-31:31),y+(y<160?-19:34),id,21,on?'#b95400':ink)
}
let previous=''
const color=id=>$('pin'+id).value==='L'?'#df3644':$('pin'+id).value==='N'?'#1662eb':'#939fb2'
function draw(sign){
 const m=narrow.matches,key=[sign,reversed,m,$('pinA').value,$('pinB').value].join()
 if(key===previous)return
 previous=key
 const pos=sign>0,neg=sign<0,c=sign?orange:'#737e93'
 const board=$('board')
 board.setAttribute('viewBox',m?'0 0 540 506':'0 0 1170 320')
 const plug=`<g transform="${m?'translate(43 -24) scale(.69)':''}">
 <image href="plug.webp" x="38" y="52" width="420" height="210" style="filter:drop-shadow(0px 9px 9px #233d6126);transform-origin:240px 160px;transform:scaleY(${reversed?-1:1})"/>
 <rect x="183" y="261" width="112" height="36" rx="18" fill="#cee1ff"/>
 ${label(239,286,!polarity?'待设置':reversed?'反插':'正插',22)}
 ${label(50,136,reversed?'B':'A',22,color(reversed?'B':'A'))}${label(50,199,reversed?'A':'B',22,color(reversed?'A':'B'))}</g>`
 const wires=m?['M839 -107C922 -107 916 -8 822 -8H617Q564 -8 564 43V160H595','M839 -87C935 -87 920 -20 920 0V105Q920 160 845 160']:['M380 148C490 148 502 102 565 149Q580 160 595 160','M380 171C475 171 502 205 550 193Q580 184 615 184H744Q800 184 845 160']
 if(reversed){
  wires[0]=wires[0].replace('M380 148','M380 171').replace('M839 -107','M839 -87')
  wires[1]=wires[1].replace('M380 171','M380 148').replace('M839 -87','M839 -107')
 }
 const red=color('A'),blu=color('B')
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
 ${sign?'<path class="current" d="'+(pos?'M595 160':'M845 160')+'L720 35H1000V285H720L'+(pos?'845':'595')+' 160" fill="none" stroke="#c65400" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 24"/>':''}
 ${sign?wires.map((d,i)=>`<path class="wireDots" data-pin="${i?'B':'A'}" data-direction="${i?-sign:sign}" d="${d}" stroke="white" stroke-width="4" stroke-dasharray="0.6 24.4" stroke-linecap="round" fill="none"/>`).join(''):''}
 ${dot(595,160)}${dot(845,160)}${dot(720,35)}${dot(720,285)}
 ${label(m?586:585,138,'A',22,color('A'))}${label(862,149,'B',22,color('B'))}${label(720,24,'⊕',26)}${label(720,313,'⊖',26)}
 </g>${plug}</g>`

 // Use each wire's actual tangent so the arrows follow curved leads on mobile too.
 const bridge=board.querySelector('.current')
 if(bridge){
  const length=bridge.getTotalLength()
  for(const lead of board.querySelectorAll('.wireDots')){
   const forward=lead.dataset.direction==='1'
   const len=lead.getTotalLength()
   lead.dataset.offset=forward?len:-(length+len-0.6)
   const fraction=m?(lead.dataset.pin==='A'?.77:.64):(lead.dataset.pin==='A'?.60:.68)
   const a=lead.getPointAtLength(len*fraction),b=lead.getPointAtLength(len*fraction+1)
   const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+(forward?0:180)
   lead.insertAdjacentHTML('afterend',`<path transform="translate(${a.x} ${a.y}) rotate(${angle})" d="M10 0L-7 -8V8Z" stroke="white" stroke-width="1" fill="${color(lead.dataset.pin)}"/>`)
  }
 }

}
function sine(t){return Math.sin(t*Math.PI/10)*polarity}
function yAt(t,j){return j?122-104*Math.abs(sine(t)):70-52*sine(t)}
const points=[0,5,10,15,20]
function snapTime(e){
 if(e.shiftKey)return
 const target=Math.round(time/5)*5
 if(Math.abs(time-target)<=0.35001)jump(target)
}
function pointName(t){
 if(t%10===0)return '过零'
 return sine(t)>0?'正峰':'负峰'
}
function bindCursor(svg,j){
 svg.setAttribute('tabindex','0')
 svg.setAttribute('role','slider')
 svg.setAttribute('aria-label',(j?'整流后':'输入')+'电压时间游标，左右键微调，Shift 加左右键选择关键点')
 svg.setAttribute('aria-valuemin',0)
 svg.setAttribute('aria-valuemax',20)
 function seek(e){
  const rect=svg.getBoundingClientRect()
  const x=(e.clientX-rect.left)/rect.width*520
  const t=Math.min(20,Math.max(0,(x-65)/21.6))
  jump(Math.round(t*100)/100)
 }
 svg.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  svg.setPointerCapture(e.pointerId)
  const marker=e.target.closest('[data-peak]')
  if(marker)jump(+marker.dataset.peak)
  else seek(e)
 }
 svg.onpointermove=e=>{
  if(e.isPrimary && svg.hasPointerCapture(e.pointerId))seek(e)
 }
 svg.onpointerup=e=>{
  if(!svg.hasPointerCapture(e.pointerId))return
  svg.releasePointerCapture(e.pointerId)
  snapTime(e)
 }
 svg.onkeydown=e=>{
  const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
  if(!dir&&!['Home','End'].includes(e.key))return
  e.preventDefault()
  const next=dir?(e.shiftKey?(dir>0?Math.floor(time/5)+1:Math.ceil(time/5)-1)*5:Math.round(time*100+dir)/100):e.key==='Home'?0:20
  jump(Math.min(20,Math.max(0,next)))
 }
}
function charts(){
 for(let j=0;j<2;j++){
 let svg=$('wave'+j),c=j?orange:blue
 svg.setAttribute('viewBox','0 0 520 170')
 let s=''
 for(let x=0;x<=20;x+=5)s+=line('M'+(65+x*21.6)+' 18v104','#c7d2e5',1)+label(65+x*21.6,144,x,15)
 for(let y of j?[18,122]:[18,70,122])s+=line('M65 '+y+'H497','#c7d2e5',1)+label(40,y+5,y===18?'311':y===70||j?'0':'−311',15)
 let path=''
 for(let x=0;x<=20;x+=0.125)path+=(x?'L':'M')+(65+x*21.6)+' '+yAt(x,j)
 const marks=[5,10,15].map(t=>{
  const x=65+t*21.6,y=yAt(t,j)
  const text=j?(t===10?'最小值':'最大值'):pointName(t)
  return dot(x,y,c,5)+dot(x,y,'white',3)+'<g data-peak="'+t+'">'+label(x+(t===10?46:56),y+(t===10?-3:5),text,15,c)+'</g>'
 }).join('')
 svg.innerHTML=s+label(13,75,'V',14)+label(281,165,'时间 t (ms)',14)+line(path,c,3)+marks+
 `<g id="cursor${j}"><path d="M0 10V128" stroke="${c}" stroke-width="2.3" stroke-dasharray="5 4"/><circle r="7" fill="${c}" stroke="white" stroke-width="2"/></g>`
 bindCursor(svg,j)
 }
}
// Remember the last conducting pair even when the cursor lands exactly on zero.
let lastSign=0, flashTimer=0, previousTime=0, warnedAt=null
function clearFlash(){
 clearTimeout(flashTimer)
 $('board').classList.remove('switched','approaching')
}
function pulse(kind){
 clearFlash()
 $('board').classList.add(kind)
 flashTimer=setTimeout(clearFlash,1350)
}
function trackPath(sign){
 const before=previousTime
 previousTime=time
 if(!sign){
  clearFlash()
  warnedAt=null
  return
 }
 const changed=lastSign && sign!==lastSign
 lastSign=sign
 if(changed){
  warnedAt=null
  pulse('switched')
  return
 }
 if(time===before)return
 // Predict the next zero along the direction of playback or manual dragging.
 const dir=running?1:Math.sign(time-before)
 const target=10*(dir>0?Math.ceil(time/10):Math.floor(time/10))
 const distance=Math.abs(target-time)
 const lead=running?1.16:2.2
 if(distance>lead){
  if($('board').classList.contains('approaching'))clearFlash()
  warnedAt=null
 }else if(warnedAt!==target){
  warnedAt=target
  pulse('approaching')
 }
}
function update(){
 let v=311.127*sine(time)
 if(Math.abs(v)<.05)v=0
 draw(Math.sign(v))
 trackPath(Math.sign(v))
 const current=$('board').querySelector('.current')
 if(current){
  current.style.strokeDashoffset=-time*27
  for(const lead of $('board').querySelectorAll('.wireDots')){
   lead.style.strokeDashoffset=Number(lead.dataset.offset)-time*27*Number(lead.dataset.direction)
  }
 }
 const t=time.toFixed(2)
 $('readTime').textContent='t = '+t+' ms'
 const name=points.includes(time)?pointName(time)+' · |U| 最大 · ':''
 $('snapshot').textContent=v===0?'过零点 · |U| 最小 · 电流为零':name+(v>0?'D3、D4 导通':'D2、D5 导通')
 for(const btn of $('ticks').children)btn.classList.toggle('selected',Number(btn.dataset.t)===time)
 $('time').value=time
 $('clock').textContent='t = '+time.toFixed(2)+' ms'
 if(!polarity){
  $('vin').value=$('vout').value='— V'
  for(let j=0;j<2;j++)$('cursor'+j).style.display='none'
  return
 }
 for(let j=0;j<2;j++)$('cursor'+j).style.display=''
 $('vin').value=v.toFixed(1)+' V';$('vout').value=Math.abs(v).toFixed(1)+' V'
 for(let j=0;j<2;j++){
 $('wave'+j).setAttribute('aria-valuenow',t)
 $('wave'+j).setAttribute('aria-valuetext',t+' 毫秒，'+(j?Math.abs(v):v).toFixed(1)+' 伏')
 let g=$('cursor'+j);g.setAttribute('transform','translate('+(65+21.6*time)+' 0)');g.lastChild.setAttribute('cy',yAt(time,j))
 }
}
function playback(){
 $('board').classList.toggle('moving',running)
 $('play').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(running?'M5 3h5v18H5zM14 3h5v18h-5z':'M6 3L21 12L6 21Z')+'"/></svg>'
 $('play').ariaLabel=running?'暂停':'播放'
}
function pause(){running=false;playback()}
function jump(x){if(!polarity)return;if(running)pause();time=x;update()}
$('time').oninput=e=>jump(+e.target.value)
$('time').onpointerup=e=>{if(!running)snapTime(e)}
for(const x of points){
 const btn=document.createElement('button')
 btn.dataset.t=x
 btn.innerHTML='<span>'+x+' ms</span><small></small>'
 btn.onclick=()=>jump(x)
 $('ticks').append(btn)
}
$('play').onclick=()=>{running=!running;playback()}
$('flip').onclick=()=>{pause();reversed=!reversed;const a=$('pinA'),b=$('pinB');[a.value,b.value]=[b.value,a.value];configure(true);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('board').querySelector('image').animate([{scale:'1 -1'},{scale:'1 1'}],350)}
function configure(flip=false,autoplay=true){
 const a=$('pinA').value,b=$('pinB').value
 polarity=a&&b&&a!==b?(a==='L'?1:-1):0
 if(!flip){lastSign=0;previousTime=0;warnedAt=null;clearFlash();time=0;reversed=false;running=autoplay && !!polarity}
 $('tip').textContent=polarity?'红色为火线，蓝色为零线':a&&b?'两端不能同为'+(a==='L'?'火线':'零线')+'，请重新选择':'一端选火线，另一端选零线'
 $('tip').classList.toggle('invalid',!!(a&&b&&!polarity))
 for(const pin of ['A','B']){
  const select=$('pin'+pin)
  select.dataset.wire=select.value
  select.closest('label').style.color=color(pin)
 }
 all('#flip,#play,#time,#ticks button,button[onclick^="jump"]').forEach(b=>b.disabled=!polarity)
 for(const btn of $('ticks').children)btn.lastChild.textContent=pointName(+btn.dataset.t)+(+btn.dataset.t%10===0?'·最小':'·最大')
 charts();playback();update()
}
$('pinA').onchange=$('pinB').onchange=({target})=>{
 const other=$(target.id==='pinA'?'pinB':'pinA')
 other.value=target.value==='L'?'N':'L'
 configure()
}
$('reset').onclick=()=>{$('pinA').value='L';$('pinB').value='N';configure(false,false)}
narrow.onchange=update
let fraction=0
function frame(now){
 if(running){
  const next=time+fraction+Math.min(now-last,60)/1200
  const rounded=Math.round(next*100)/100
  fraction=next-rounded
  time=rounded>=20?0:rounded
  update()
 }else fraction=0
 last=now
 requestAnimationFrame(frame)
}
page(0);$('reset').click();requestAnimationFrame(frame)





