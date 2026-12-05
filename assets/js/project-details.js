/* XLJ independent project details. Does not modify the existing gallery code. */
(function(){
'use strict';
const products={
 'mcp-aiot':{url:'project-mcp-aiot.html',desc:'基于 MCP 协议的 AI 多模态智能控制终端，实现大模型与物理硬件的深度联动。',tags:['STM32','MCP','AIoT']},
 'aipi-clock-mini':{url:'project-aipi-clock-mini.html',desc:'基于 RISC-V 与 LVGL 的迷你智能网络时钟，支持自动校时与个性化显示。',tags:['BL602','LVGL','Wi-Fi'],image:'./assets/images/web-preview/project-details/clock-product.png.webp?v=2',remote:'https://raw.githubusercontent.com/XEMOWO/AiPi-Clock-Mini/main/images/WB2%E6%97%B6%E9%92%9F%E5%9B%BE.png'}
};
function prepareImage(img, remote){
 if(!img||!remote||img.dataset.xljImageReady)return;
 img.dataset.xljImageReady='1';
 function fail(){if(img.dataset.xljOriginal&&!img.dataset.xljTriedOriginal){img.dataset.xljTriedOriginal="1";img.src=img.dataset.xljOriginal;return;}if(!img.dataset.xljTriedRemote){img.dataset.xljTriedRemote='1';img.src=remote;return;}if(img.classList.contains('project-img-blur')){img.hidden=true;return;}const note=document.createElement('div');note.className='xlj-media-missing';note.textContent='图片暂未加载，可在项目开源仓库查看。';img.replaceWith(note);}
 img.addEventListener('error',fail);if(img.complete&&img.naturalWidth===0&&img.getAttribute('src'))fail();
}
const group=document.querySelector('[data-project-groups]');
if(group){
 function enhance(){
 group.querySelectorAll('[data-project-item]').forEach(function(card){
 const p=products[card.dataset.projectId];if(!p||card.classList.contains('xlj-product'))return;
 const title=card.querySelector('.project-title'),body=card.querySelector('.project-body'),figure=card.querySelector('.project-img');if(!title||!body||!figure)return;
 card.classList.add('xlj-product');
 if(p.image){figure.querySelectorAll('img').forEach(function(img){img.src=p.image;prepareImage(img,p.remote);});}
 const link=document.createElement('a');link.href=p.url;link.className='xlj-card-link';link.textContent=title.textContent;title.replaceChildren(link);
 const desc=document.createElement('p');desc.className='xlj-card-desc';desc.textContent=p.desc;title.after(desc);
 const tags=document.createElement('div');tags.className='xlj-card-tags';p.tags.forEach(t=>{const s=document.createElement('span');s.textContent=t;tags.appendChild(s);});desc.after(tags);
 const footer=document.createElement('div');footer.className='xlj-card-bottom';const platform=body.querySelector('.project-platforms');if(platform)footer.appendChild(platform);
 const more=document.createElement('a');more.href=p.url;more.className='xlj-detail-link';more.textContent='查看项目详情 →';footer.appendChild(more);body.appendChild(footer);
 card.addEventListener('click',function(e){if(e.defaultPrevented||e.target.closest('a,button')||window.getSelection().toString())return;location.href=p.url;});
 });
 }
 new MutationObserver(enhance).observe(group,{childList:true,subtree:true});enhance();
 if(location.hash==='#portfolio'){const nav=document.querySelector('[data-nav-target="portfolio"]');if(nav)nav.click();}
 return;
}
if(!document.body.classList.contains('xlj-detail'))return;
document.querySelectorAll('img[data-remote]').forEach(img=>prepareImage(img,img.dataset.remote));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced&&'IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('xlj-reveal');observer.unobserve(e.target);}}),{threshold:.08});document.querySelectorAll('.xlj-section').forEach(s=>observer.observe(s));}
document.querySelectorAll('.xlj-scroller-wrap').forEach(w=>{const track=w.querySelector('.xlj-gallery'),prev=w.querySelector('[data-prev]'),next=w.querySelector('[data-next]'),count=w.querySelector('.xlj-gallery-count');if(!track)return;const step=()=>track.children[1]?track.children[1].offsetLeft-track.children[0].offsetLeft:track.clientWidth;function update(){const index=Math.round(track.scrollLeft/Math.max(step(),1));prev.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;count.textContent=(index+1)+' / '+track.children.length;}prev.addEventListener('click',()=>track.scrollBy({left:-step(),behavior:reduced?'auto':'smooth'}));next.addEventListener('click',()=>track.scrollBy({left:step(),behavior:reduced?'auto':'smooth'}));track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();});
const preview=document.createElement('div');preview.className='xlj-preview';preview.hidden=true;preview.setAttribute('role','dialog');preview.setAttribute('aria-modal','true');preview.setAttribute('aria-label','图片预览');const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','关闭预览');const full=document.createElement('img');preview.append(close,full);document.body.appendChild(preview);let previousFocus=null;function shut(){preview.hidden=true;document.body.style.overflow='';full.removeAttribute('src');if(previousFocus)previousFocus.focus();}close.addEventListener('click',shut);preview.addEventListener('click',e=>{if(e.target===preview)shut();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!preview.hidden)shut();if(e.key==='Tab'&&!preview.hidden){e.preventDefault();close.focus();}});
document.querySelectorAll('.xlj-media img,.xlj-hero-visual img').forEach(img=>{img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','放大：'+img.alt);function open(){if(!img.naturalWidth)return;previousFocus=img;/* XLJ performance original preview */full.src=img.dataset.xljOriginal||img.currentSrc||img.src;full.alt=img.alt;preview.hidden=false;document.body.style.overflow='hidden';close.focus();}img.addEventListener('click',open);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});});
})();
