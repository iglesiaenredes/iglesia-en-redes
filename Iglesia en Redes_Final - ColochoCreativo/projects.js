(()=>{
 const root=document.querySelector('.projects-card');if(!root)return;
 const items=['Diseño de playeras','Logotipo','Contenido para redes sociales','Carrete continuo de Instagram'];
 const img=root.querySelector('.project-image img'),title=root.querySelector('.project-title'),count=root.querySelector('.projects-count'),dots=root.querySelector('.project-dots'),stage=root.querySelector('.projects-stage');let current=0;
 const dialog=document.createElement('dialog');dialog.className='project-lightbox';dialog.setAttribute('aria-labelledby','project-expanded-title');dialog.innerHTML='<button type="button" aria-label="Cerrar imagen">×</button><img alt=""><h3 id="project-expanded-title"></h3>';document.body.append(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 items.forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',name);b.onclick=()=>show(i);dots.append(b)});
 function show(i){current=(i+items.length)%items.length;img.src=`assets/proyecto-${current+2}.webp`;img.alt=items[current];title.textContent=items[current];count.textContent=`0${current+1} / 04`;[...dots.children].forEach((b,j)=>b.setAttribute('aria-current',String(j===current)));img.classList.remove('swap');void img.offsetWidth;img.classList.add('swap')}
 root.querySelector('.project-prev').onclick=()=>show(current-1);root.querySelector('.project-next').onclick=()=>show(current+1);
 stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1))}});
 let x=0,y=0,swiped=false;stage.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;swiped=false},{passive:true});stage.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){swiped=true;show(current+(dx<0?1:-1))}},{passive:true});
 root.querySelector('.project-image').onclick=()=>{if(swiped){swiped=false;return}dialog.querySelector('img').src=img.src;dialog.querySelector('img').alt=items[current];dialog.querySelector('h3').textContent=items[current];dialog.showModal()};show(0);
})();
