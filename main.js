(() => {
  const $ = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Preserve inbound links from the original single-page site.
  if (location.pathname === '/') {
    const routes = {
      guitar:'/work/guitar/', slide:'/work/guitar/#slide', prompts:'/work/squadwriter/',
      trades:'/work/market-data/', graph:'/work/ai-systems/', signs:'/lab/#signs',
      hat:'/lab/#hat', loans:'/lab/#loans', made:'/#work', open:'/#top'
    };
    const restore = () => {
      const target = routes[location.hash.slice(1)];
      if (typeof target === 'string') location.replace(target);
    };
    restore();
    addEventListener('hashchange', restore);
  }
  function reveal(el){
    if (!reduced.matches) el.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'});
  }
  function choices(name,apply){
    const options = [...document.querySelectorAll('[data-'+name+']')];
    options.forEach(b=>b.addEventListener('click',()=>{
      options.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      apply(Number(b.dataset[name]));
    }));
  }
  function draw(parent,type,attrs){
    const el=document.createElementNS('http://www.w3.org/2000/svg',type);
    for(const [name,value] of Object.entries(attrs)) el.setAttribute(name,value);
    parent.append(el);
    return el;
  }
  function follow(el){
    if (reduced.matches) return;
    const length=el.getTotalLength();
    el.animate([{strokeDasharray:length,strokeDashoffset:length},{strokeDasharray:length,strokeDashoffset:0}],{duration:430,easing:'ease-out'});
  }
  if ($('date')){
    const days=['Monday','Tuesday','Wednesday','Thursday','Friday'];
    const closes=[504,510,516,508,255];
    const notes=[
      'Only Monday’s price is available. Later filings are outside this snapshot.',
      'The last price is ₹510. A split announced tomorrow cannot change what an analyst knew today.',
      'The company announces a two-for-one split, effective Friday. The shares still trade on the old basis.',
      'A surveillance notice takes effect. A rule that excludes flagged shares would now remove this company.',
      'The split takes effect. Compare ₹255 with the split-adjusted previous close of ₹254, rather than ₹508.'
    ];
    function render(){
      const i=Number($('date').value);
      $('date').setAttribute('aria-valuetext',days[i]);
      $('day').textContent=days[i];
      // Divide the earlier closes by two only once the split takes effect.
      const chart=$('closes');
      chart.replaceChildren();
      const dots=closes.map((v,j)=>[34+j*183,108-((j===4?v*2:v)-504)*5]);
      for(const [j,[x,y]] of dots.entries()){
        draw(chart,'path',{d:'M'+x+' 14V132',stroke:'#58827a','stroke-dasharray':'2 6'});
        const label=draw(chart,'text',{x,y:j<=i?y-16:74,fill:j<=i?'#e5fae0':'#b3cec7','text-anchor':'middle','font-family':'monospace','font-size':20});
        label.textContent=j>i?'?':'₹'+(i===4 && j!==4?closes[j]/2:closes[j]);
      }
      const line=draw(chart,'polyline',{points:dots.slice(0,i+1).join(' '),stroke:'#c9ff76','stroke-width':3,fill:'none'});
      if(i) follow(line);
      for(const [cx,cy] of dots.slice(0,i+1)) draw(chart,'circle',{cx,cy,r:6,fill:'#c9ff76'});
      $('price').textContent='₹'+closes[i];
      $('flag').textContent=i<3?'Clear':'Flagged';
      $('split').textContent=i<2?'Unknown':i<4?'Announced':'Effective';
      $('explain').textContent=notes[i];
      document.querySelectorAll('.week span').forEach((el,j)=>el.classList.toggle('active',i===j));
      reveal($('explain'));
    }
    $('date').oninput=render;
    render();
  }
  choices('rev',i=>{
    const r=$('revision');
    r.querySelector('del').hidden=i===2;
    r.querySelector('ins').hidden=i===0;
    r.classList.toggle('plain',i!==1);
    reveal(r);
  });
  if ($('trail')){
    const examples=[
      [['Recurrent nets','Transformer','Self-attention'],'What replaces recurrence?','The model uses attention to relate positions within a sequence. See sections 3.1 and 3.2.'],
      [['Word order','Position signal','Encoder'],'How does it know which word came first?','The encoder adds a positional encoding to each input embedding. See section 3.5.'],
      [['Transformer','WMT 2014','BLEU score'],'How was translation evaluated?','The large model scored 28.4 BLEU on the English-to-German task. See section 6.1, table 2.']
    ];
    function trace(i){
      const [path,title,description]=examples[i];
      const dest=$('trail');
      const network=$('concepts');
      network.replaceChildren();
      const nodes=[[54,95],[175,43],[337,92],[226,135],[88,222],[253,240],[365,199],[149,148]];
      const route=[[0,7,3],[4,7,1],[3,5,6]][i];
      for(const [a,b] of [[0,1],[0,7],[1,2],[1,7],[2,3],[3,5],[3,7],[2,6],[3,6],[4,7],[4,5],[5,6],[0,4],[5,7]]){
        draw(network,'polyline',{points:[nodes[a],nodes[b]].join(' '),stroke:'#728bf2',fill:'none','stroke-width':1.5});
      }
      follow(draw(network,'polyline',{points:route.map(j=>nodes[j]).join(' '),stroke:'#ffdb5b',fill:'none','stroke-width':4}));
      nodes.forEach(([cx,cy],j)=>{
        const active=route.indexOf(j);
        draw(network,'circle',{cx,cy,r:active<0?7:15,fill:active<0?'#c4cfff':'#ffdb5b'});
        if(active<0) return;
        draw(network,'text',{x:cx,y:cy+5,'text-anchor':'middle',fill:'#142566','font-size':'15','font-weight':'700'}).textContent=active+1;
      });
      dest.querySelector('.path').replaceChildren(...path.map((s,j)=>{
        const node=document.createElement('span');
        node.textContent=s;
        if(!reduced.matches) node.animate([{opacity:0},{opacity:1}],{duration:220,delay:j*100,fill:'backwards'});
        return node;
      }));
      dest.querySelector('h3').textContent=title;
      dest.querySelector('p').textContent=description;
    }
    trace(0);
    choices('query',trace);
    choices('judge',i=>{
      $('verdict').textContent=i===0
        ? 'The assistant avoids inventing a price. It identifies the showroom as the source for a city-specific quote.'
        : 'The customer has two minutes. A test-drive question skips the immediate need. Offer a quick callback with a verified quote.';
      reveal($('verdict'));
    });
  }
  if ($('signs')){
    const hand=Demos.signs(), canvas=document.querySelector('.hand canvas');
    const ctx=canvas.getContext('2d');
    ctx.demoSoft=Demos.softLayer();
    ctx.strokeStyle=ctx.fillStyle='#00474c';
    const controls=hand.controls[0].items;
    const buttons=controls.map(item=>{
      const b=document.createElement('button');
      b.textContent=item.text;
      b.onclick=()=>{item.press();refresh()};
      document.querySelector('.hand .buttons').append(b);
      return b;
    });
    let job;
    function refresh(){
      cancelAnimationFrame(job);
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(controls[i].get())));
      let start=performance.now(), last=start;
      function draw(t){
        hand.tick(Math.max(0,(t-last)/1000));
        last=t;
        ctx.clearRect(0,0,800,460);
        hand.draw(ctx,800,460);
        const letter=hand.big()||'—';
        if ($('letter').textContent!==letter) $('letter').textContent=letter;
        if(t-start<530&&!Demos.still) job=requestAnimationFrame(draw);
      }
      draw(start);
    }
    canvas.onclick=e=>{hand.pointer('down',e.offsetX/canvas.clientWidth,e.offsetY/canvas.clientHeight);refresh()};
    refresh();
  }
  if (!window.Labs) return;
  const visible=new Set();
  let previous=performance.now(), raf=0;
  function loop(t){
    raf=0;
    if (!visible.size||document.hidden) return;
    const dt=Math.min(.06,(t-previous)/1000);
    previous=t;
    for (const lab of visible) lab.tick(dt);
    raf=requestAnimationFrame(loop);
  }
  function wake(){if(!raf) raf=requestAnimationFrame(loop)}
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      const lab=Labs.find(l=>l.root===e.target);
      if(e.isIntersecting){ visible.add(lab);lab.enter?.() }
      else visible.delete(lab);
    }
    wake();
  });
  const resize=new ResizeObserver(entries=>{
    for(const e of entries) Labs.find(l=>l.root===e.target).resize();
    wake();
  });
  document.addEventListener('visibilitychange',wake);
  document.fonts.ready.then(()=>{
    for(const lab of Labs){lab.resize();observer.observe(lab.root);resize.observe(lab.root)}
  });
})();
