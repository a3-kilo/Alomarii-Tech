/* Alomari Tech: soft moving light behind the opening, the industries and the enquiry form (WebGL, no libraries). */
(() => {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
precision highp float;
uniform vec2 r; uniform float t, d, z; uniform vec2 m;
float wave(float x,float i,float s){ return .30*sin(x*.62+i*.55+s*1.1)+.16*sin(x*1.27-i*.83-s*1.6)+.055*sin(x*2.3+i*1.9+s*2.1); }
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/r.y; p.x*=min(1.,1.35*r.y/r.x*1.6+.25); p*=z/2.6;
  p=mat2(.94,-.34,.34,.94)*p; p+=m*.03;
  float s=t*.16;
  vec3 base=mix(vec3(1.),vec3(.013),d); vec3 c=base;
  for(int k=0;k<9;k++){
    float i=float(k);
    float y=.86-i*.205+wave(p.x*1.15,i,s)*(.75+.06*i);
    float q=p.y-y;
    float focus=.5+.5*sin(p.x*1.5+i*2.1+s*.9);
    float soft=mix(.004,.15,focus*focus);
    float fill=smoothstep(soft,-soft,q);
    float len=.22+.16*sin(i*1.7+p.x*.9);
    float fall=exp(min(q,0.)/len);
    float hue=.5+.5*sin(i*1.13+p.x*1.05+s*.7);
    vec3 a=vec3(mix(.50,.86,hue)); a=mix(a,vec3(1.),smoothstep(.7,1.,.5+.5*sin(i*2.3-p.x*.8))*.6);
    float glint=exp(-abs(q)/(.004+soft*.5));
    float amt=fill*fall;
    vec3 lt=mix(mix(vec3(1.),a,.62),vec3(1.),1.-fall);
    vec3 L=mix(c,lt,amt*.82)+glint*.08*(1.-focus);
    vec3 K=mix(c,a*(.10+.62*fall*fall),fill*(.35+.6*fall))+glint*.30*(1.-focus);
    c=mix(L,K,d);
  }
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
  const start = (c) => {
    const gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    let u, ok = true;
    const setup = () => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { ok = false; return; }
      gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
      u = {}; ['r', 't', 'd', 'z', 'm'].forEach((k) => { u[k] = gl.getUniformLocation(p, k); });
    };
    setup();
    if (!ok) return;
    /* drawn at a modest resolution so it stays smooth and cool on phones */
    const touch = matchMedia('(pointer: coarse)').matches;
    let q = touch ? 0.85 : 1, seen = false, on = false, last = 0, t = +(c.dataset.seed || 8), slow = 0;
    const m = [0, 0], g = [0, 0];
    const draw = () => {
      const w = Math.max(2, Math.round(c.clientWidth * q)), h = Math.max(2, Math.round(c.clientHeight * q));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(u.r, w, h); gl.uniform1f(u.t, t); gl.uniform1f(u.d, +(c.dataset.dark || 0)); gl.uniform1f(u.z, +(c.dataset.zoom || 2.6)); gl.uniform2f(u.m, m[0], m[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now) => {
      if (!on) return;
      requestAnimationFrame(tick);
      /* the movement is slow, so phones draw every second frame and stay cool */
      if (touch && now - last < 30) return;
      const dt = Math.min(0.05, (now - last) / 1000); if (now - last < 400) slow = slow * 0.95 + (now - last) * 0.05; last = now; t += dt;
      m[0] += (g[0] - m[0]) * dt * 2; m[1] += (g[1] - m[1]) * dt * 2;
      draw();
      /* struggling devices: first draw smaller, then hold a still picture rather than stutter */
      if (slow > (touch ? 48 : 30)) { if (q > 0.4) { q *= 0.7; slow = 16; } else { on = false; seen = false; watch.disconnect(); } }
    };
    const sync = () => { const want = seen && !document.hidden; if (want && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!want) on = false; };
    draw(); c.classList.add('ready');
    c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); on = false; });
    c.addEventListener('webglcontextrestored', () => { setup(); draw(); sync(); });
    if (RM) { addEventListener('resize', draw); return; }
    if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { g[0] = e.clientX / innerWidth - 0.5; g[1] = 0.5 - e.clientY / innerHeight; }, { passive: true });
    const watch = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; sync(); });
    watch.observe(c);
    document.addEventListener('visibilitychange', sync);
  };
  /* if this fails for any reason, the still picture behind each canvas stays in place */
  document.querySelectorAll('canvas[data-light]').forEach((c) => { try { start(c); } catch (e) { /* still picture */ } });
})();
