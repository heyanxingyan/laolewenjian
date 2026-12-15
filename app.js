const $=s=>document.querySelector(s), main=$('main'),key='compass-1'
let db={s:null,h:[]},current,limit=10
function warning(){$('#status').innerText='存储不可用，刷新可能丢失记录'}
try{db=JSON.parse(localStorage.getItem(key))||db}catch{warning()}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{warning()}}
function show(html,page=-1){main.innerHTML=html;document.querySelectorAll('nav button').forEach((b,i)=>b.className=i===page?'on':'');scrollTo(0,0)}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function compass(){
return '<svg aria-hidden="true" viewBox="-265 -265 530 530" fill="none" stroke="#244a50"><g opacity=".38"><path d="M-257 0H257 M0 -257V257" stroke-dasharray="3 4"/>'+[56,110,165,218,237].map(r=>'<circle r="'+r+'"/>').join('')+'</g>'+
seq(180,i=>'<path transform="rotate('+i*2+')" opacity=".7" d="M0 -237V-'+(i%5?232:219)+'"/>')+
'<g stroke="#236362" stroke-width=".8" opacity=".68">'+seq(58,i=>'<ellipse rx="191" ry="'+(46+i*1.95)+'" transform="rotate('+(i*2.4-68)+') translate(0 '+(25*Math.sin(i/10))+')"/>')+'</g>'+
'<g transform="rotate(34)" stroke="none"><path d="M0 -222L25 0H-25Z" fill="#d65134"/><path d="M0 -222L25 0H0Z" fill="#a53220"/><path d="M0 222L25 0H-25Z" fill="#183741"/><path d="M0 222L-25 0H0Z" fill="#34666a"/><circle r="14" fill="#f8f7f1"/><circle r="7" fill="#142e36"/></g><circle cx="-165" cy="0" r="6" fill="#142e36"/><circle cx="175" cy="130" r="7" stroke="none" fill="#c0472f"/><g stroke="none" fill="#25424a" text-anchor="middle" font-family="Georgia" font-size="16">'+seq(4,i=>'<text transform="rotate('+90*i+')" y="-246">'+'NESW'[i]+'</text>')+'</g></svg>'}
function home(){
show(`<section class="hero"><div><div class="eyebrow">Ideology Compass</div><h1>思想坐标</h1><p>一份关于经济、权力与日常生活的问卷。答完后，可以逐项对照自己和不同流派的分歧。</p><div class="stats"><div><b>100</b><small>思想流派</small></div><div><b>20</b><small>观察维度</small></div><div><b>50–70</b><small>自适应题目</small></div></div><div class="tools"><button class="primary" onclick="start()">${db.s?'继续第 '+(db.s.pos+1)+' 题':'开始测试'}</button>${db.s?'<button onclick="reset()">重新开始</button>':'<small>预计 8–12 分钟</small>'}</div></div><div class="art">${compass()}</div></section>`)}
function reset(){if(confirm('放弃当前进度并重新开始？')){db.s=null;start()}}
function start(){db.s??={pos:0,ids:base(),a:{}};save();ask()}
function ask(){
let s=db.s,i=s.pos,id=s.ids[i],v=s.a[id],o=options(id),m=multi(id)
show(`<section class="sheet"><div class="row"><b>${i<40?'基础题 · '+(i+1)+' / 40':'追加题 · '+(i-39)+' / 最多 30'}</b><button class="muted" onclick="home()">保存退出</button></div><div class="track"><i style="width:${(i<40?(i+1)/40:(i-39)/30)*100}%"></i></div><p class="muted">${i<40?'基础题后将追加 10–30 题':'根据你的回答，进一步区分相近观点'}</p><h2>${question(id)}</h2><details><summary>概念解释</summary>${axes[id%20][3]}</details><div class="answer">${o?'<small>'+(m?'可多选':'请选择一项')+'</small>'+seq(o.length,j=>'<button class="pick" onclick="choose('+j+')">'+o[j]+'</button>'):'<div class="big" id="val"></div><input aria-label="认同程度" type="range" class="range" min="0" max="10" value="'+(v??5)+'" oninput="set(+this.value)" onclick="set(+this.value)"><div class="row muted"><span>0 完全反对</span><button onclick="set(5)">5 中立</button><span>10 完全赞同</span></div>'}</div><button id="skip" class="pick" onclick="set(null)">不了解 ／ 无法判断</button><div class="row" style="margin-top:26px"><button ${i?'':'disabled'} onclick="db.s.pos--;save();ask()">上一题</button><button class="primary" id="go" onclick="advance()">下一题</button></div></section>`);paint()}
function paint(){let s=db.s,id=s.ids[s.pos],v=s.a[id],o=options(id)
if(!o){$('#val').innerHTML=v==null?'<small>滑动选择分数</small>':v+' <small>/ 10</small>';$('.range').value=v??5}
document.querySelectorAll('.pick').forEach((b,i)=>{let yes=b.id==='skip'?v===null:Array.isArray(v)?v.includes(i):v===i*10/(o.length-1);b.classList.toggle('picked',yes);b.setAttribute('aria-pressed',yes)})
$('#go').disabled=v===undefined;$('#go').textContent=s.pos===s.ids.length-1&&s.ids.length>=50&&nextProbe(s)==null?'查看结果':'下一题'}
function set(v){let s=db.s,id=s.ids[s.pos]
if(JSON.stringify(s.a[id])!==JSON.stringify(v)){
 s.a[id]=v
 for(let k of s.ids.splice(Math.max(40,s.pos+1)))delete s.a[k]
 save()}paint()}
function choose(i){let s=db.s,id=s.ids[s.pos],a=s.a[id]||[]
if(!multi(id))return set(i*10/(options(id).length-1))
let b=a.includes(i)?a.filter(x=>x!==i):[...a,i];set(b.length?b:undefined)}
function advance(){let s=db.s
if(s.pos===s.ids.length-1){let id=nextProbe(s)
 if(id===null){s.date=Date.now();db.h.unshift(s);db.s=null;save();result(0);return}
 s.ids.push(id)}
s.pos++;save();ask()}
function info(){show(`<section class="sheet"><div class="eyebrow">问卷与计分</div><h2>测试说明</h2><p>40 道基础题每个维度各有两道方向相反的陈述。随后从备选题里追加 10–30 道，优先覆盖相近流派分歧大、答案较少或前后差异大的维度。修改旧答案会重选后续追加题。</p>
<h3>如何作答</h3><p>按你的真实倾向选择，5 分表示中立。不了解就选跳过，不计入均值。正反题统一方向后取平均。单选依顺序计 0、5、10 分。地方自治多选每项 2.5 分，城市发展多选取所选项分值（0、3、7、10）的均值。</p>
<h3>怎样读百分比</h3><p>每个流派以若干核心维度的参考分表示。契合度 = 100 − 10 × 已答维度与参考分的平均绝对差。覆盖不足四分之三时不排名。相对占比按有效流派契合度的四次方归一化，突出靠前结果。它受流派数量和分类方式影响，不代表身份概率。舍入后总数可能略有差异。</p>
<p>这是观点探索工具，未经心理测量验证。流派之间有重叠，内部也有分支。相近分数可视为并列，单一议题相似不代表认同整个理论或历史实践。</p>
<details><summary>查看流派参考分与全部维度</summary>${axes.map(([a,l,h])=>'<p>'+a+' · 0 '+l+' / 10 '+h+'</p>').join('')}${profiles.map(r=>'<p><b>'+r.name+'</b><br>'+r.points.map(([i,x])=>axes[i][0]+' '+x.toFixed(1)).join(' · ')+'</p>').join('')}</details>
<h3>本地隐私</h3><p>页面不发送答案，不接入第三方分析或在线 AI。此浏览器会明文保存进度和历史，同一浏览器的其他使用者也能查看。可在历史记录里全部清除。私密模式或清理浏览器可能导致记录丢失。</p><button class="primary" onclick="start()">${db.s?'继续测试':'开始测试'}</button></section>`,0)}
const date=s=>new Date(s.date).toLocaleString('zh-CN',{hour12:false})
const fit=r=>r.fit==null?'不足':r.fit.toFixed(1)+'%'
function analyze({values,ranked,bins}){
 let order=values.map((v,i)=>i).filter(i=>values[i]!=null).sort((a,b)=>Math.abs(values[b]-5)-Math.abs(values[a]-5))
 let strong=order.filter(i=>Math.abs(values[i]-5)>=2)
 let lines=[strong.length?'你最明确的倾向是'+strong.slice(0,4).map(i=>axes[i][values[i]>5?2:1]).join('、')+'。':'目前的回答没有显示出明显偏向。']
 if(values[0]>=7&&values[1]!=null&&values[1]<=3)lines.push('你倾向社会共有，同时愿意让价格协调生产。')
 if(values[2]>=7&&values[6]>=7)lines.push('你希望工作场所和地方社区都能掌握更多决定权。')
 if(values[14]>=7&&values[15]>=7)lines.push('你愿意给发展设定生态边界，也看好技术创新。')
 if(values[7]>=7&&values[16]>=7)lines.push('你同时重视直接参与和专家判断，可以再想想两者意见冲突时由谁决定。')
 let diff=order.filter(i=>Math.max(...bins[i])-Math.min(...bins[i])>5)
 if(diff.length)lines.push('在'+diff.slice(0,3).map(i=>axes[i][0]).join('、')+'上，你的选择随情境变化较大。')
 if(order.length<15)lines.push('有效回答较少，当前排名可能片面。')
 return lines.join('')
}
function explain(r){
 let point=([i,x])=>axes[i][0]+'偏向'+axes[i][x>=5?2:1]
 let agree=r.dif.filter(d=>d[2]<=2),dis=r.dif.filter(d=>d[2]>2)
 return r.note+'。本模型侧重'+r.points.slice(0,3).map(([i,x])=>axes[i][x>=5?2:1]).join('、')+'。'+(agree.length?'相近处在于'+agree.slice(0,2).map(point).join('，')+'。':'没有非常接近的单项。')+(dis.length?'差异最大的是'+axes[dis.at(-1)[0]][0]+'，你的得分为 '+current.values[dis.at(-1)[0]].toFixed(1)+'，参考分为 '+dis.at(-1)[1].toFixed(1)+'。':'已答维度都比较接近。')
}
function result(index){
 let s=db.h[index];current=score(s);limit=10
 let top=current.ranked.filter(r=>r.fit!=null).slice(0,3)
 show(`<section class="sheet"><div class="eyebrow">测试报告</div><h2>${top.length?'你的思想坐标':'有效回答不足'}</h2><small>${date(s)} · 已覆盖 ${current.values.filter(x=>x!=null).length} / 20 个维度</small><p>${analyze(current)}</p>
 ${top.map((r,i)=>'<div class="panel"><div class="row"><h3>'+(i+1)+' · '+r.name+'</h3><b>'+fit(r)+'</b></div><p>'+explain(r)+'</p></div>').join('')}
 <div class="tools"><button class="primary" onclick="poster()">保存结果长图</button><button class="outline" onclick="records()">历史记录</button><button onclick="home()">返回首页</button></div>
 <h2>流派排名</h2><p class="hint">契合度独立计算，占比在全部可评分流派间归一化。两列都不代表身份概率。点击流派查看分项。</p>
 <input type="search" id="search" placeholder="搜索全部 100 种流派" aria-label="搜索流派" oninput="list()"><div id="list"></div><button id="expand" onclick="limit=limit===10?100:10;list();if(limit===10)$('#search').scrollIntoView()"></button>
 <details><summary>查看我的 20 项分数</summary>${axes.map(([a,l,h],i)=>'<p>'+a+' · '+(current.values[i]?.toFixed(1)??'未回答')+'<br><small>0 '+l+' / 10 '+h+'</small></p>').join('')}</details></section>`);list()}
function list(){
 let q=$('#search').value.trim(),rs=current.ranked.filter(r=>r.name.includes(q)).slice(0,q?100:limit)
 $('#list').innerHTML='<div class="item grid muted"><span>流派</span><span>契合度</span><span>占比</span></div>'+ (rs.map(r=>'<details class="item"><summary class="grid"><span>'+(r.fit==null?'—':current.ranked.indexOf(r)+1)+' · '+r.name+'<div class="track"><i style="width:'+(r.fit||0)+'%"></i></div></span><b>'+fit(r)+'</b><span>'+(r.fit==null?'—':r.share.toFixed(2)+'%')+'</span></summary><small>我的分数 / 流派参考分</small>'+r.points.map(([i,x])=>'<div class="row">'+axes[i][0]+'<span>'+(current.values[i]?.toFixed(1)??'未知')+' / '+x.toFixed(1)+'</span></div>').join('')+'</details>').join('')||'<p>没有匹配的流派</p>')
 $('#expand').hidden=!!q;$('#expand').textContent=limit===10?'展开全部 100 种流派':'收起排名'
}
function records(){
 show(`<section class="sheet"><div class="eyebrow">本地存档</div><h2>历史记录</h2><small>仅在当前浏览器可见 · 选择记录回看报告</small>
 ${db.h.length>1?'<h3>两次测试对比</h3><div class="tools">'+seq(2,i=>'<select aria-label="记录 '+(i+1)+'" onchange="compare()">'+db.h.map((s,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>第 '+(db.h.length-j)+' 次 · '+date(s)+'</option>').join('')+'</select>')+'</div><div id="compare"></div>':''}
 ${db.h.map((s,i)=>{let r=score(s).ranked[0];return '<button class="item history" onclick="result('+i+')"><b>第 '+(db.h.length-i)+' 次 · '+(r.fit==null?'回答不足':r.name+' '+fit(r))+'</b><small>'+date(s)+'</small></button>'}).join('')||'<p>还没有完成的测试。</p>'}
 <div class="tools"><button onclick="home()">返回首页</button>${db.h.length||db.s?'<button class="warn" onclick="clearAll()">清除记录与进度</button>':''}</div></section>`,1);if(db.h.length>1)compare()}
function compare(){
 let [a,b]=Array.from(document.querySelectorAll('select'),e=>score(db.h[e.value]))
 $('#compare').innerHTML='<div class="panel"><div class="grid muted"><span>维度</span><span>第一项</span><span>第二项</span></div>'+axes.map(([n],i)=>'<div class="grid"><span>'+n+'</span><b>'+(a.values[i]?.toFixed(1)??'—')+'</b><b>'+(b.values[i]?.toFixed(1)??'—')+'</b></div>').join('')+'</div>'
}
function clearAll(){if(confirm('永久清除当前浏览器中所有测试记录和进度？')){db={h:[],s:null};current=null;save();$('dialog img').removeAttribute('src');$('dialog a').removeAttribute('href');records()}}
function poster(){
 const c=document.createElement('canvas');c.width=1000;c.height=3800
 const g=c.getContext('2d');g.fillStyle='#f8f7f1';g.fillRect(0,0,1000,c.height);let y=95
 function write(str,size=32,col='#142e36',x=65){g.font=size+'px sans-serif';g.fillStyle=col;g.fillText(str,x,y)}
 function wrap(str){let l='';g.font='31px sans-serif';for(let ch of str){if(g.measureText(l+ch).width>850){write(l,31);l='';y+=49}l+=ch}write(l,31);y+=77}
 write('思想坐标   /   IDEOLOGY COMPASS',46);y+=85;wrap(analyze(current))
 current.ranked.slice(0,3).filter(r=>r.fit!=null).forEach(r=>{write(r.name+'   '+fit(r),39,'#b14632');y+=60;wrap(explain(r))})
 write('流派排名',33);write('契合度',29,'#34666a',630);write('相对占比',29,'#34666a',790);y+=79
 current.ranked.slice(0,10).forEach((r,i)=>{write((i+1)+'  '+r.name);write(fit(r),30,'#34666a',630);write(r.fit==null?'—':r.share.toFixed(2)+'%',30,'#34666a',790);y+=21;g.fillStyle='#46827c';g.fillRect(65,y,(r.fit||0)*8.6,6);y+=64})
 write('本报告仅供自我探索，百分比不代表身份概率。',26)
 let out=document.createElement('canvas');out.width=1000;out.height=y+65;out.getContext('2d').drawImage(c,0,0)
 $('dialog a').href=$('dialog img').src=out.toDataURL();$('dialog').showModal()
}
home()
