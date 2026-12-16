const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Q=[ // [set, question, options, correctIndex, optionalImage]  set: 1 easy, 2 medium, 3 hard, 4 insane
[1,"What is Shinchan's full name?",["Shinnosuke Nohara","Shinji Nohara","Shintaro Nohara","Shinichi Nohara"],0],
[1,"What is the name of Shinchan's younger sister?",["Musae","Himawari","Nene","Ai"],1],
[1,"What is the name of Shinchan's dog?",["Pochi","Kuro","Shiro","Momo"],2],
[1,"What is the name of Shinchan's mother?",["Midori","Nanako","Yoshinaga","Misae"],3],
[1,"What is the name of Shinchan's kindergarten?",["Futaba Kindergarten","Sakura Kindergarten","Sunshine Kindergarten","Kasukabe Kindergarten"],0],
[2,"What is Shinchan's favourite superhero?",["Masked Rider","Action Kamen","Ultra Hero","Power Ranger"],1],
[2,"Identify the character shown below.",["Shinko","Ai Suotome","Nanako Ohara","Nene Sakurada"],0,"images/q7.jpeg"],
[2,"Which of these is NOT one of Shinchan's regular kindergarten friends?",["Hattori","Kazama","Nene","Bo-chan"],0],
[2,"What is the name of Shinchan's father?",["Ginnosuke","Hiroshi","Yoshiji","Tatsuya"],1],
[2,"What is the name of the girl Shinchan has a crush on?",["Ai Suotome","Nene Sakurada","Nanako Ohara","Midori Yoshinaga"],2],
[3,"What is the name of Shinchan's kindergarten class?",["Sunflower Class","Rose Class","Tulip Class","Sakura Class"],0],
[3,"What is the name of Nene's mother?",["Yukiko Kazama","Satoko Sakurada","Michiko Sato","Harumi Takakura"],1],
[3,"What is the name of the rich girl who joins Shinchan's kindergarten?",["Ai Suotome","Nanako Ohara","Nene Sakurada","Midori Yoshinaga"],0],
[3,"What is the name of Misae's younger sister?",["Masae Koyama","Midori Koyama","Musae Koyama","Satoko Koyama"],2],
[3,"What is the name of Shinchan's paternal grandfather?",["Yoshiji Nohara","Ginnosuke Nohara","Hiroshi Nohara","Shiro Nohara"],1],
[4,"Identify the Shinchan movie from the antagonist shown in the image. In this movie, Shinchan's future wife is also introduced.",["Bungle in the Jungle","Villain aur Dulhan","The Legend of Buri Buri 3 Minutes Charge","The Adult Empire Strikes Back"],1,"images/q16.jpeg"],
[4,"What is the name of Kazama's mother?",["Yukiko Kazama","Satoko Sakurada","Michiko Sato","Harumi Takakura"],0],
[4,"Which of these fictional characters are associated with Shinchan's favourite entertainment?",["Action Kamen","Buriburizaemon","Kantam Robo","All of the above"],3],
[4,"How much did Misae pay to buy Shiro?",["¥1,000","¥2,000","¥3,000","¥4,000"],-1],
[4,"In the Horror Bus episode, which of Shinchan's friends was with him on the bus?",["Bo-chan","Kazama","Masao","Nene"],0]
];
const MIX={1:3,2:4,3:2,4:1}; // questions drawn from each set
function pickQuestions(){
  let chosen=[];
  for(const k in MIX)chosen=chosen.concat(shuffle(Q.filter(q=>q[0]==k)).slice(0,MIX[k]));
  return shuffle(chosen).map(q=>{
    const keep=q[2].some(o=>/above/i.test(o)); // never shuffle "All/None of the above"
    const c=q[2][q[3]],o=keep?q[2]:shuffle(q[2]); // index -1 = correct answer is to pick nothing
    return{t:q[1],o,a:o.indexOf(c),img:q[4]||''};
  });
}
const TITLES=[[10,"Nohara Family Legend"],[9,"Action Kamen Master"],[7,"Futaba Kindergarten Star"],[5,"Chocobi Snacker"],[3,"Kasukabe Rookie"],[0,"Go Rewatch Shinchan!"]];
const titleFor=s=>TITLES.find(t=>s>=t[0])[1];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// GIF with emoji fallback (put files in /images)
function mountGifs(root=document){root.querySelectorAll('[data-gif]').forEach(el=>{
  const img=new Image();img.className='gif';img.alt='';img.src='images/'+el.dataset.gif+'.gif';
  img.onerror=()=>{el.innerHTML='<span class="emo">'+el.dataset.emo+'</span>'};
  el.innerHTML='';el.appendChild(img);});}
mountGifs();
$('bgv').onerror=()=>$('bgv').remove();

// Sound: music + small effects
const bgm=$('bgm');let muted=false;
$('mute').onclick=()=>{muted=!muted;bgm.muted=muted;$('mute').textContent=muted?'🔇':'🔊'};
let ac;function tone(freqs,dur=.12,type='sine'){if(muted)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();
 freqs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;o.connect(g);g.connect(ac.destination);
 const t=ac.currentTime+i*dur;g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.start(t);o.stop(t+dur)})}catch(e){}}
const sfx={ok:()=>tone([660,880]),bad:()=>tone([200,150],.18,'sawtooth'),win:()=>tone([523,659,784,1047],.14),lose:()=>tone([330,262,220],.18)};

const show=id=>{['s-start','s-name','s-quiz','s-res','s-admin'].forEach(s=>$(s).classList.toggle('hide',s!==id));window.scrollTo(0,0)};

// Start
const bgv=$('bgv');
function startBoth(){bgm.currentTime=0;bgv.currentTime=0;bgm.play().catch(()=>{});bgv.play().catch(()=>{})}
// loop both together so audio and video never drift apart
bgm.addEventListener('ended',startBoth);bgv.addEventListener('ended',startBoth);
$('go').onclick=()=>{bgm.volume=.5;startBoth();$('mute').classList.remove('hide');show('s-name');$('name').focus()};

// Quiz state
let qs,idx,score,total,timer,left,startT,pname;
$('begin').onclick=()=>{
  pname=$('name').value.trim().replace(/\s+/g,' ');
  if(pname.length<2){$('nerr').textContent='Please enter at least 2 characters.';return}
  $('nerr').textContent='';qs=pickQuestions();
  idx=0;score=0;total=0;show('s-quiz');ask();
};
$('skip').onclick=()=>pick(-1,null,'skip');
$('name').addEventListener('keydown',e=>{if(e.key==='Enter')$('begin').click()});
function ask(){
  const q=qs[idx];$('qn').textContent='Question '+(idx+1)+'/10';$('qt').textContent=q.t;
  const qi=$('qimg');qi.innerHTML='';
  if(q.img){const im=new Image();im.className='qimg';im.alt='Question image';im.src=q.img;
    im.onerror=()=>{qi.innerHTML='<div class="qph">🖼️ Image goes here<br><small>'+q.img+'</small></div>'};qi.appendChild(im)}
  $('opts').innerHTML='';q.o.forEach((t,i)=>{const b=document.createElement('button');b.className='opt';b.textContent=t;b.onclick=()=>pick(i,b);$('opts').appendChild(b)});
  $('skip').disabled=false;left=15;startT=Date.now();tick(true);clearInterval(timer);timer=setInterval(()=>{left--;tick();if(left<=0){clearInterval(timer);pick(-1)}},1000);
}
function tick(reset){$('tm').textContent='⏱ '+Math.max(left,0)+'s';const f=$('fill');
  if(reset){f.style.transition='none';f.style.width='100%';f.style.background='var(--ok)';void f.offsetWidth;f.style.transition='width 1s linear,background .3s'}
  f.style.width=(Math.max(left,0)/15*100)+'%';if(left<=5)f.style.background='var(--bad)'}
function pick(i,btn,why){
  clearInterval(timer);total+=Math.min(15,(Date.now()-startT)/1000);
  document.querySelectorAll('.opt').forEach(b=>b.disabled=true);$('skip').disabled=true;
  if(i===qs[idx].a){score++;if(btn){btn.classList.add('right');btn.textContent='✔ '+btn.textContent}else $('tm').textContent='✔ Correct!';sfx.ok()}
  else{if(btn){btn.classList.add('wrong');btn.textContent='✘ '+btn.textContent}else $('tm').textContent=why==='skip'?'⏭ Skipped':"⏱ Time's up!";sfx.bad()}
  setTimeout(()=>{idx++;idx<10?ask():finish()},1100);
}
async function finish(){
  total=Math.round(total*10)/10;const t=titleFor(score);
  show('s-res');$('rscore').textContent=score+'/10';$('rtitle').textContent=t;
  $('rinfo').textContent=pname+', you took '+total+' seconds.';
  const good=score>=7;$('rgif').innerHTML='<div data-gif="'+(good?'happy':'sad')+'" data-emo="'+(good?'🎉':'😢')+'"></div>';mountGifs($('rgif'));
  good?sfx.win():sfx.lose();
  $('lb').innerHTML='<tr><td>Loading…</td></tr>';
  let saveErr='';
  try{const r=await fetch('/api/score',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:pname,score,time:total})});
   if(!r.ok)saveErr=await apiError(r)}catch(e){saveErr='Could not reach the server.'}
  loadLB(saveErr);
}
async function apiError(r){
  let code='';try{code=(await r.json()).error||''}catch(e){}
  if(r.status===404)return 'API not found: make sure the api/score.js file was uploaded to GitHub inside the api folder.';
  if(code==='DB_NOT_CONFIGURED')return 'Database not connected: add Upstash Redis in Vercel Storage, then redeploy.';
  if(code==='ADMIN_NOT_SET')return 'ADMIN_PASSWORD is not set in Vercel: add it in Environment Variables, then redeploy.';
  if(code==='Unauthorized')return 'Wrong password.';
  return 'Server error ('+r.status+'). Check the function logs in Vercel.';
}
async function loadLB(saveErr){
  try{const r=await fetch('/api/score');if(!r.ok)throw new Error(await apiError(r));const d=await r.json();
   $('lb').innerHTML='<tr><th>#</th><th>Name</th><th>Score</th><th>Time</th></tr>'+d.top.map((x,i)=>
    '<tr class="'+(x.name===pname&&x.score===score&&x.time===total?'me':'')+'"><td>'+(i+1)+'</td><td>'+esc(x.name)+'</td><td>'+x.score+'/10</td><td>'+x.time+'s</td></tr>').join('')+(d.top.length?'':'<tr><td colspan="4">No scores yet. Be the first!</td></tr>')+(saveErr?'<tr><td colspan="4" style="color:var(--bad)">Your score was not saved: '+esc(saveErr)+'</td></tr>':'')}
  catch(e){$('lb').innerHTML='<tr><td>'+esc(saveErr||e.message||'Leaderboard unavailable right now.')+'</td></tr>'}
}
$('again').onclick=()=>{show('s-name')};
$('share').onclick=()=>{
  const url=location.origin+'/';
  const text='Try Shinchan Quiz! I scored '+score+'/10 as '+titleFor(score)+'. Can you beat my score? '+url;
  const wa='https://wa.me/?text='+encodeURIComponent(text);
  const w=window.open(wa,'_blank','noopener');if(!w)location.href=wa;
};

// Admin (open /#admin)
function route(){if(location.hash==='#admin'||/\/admin\/?$/.test(location.pathname))show('s-admin')}
window.addEventListener('hashchange',route);route();
$('pw').addEventListener('keydown',e=>{if(e.key==='Enter')$('login').click()});
$('login').onclick=async()=>{
  $('aerr').textContent='';
  try{const r=await fetch('/api/score?all=1',{headers:{'x-admin-password':$('pw').value.trim()}});
   if(!r.ok){$('aerr').textContent=await apiError(r);return}
   const d=await r.json();
   $('all').innerHTML='<tr><th>Name</th><th>Score</th><th>Time</th><th>Date</th></tr>'+d.all.map(x=>
    '<tr><td>'+esc(x.name)+'</td><td>'+x.score+'/10</td><td>'+x.time+'s</td><td>'+new Date(x.at).toLocaleString()+'</td></tr>').join('')+
    '<tr><td colspan="4">Total plays: '+d.all.length+'</td></tr>'}
  catch(e){$('aerr').textContent='Could not reach the server.'}
};
