/* XLJ performance v2: only request images near the visible viewport. */
(function(){
  'use strict';
  const imgs=Array.from(document.querySelectorAll('img[data-xlj-load-src]'));
  if(!imgs.length)return;
  const queue=[];const queued=new Set();let active=0;const limit=3;
  function pump(){
    while(active<limit&&queue.length){
      const img=queue.shift();queued.delete(img);
      if(img.getAttribute('src')||!img.isConnected)continue;
      active++;let done=false;
      function finish(){if(done)return;done=true;img.removeEventListener('load',finish);img.removeEventListener('error',finish);active--;pump();}
      img.addEventListener('load',finish);img.addEventListener('error',finish);
      img.loading='eager';img.decoding='async';img.src=img.dataset.xljLoadSrc;
    }
  }
  function enqueue(img,priority){
    if(!img||!img.dataset.xljLoadSrc||img.getAttribute('src'))return;
    if(queued.has(img)){if(priority){const i=queue.indexOf(img);if(i>=0){queue.splice(i,1);queue.unshift(img);}}return;}
    queued.add(img);if(priority)queue.unshift(img);else queue.push(img);
  }
  function neighbor(img){
    if(img.parentElement.classList.contains('xlj-event-gallery'))return img.nextElementSibling;
    const card=img.closest('.honor-card,.xlj-gallery .xlj-media');
    return card&&card.nextElementSibling?card.nextElementSibling.querySelector('img[data-xlj-load-src]'):null;
  }
  if(!('IntersectionObserver'in window)){
    imgs.forEach(img=>{img.loading='lazy';img.src=img.dataset.xljLoadSrc;});return;
  }
  const observer=new IntersectionObserver(entries=>{
    const visible=entries.filter(e=>e.isIntersecting).map(e=>e.target);
    visible.forEach(img=>{observer.unobserve(img);enqueue(img,true);});
    visible.forEach(img=>{const n=neighbor(img);if(n)enqueue(n,false);});
    pump();
  },{root:null,rootMargin:'160px 0px',threshold:0.01});
  imgs.forEach(img=>observer.observe(img));
})();
