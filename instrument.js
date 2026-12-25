// Excite an open string, then measure the generated signal with the app's detector.
(() => {
  const strings = [82.41, 110, 146.83, 196, 246.94, 329.63];
  const buttons = [...document.querySelectorAll('[data-string]')];
  const wire = buttons.map((_,i) => document.getElementById('wire'+i));
  const original = wire.map(el => el.getAttribute('d'));
  const neck = wire[0].parentNode;
  const trace = document.getElementById('trace');
  const jobs = [];
  function strike(i) {
    const samples = Demos.pluck(strings[i], 2, 44100, 2);
    Demos.play(samples, 44100, .43);
    const result = Pitch.listen(samples.slice(20000, 20000 + Pitch.frameLengthFor(44100)), 44100);
    document.getElementById('note').textContent = result.chosen
      ? Demos.noteOf(result.freq)+' · '+result.freq.toFixed(1)+' Hz' : 'Try again';
    buttons.forEach((el,k) => el.setAttribute('aria-pressed',String(k===i)));
    const frame = samples.slice(20000, 20760);
    const peak = Math.max(.01,...frame.map(Math.abs));
    trace.setAttribute('d', Array.from({length:151}, (_,n) =>
      (n?'L':'M')+(588+n)+' '+(396-23*frame[n*5]/peak).toFixed(1)).join(''));
    if (Demos.still) return;
    trace.animate([{opacity:0},{opacity:1}],{duration:260});
    cancelAnimationFrame(jobs[i]);
    const start = performance.now();
    function ring(t) {
      const elapsed = (t-start)/1000;
      const amp = Math.exp(-elapsed*5)*15*Math.sin(elapsed*62);
      if (elapsed>1) return wire[i].setAttribute('d',original[i]);
      wire[i].setAttribute('d','M125 '+(113+i*10.8)+'Q404 '+(116.5+9.4*i+amp)+' 683 '+(120+8*i));
      jobs[i]=requestAnimationFrame(ring);
    }
    jobs[i]=requestAnimationFrame(ring);
  }
  buttons.forEach((b,i) => b.onclick=()=>strike(i));
  const svg=document.querySelector('.drawing svg');
  let last=null;
  function pick(e){
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(neck.getScreenCTM().inverse());
    const fraction=Math.min(1,Math.max(0,(p.x-125)/558));
    const i=Demos.clamp(Math.round((p.y-113-7*fraction)/(10.8-2.8*fraction)),0,5);
    if (last===i) return;
    strike(i);
    last=i;
  }
  svg.onpointerdown=e=>{
    if (e.button!==0) return;
    svg.setPointerCapture(e.pointerId);
    pick(e);
  };
  svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId)) pick(e)};
  svg.onlostpointercapture=()=>{last=null};
})();
