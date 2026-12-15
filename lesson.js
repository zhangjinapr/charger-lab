const names=['输入整流','电容滤波','反激变换','稳压限流','手机充电']
let stage=0,cap=true,on=true
function lesson(i){
 stage=i
 $('steps').innerHTML=names.map((n,j)=>`<button class="${i===j?'active':''}" onclick="lesson(${j})">0${j+1}　${n}</button>`).join('')
 $('prev').disabled=!i;$('next').textContent=i===4?'开始测验':'下一步'
 const heading=['先把两个半周变成同一极性','波峰过去后，谁继续供电？','开关一通一断，能量怎样越过绝缘层？','负载变重，电源怎样应对？','5 V 电源怎样给电池充电？']
 const content=[
 `<p>DER-267 的设计输入范围为 85～265 V 交流。RF1 用于故障保护。PCB-A 上的 D2～D5 组成整流桥，每个半周选择一对二极管，给后面的电容充电。</p>
 <label>改变输入有效值　<b id="ac"></b><input type="range" min="85" max="265" value="220" oninput="peak(this.value)"></label><p id="peak"></p><button onclick="page(0)">回到反插实验</button>`,
 `<p>C1 和 C4 各为 4.7 μF。整流电压升到超过电容电压时，桥给电容补充电荷。整流电压下降时，二极管阻止倒流，电容向后级放电，电压缓慢下降。L1 与两只电容还组成 π 型滤波器，抑制开关噪声。</p>
 <button id="cap" onclick="cap=!cap;filterPlot()"></button><svg id="filter" viewBox="0 0 600 246"></svg><p id="hint"></p>
 <p>示意模型把两只电容合成 9.4 μF，假设负载电流恒为 20 mA，忽略电感与管压降。蓝线仍在几百伏附近，还需要降压和隔离。</p>`,
 `<p>U1 内部的 MOSFET 是高速开关。直流母线给初级供电，开关反复通断，使 T1 的磁场不断变化。初级和次级之间没有直接的导线连接，能量通过磁场传递。</p>
 <div class="row"><button id="on" onclick="on=true;fly()">开关闭合</button><button id="off" onclick="on=false;fly()">开关断开</button></div>
 <svg id="fly" viewBox="0 0 620 235"></svg><p id="explain"></p>
 <p>次级肖特基二极管 D1 只允许电流朝输出端流动。C8、C9 平滑脉冲，L3 和 C10 进一步减小纹波。图中将输出滤波简化为一个电容，只画出储能与放能两个主要阶段。</p>`,
 `<p>U1 在关断后从 T1 的反馈绕组取样，借助 R3、R5 估计输出。负载较轻时，跳过一些开关周期就能维持约 5 V。用电需求增加时，控制器允许更多周期传递能量。进入恒流区后，控制器调节开关频率来限制电流。</p>
 <label>改变等效负载电阻　<b id="res"></b><input type="range" min="2" max="20" step=".5" value="10" oninput="loadR(+this.value)"></label><h3 id="meter"></h3><p id="mode"></p><p>这是以 5 V、1 A 为分界的理想恒压／恒流模型，忽略实际公差、线缆补偿及保护细节。图中负载用电阻代替，实际手机会主动调节取电。</p>`,
 `<p>充电器把市电变成低压直流，手机内部的充电管理电路再根据电池电压、温度和电量调节充电电流。手机运行也要消耗功率，只有剩余的一部分能送往电池。</p>
 <label>假设手机从 5 V 接口取电 1 A，调整手机运行功率　<b id="use"></b><input type="range" min="0" max="5" step=".1" value="1" oninput="power(+this.value)"></label>
 <svg id="power" viewBox="0 0 600 84"></svg><p id="budget"></p>
 <p>典型锂离子电池在正常充电阶段会先以近似恒定的电流充电，临近充满时转为保持电压，电流逐渐减小，达到终止条件后停止充电。这是手机端的延伸示例，DER-267 的原理图止于 5 V 输出端。</p>`]
 $('lesson').innerHTML='<h2>'+heading[i]+'</h2>'+content[i]
 ;[()=>peak(220),filterPlot,fly,()=>loadR(10),()=>power(1)][i]()
}
$('prev').onclick=()=>lesson(stage-1)
$('next').onclick=()=>stage===4?page(2):lesson(stage+1)
function peak(v){$('ac').textContent=v+' V';$('peak').textContent='正弦电压的峰值约为 '+v+' × √2 ≈ '+Math.round(v*Math.SQRT2)+' V。理想全波整流只改变负半周的方向，峰值不变。这里的滑块仅用于估算峰值，反插实验固定为 220 V。'}
function filterPlot(){
 let a='',b='',v=311
 for(let i=0;i<=540;i++){let u=311*Math.abs(Math.cos(i*Math.PI/180));v=Math.max(u,v-.02*.01/180/9.4e-6)
 a+=(i?'L':'M')+(i+36)+' '+(155-u*.41);b+=(i?'L':'M')+(i+36)+' '+(155-v*.41)}
 $('filter').innerHTML=line('M36 14V155H576','#8794ab',1)+line(a,orange,3)+(cap?line(b,blue,4):'')+label(140,235,'整流电压',18,orange)+label(425,235,cap?'滤波后电压':'未接电容',18,blue)+label(17,160,'0',15)+label(16,25,'V',15)+[0,10,20,30].map(t=>label(36+18*t,177,t,16)).join('')+label(306,204,'时间 t (ms)',17)
 $('cap').textContent=cap?'移除滤波电容':'接入滤波电容'
 $('hint').textContent=cap?'两次补充电荷之间，电容托住电压。蓝线的小幅起伏叫纹波。':'只剩橙色波形，每隔 10 毫秒就跌到零。'
}
function fly(){
 $('on').classList.toggle('active',on);$('off').classList.toggle('active',!on)
 let p=on?orange:'#9ba6ba',s=on?'#9ba6ba':orange
 $('fly').innerHTML=line('M70 55H266V80'+ 'q-36 10 0 20'.repeat(4)+'V190H188',p)+line('M135 190H70V55',p)+line(on?'M135 190H188':'M135 190L181 165',p)+
 line('M288 73V169M298 73V169',ink,5)+line('M320 80V55H545V190H320V160'+ 'q36 -10 0 -20'.repeat(4),s)+
 line('M460 55V112M440 112H480M440 128H480M460 128V190',orange)+line('M460 55H545V190H460',orange)+
 '<path d="M374 42V68L397 55Z M398 40V70" fill="white" stroke="'+s+'" stroke-width="3"/><rect x="533" y="95" width="24" height="50" fill="white" stroke="#101c3c" stroke-width="3"/>'+
 dot(266,158,ink,4)+dot(320,80,ink,4)+dot(70,120,'white',20)+label(70,117,'+',20)+label(70,136,'−',20)+
 label(165,30,'初级',20)+label(385,30,'次级 D1',20)+label(161,222,'U1',20)+label(293,222,'T1',20)+label(464,222,'电容',19)+label(547,222,'负载',19)+
 (on?arrow(177,55,0)+arrow(106,190,180):arrow(354,55,0)+arrow(381,190,180))+arrow(545,78,90)+arrow(460,on?83:92,on?-90:90)
 $('explain').textContent=on?'闭合储能。初级电流逐渐增大，磁场储能增加。此时次级 D1 反向截止，输出电容暂时给负载供电。':'断开放能。初级开关电流被切断，绕组感应电压反向，D1 正向导通。磁场储存的能量释放到次级，供给负载并补充电容电荷。'
}
function loadR(r){
 let v=Math.min(5,r),i=v/r
 $('res').textContent=r+' Ω'
 $('meter').textContent=v.toFixed(1)+' V　×　'+i.toFixed(2)+' A　≈　'+(v*i).toFixed(2)+' W'
 $('mode').textContent=r>5?'恒压区。由 I = U / R 可知，电阻越小，电流越大。额定 1 A 表示供电能力，负载可以只取其中一部分。':r===5?'恰好达到额定工作点，5 V × 1 A = 5 W。':'恒流区。若仍保持 5 V，电流会超过 1 A。模型把电流限制在 1 A，输出电压随电阻降低。'
}
function power(w){
 $('use').textContent=w.toFixed(1)+' W'
 $('power').innerHTML='<rect width="600" height="22" y="10" fill="'+blue+'"/><rect width="'+120*w+'" height="22" y="10" fill="'+orange+'"/>'+label(130,66,'手机运行 '+w.toFixed(1)+' W',22,'#c45d00')+label(444,66,'剩余 '+(5-w).toFixed(1)+' W',22,blue)
 $('budget').textContent='忽略损耗，最多还有 '+(5-w).toFixed(1)+' W 可用于充电。这也解释了为什么边玩边充，电量可能涨得更慢。'
}
lesson(0)
const questions=[
 ['在 t = 5 ms 时，A 接火线、B 接零线，A 电位较高。保持时间不变，反插后哪两只二极管导通？',['D3 和 D4','D2 和 D5','四只一起导通'],1,'反插后 B 电位较高，电流从 B 经 D2 到正极，经负载和 D5 回到 A。'],
 ['如果输入瞬时电压从 +180 V 变成 −180 V，理想整流桥接电阻时输出是多少？',['−180 V','5 V','+180 V'],2,'输出取输入电压的绝对值，5 V 要等后级变换和稳压后才出现。'],
 ['50 Hz 交流电经过全波整流，每秒出现几个波峰？',['100 个','50 个','25 个'],0,'每个周期的正、负半周各贡献一个波峰。'],
 ['两个整流波峰之间，是什么让母线电压不会迅速跌到零？',['RF1 熔断','C1、C4 放电','四只二极管同时导通'],1,'电容先储存电荷，再向后级放电。'],
 ['反激电源中，初级开关闭合并储能时，谁在给输出负载供电？',['市电直接供电','D1 持续导通','输出电容'],2,'此时 D1 截止，开关断开后次级才接收磁场释放的能量。'],
 ['理想 5 V、1 A 电源接 10 Ω 电阻，输出电流是多少？',['0.5 A','1 A','2 A'],0,'5 V ÷ 10 Ω = 0.5 A，尚未达到限流点。']]
let q=0,score=0
function quiz(){
 const area=$('quiz')
 if(q===questions.length){area.innerHTML=`<h2>答对 ${score} / ${q} 题</h2><p>试着用自己的话解释，为什么反插后蓝线翻转，橙线却没有变化？</p><button class="primary" onclick="q=score=0;quiz()">再测一次</button><button onclick="page(0)">回到实验</button>`;return}
 let [title,opts,ok,why]=questions[q]
 area.innerHTML=`<b>第 ${q+1} / ${questions.length} 题</b><h2>${title}</h2>`+opts.map((o,i)=>`<button class="choice">${'ABC'[i]}　${o}</button>`).join('')+'<div id="feedback" aria-live="polite"></div>'
 all('.choice').forEach((b,i)=>b.onclick=()=>{
 all('.choice').forEach(btn=>btn.disabled=true);all('.choice')[ok].classList.add('good')
 if(i===ok)score++;else b.classList.add('bad')
 $('feedback').innerHTML=`<p>${i===ok?'答对了！':'正确答案是 '+ 'ABC'[ok]+'。'}${why}</p><button class="primary" onclick="q++;quiz()">${q===5?'查看成绩':'下一题'}</button>`
 })
}
quiz()
