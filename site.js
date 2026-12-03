const phone='529161417703';
const wa=m=>`https://wa.me/${phone}?text=${encodeURIComponent(m)}`;
document.querySelectorAll('[data-wa]').forEach(a=>{a.href=wa(a.dataset.wa);a.target='_blank';a.rel='noopener'});
const socialLinks={
  facebook: 'https://www.facebook.com/Iglesiaenredes',
  instagram:'https://www.instagram.com/iglesiaenredes/',
  tiktok:'https://www.tiktok.com/@iglesiaenredes',
  youtube:'https://www.youtube.com/@Iglesiaenredes'
  
};
const icon=(name)=>({
  instagram:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/></svg>',
  facebook:'<svg viewBox="0 0 24 24"><path d="M14 21v-8h3l.5-4H14V7q0-2 4-2V2h-3q-5 0-5 5v2H7v4h3v8"/></svg>',
  youtube:'<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/></svg>',
  tiktok:'<svg viewBox="0 0 24 24"><path d="M14 3v12a5 5 0 1 1-5-5h1"/><path d="M14 3c0 4 3 6 7 6"/></svg>'
}[name]);
const social=document.createElement('div');
social.className='social';
social.innerHTML=`
<a href="${socialLinks.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon('instagram')}</a>
<a href="${socialLinks.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon('facebook')}</a>
<a href="${socialLinks.youtube}" target="_blank" rel="noopener" aria-label="YouTube">${icon('youtube')}</a>
<a href="${socialLinks.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">${icon('tiktok')}</a>`;
document.body.append(social);
document.querySelectorAll('.year').forEach(el=>el.textContent=new Date().getFullYear());

const nav=document.querySelector('#nav'),toggle=document.querySelector('.menu-toggle');if(toggle){toggle.onclick=()=>{let open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',open)};nav.querySelectorAll('a').forEach(a=>a.onclick=()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')});const links=[...nav.querySelectorAll('a')];function activeNav(){let id='inicio';for(const a of links){const sec=document.querySelector(a.hash);if(sec&&sec.getBoundingClientRect().top<=150)id=sec.id}if(innerHeight+scrollY>=document.documentElement.scrollHeight-8)id='contacto';links.forEach(a=>{a.classList.toggle('selected',a.hash==='#'+id);if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}addEventListener('scroll',activeNav,{passive:true});activeNav()}
const priceLabel=r=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',currencyDisplay:'narrowSymbol'}).format(r.price)+' MXN';
const list=document.querySelector('#premium-list');const modal=document.createElement('dialog');modal.className='preview';modal.innerHTML='<button class="close" aria-label="Cerrar vista previa">×</button><img alt=""><div><h2></h2><p></p><div class="premium-purchase"><strong class="premium-price"></strong><a class="pill coral buy">Comprar</a></div></div>';document.body.append(modal);modal.querySelector('.close').onclick=()=>modal.close();modal.onclick=e=>{if(e.target===modal)modal.close()};function preview(r){modal.querySelector('img').src=`assets/${r.id}.webp`;modal.querySelector('img').alt=r.title;modal.querySelector('h2').textContent=r.title;modal.querySelector('p').textContent=r.description;modal.querySelector('.premium-price').textContent=priceLabel(r);modal.querySelector('.buy').href=wa('Hola, me interesa el recurso premium '+r.title+'. ¿Podrías enviarme información sobre el precio y lo que incluye?');modal.showModal()}
if(list){(document.body.classList.contains('portfolio')?premium:premium.slice(0,3)).forEach(r=>{const card=document.createElement('article');card.className='premium-card';card.innerHTML=`<button class="thumb" aria-label="Ver ${r.title}"><img src="assets/${r.id}.webp" alt="${r.title}"><span>Ampliar ↗</span></button><h3>${r.title}</h3><p>${r.description}</p><div class="card-actions premium-purchase"><strong class="premium-price">${priceLabel(r)}</strong><a class="pill" target="_blank" rel="noopener" href="${wa('Hola, me interesa el recurso premium '+r.title+'. ¿Podrías enviarme información sobre el precio y lo que incluye?')}">Comprar</a></div>`;card.querySelector('button').onclick=()=>preview(r);list.append(card)});document.querySelector('#gallery-prev')?.addEventListener('click',()=>list.scrollBy({left:-list.clientWidth*.7,behavior:'smooth'}));document.querySelector('#gallery-next')?.addEventListener('click',()=>list.scrollBy({left:list.clientWidth*.7,behavior:'smooth'}))}modal.querySelector('.buy').target='_blank';modal.querySelector('.buy').rel='noopener';


const popup=document.createElement('dialog');
popup.className='welcome-dialog';
popup.setAttribute('aria-labelledby','popup-title');
popup.setAttribute('aria-describedby','popup-description');
popup.innerHTML=`<div class="welcome-card">
  <button class="welcome-close" type="button" aria-label="Cerrar bienvenida">×</button>
  <img class="welcome-logo" src="assets/logo.png" alt="Iglesia en Redes">
  <span class="welcome-kicker">CREATIVIDAD CON PROPÓSITO</span>
  <h2 id="popup-title">Sigamos creando <em>juntos.</em></h2>
  <p id="popup-description">Tu apoyo nos ayuda a seguir creando y compartiendo recursos para tu iglesia. ¡Acompáñanos en nuestras redes!</p>
  <div class="welcome-socials">${Object.entries(socialLinks).map(([name,url])=>`<a href="${url}" target="_blank" rel="noopener" aria-label="Abrir ${name}">${icon(name)}<span>${({instagram:'Instagram',facebook:'Facebook',youtube:'YouTube',tiktok:'TikTok'})[name]}</span><span aria-hidden="true" class="external">↗</span></a>`).join('')}</div>
  <label class="welcome-choice"><input type="checkbox" id="welcome-remember"> No volver a mostrar</label>
  <button class="welcome-continue" type="button">Continuar al sitio <span aria-hidden="true">→</span></button>
</div>`;
document.body.append(popup);
const preferenceKey='ier.welcome.hidden.v1';
const sessionKey='ier.welcome.seen.v1';
const readFlag=(type,key)=>{try{return window[type].getItem(key)==='1'}catch{return false}};
const saveFlag=(type,key)=>{try{window[type].setItem(key,'1')}catch{}};
function dismissWelcome(){if(popup.open)popup.close()}
popup.addEventListener('close',()=>{if(popup.querySelector('#welcome-remember').checked)saveFlag('localStorage',preferenceKey);saveFlag('sessionStorage',sessionKey);document.body.classList.remove('body-lock')});
popup.querySelector('.welcome-close').onclick=dismissWelcome;
popup.querySelector('.welcome-continue').onclick=dismissWelcome;
popup.addEventListener('click',e=>{if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissWelcome()}});
function welcome(){if(!document.querySelector('#inicio')||readFlag('localStorage',preferenceKey)||readFlag('sessionStorage',sessionKey)||document.querySelector('dialog[open]'))return;popup.showModal();document.body.classList.add('body-lock')}
if(document.readyState==='complete')welcome();else window.addEventListener('load',welcome,{once:true});
