const shops=[
 {n:'Navalha Real',d:'350 m',r:'4,9',x:44,y:66,svc:['Degradê',45],slots:['14:30','15:00','16:15']},
 {n:'Barba & Bossa',d:'800 m',r:'4,7',x:30,y:28,svc:['Corte clássico',40],slots:['13:45','15:30','17:00']},
 {n:'Casa do Corte',d:'1,2 km',r:'4,8',x:70,y:44,svc:['Corte + barba',70],slots:['14:00','16:00','18:15']}
];
const team=[{n:'Rafa',on:true},{n:'Duda',on:true},{n:'Leo',on:true}];
let bookings=[
 {t:'09:00',who:'Rafa',s:'Degradê',p:45},
 {t:'09:45',who:'Duda',s:'Barba',p:30},
 {t:'10:30',who:'Leo',s:'Corte + barba',p:70}
];
const $=s=>document.querySelector(s);
const brl=v=>'R$ '+v.toLocaleString('pt-BR');
const hrs=['09:00','09:45','10:30','11:15','14:00','14:30','15:00','16:15'];

// abas
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));
  ['cli','chefe'].forEach(id=>$('#'+id).hidden=id!==b.dataset.tab);
});

// mapa
const map=$('#map');
shops.forEach((s,i)=>{
  const p=document.createElement('button');
  p.className='pin';p.style.left=s.x+'%';p.style.top=s.y+'%';p.setAttribute('aria-label',s.n+', '+s.d);
  p.onclick=()=>{map.querySelectorAll('.pin').forEach(q=>q.classList.remove('on'));p.classList.add('on');showShop(s)};
  map.appendChild(p);
});

function showShop(s){
  const barbers=team.filter(t=>t.on);
  let chosenSlot=null,chosenBarber=barbers[0]&&barbers[0].n;
  const box=$('#side');
  box.innerHTML=`<div class="shop"><h3>${s.n}</h3><small>${s.d} de você · ★ ${s.r}</small>
   <h4>${s.svc[0]} · <b style="color:var(--gold)">${brl(s.svc[1])}</b> pagos no local</h4>
   <h4>Barbeiro</h4><div class="chips" id="bs"></div>
   <h4>Horários livres hoje</h4><div class="chips" id="ss"></div>
   <button class="btn btn-gold btn-sm" id="go" style="margin-top:20px" disabled>Confirmar agendamento</button><div id="res"></div></div>`;
  const bs=$('#bs'),ss=$('#ss'),go=$('#go');
  if(!barbers.length)bs.innerHTML='<span>Nenhum barbeiro disponível agora</span>';
  barbers.forEach((b,i)=>{
    const e=document.createElement('button');e.textContent=b.n;if(i===0)e.className='sel';
    e.onclick=()=>{chosenBarber=b.n;bs.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x===e))};
    bs.appendChild(e);
  });
  s.slots.forEach(t=>{
    const taken=bookings.some(b=>b.t===t);
    const e=document.createElement('button');e.textContent=t;e.disabled=taken;
    e.onclick=()=>{chosenSlot=t;ss.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x===e));go.disabled=!chosenBarber};
    ss.appendChild(e);
  });
  go.onclick=()=>{
    bookings.push({t:chosenSlot,who:chosenBarber,s:s.svc[0],p:s.svc[1],mine:true});
    renderChefe();
    $('#res').innerHTML=`<div class="ok">Agendado! ${s.svc[0]} às ${chosenSlot} com ${chosenBarber}. Veja no painel do barbeiro-chefe.</div>`;
    go.disabled=true;ss.querySelectorAll('button').forEach(x=>x.disabled=true);
  };
}

// painel do chefe
function renderChefe(){
  const tm=$('#team');tm.innerHTML='';
  team.forEach(t=>{
    const b=document.createElement('button');b.textContent=(t.on?'● ':'○ ')+t.n;b.className=t.on?'':'off';
    b.onclick=()=>{t.on=!t.on;renderChefe()};tm.appendChild(b);
  });
  const sorted=[...bookings].sort((a,b)=>a.t.localeCompare(b.t));
  $('#agenda').innerHTML=sorted.map(b=>`<div class="slot ${b.mine?'new':''}"><span>${b.t}</span>${b.who} · ${b.s}${b.mine?' (novo, via app)':''}<b>${brl(b.p)}</b></div>`).join('')
    +`<div class="slot free"><span>17:30</span>Horário livre</div>`;
  $('#rev').textContent=brl(bookings.reduce((a,b)=>a+b.p,0)+1330);
  $('#cnt').textContent=bookings.length+24;
}
renderChefe();

// formulário
$('#form').onsubmit=e=>{
  e.preventDefault();
  const f=e.target,m=$('#msg');
  if(!f.nome.value.trim()||!/^\S+@\S+\.\S+$/.test(f.email.value)){m.textContent='Preencha o nome da barbearia e um e-mail válido.';return}
  m.textContent=`Pronto, ${f.nome.value.trim()} está na lista. Entraremos em contato pelo e-mail informado.`;
  f.reset();
};