// WebGL2 渲染：粒子位置由時間直接解出（無累積狀態），所以可任意拖曳時間軸。
// 16 mm 超廣角移軸鏡頭：垂直線不歪斜；天空與水面高度比為 1 : 0.6
const EYE = 2, LENS = .63, HZ = .375;
const HEAD = `#version 300 es
precision highp float;`;

const PROJECT = `
uniform vec2 uCam; uniform vec2 uLens; // uCam：鏡頭高度、距離
vec4 project(vec3 p){
  float d=max(uCam.y-p.z,1.);
  return vec4(p.x/uLens.x,(p.y-uCam.x)/uLens.y+d*${(HZ * 2 - 1).toFixed(3)},0.,d);
}`;

const STAR_VS = `${HEAD}
layout(location=0) in vec4 aO; layout(location=1) in vec4 aV; layout(location=2) in vec4 aT;
layout(location=3) in vec4 aC; layout(location=4) in vec4 aD; layout(location=5) in vec4 aX;
uniform float uT,uWind,uN,uH,uCalm,uI; out vec3 vC;
${PROJECT}
float h(float n){return fract(sin(n*78.233)*43758.5453);}
void main(){
  float u=uN>1.?float(gl_VertexID)/(uN-1.):0.;
  float lag=aX.x*pow(u,1.35), age=uT-aT.x, sa=age-lag;
  gl_PointSize=1.; vC=vec3(0);
  if(sa<0.||sa>aT.y){gl_Position=vec4(9.,9.,9.,1.);return;}
  float k=aT.z,q=(1.-exp(-k*sa))/k;
  // 前約 1.2 秒由初速主導成球，之後水平速度耗盡，轉為近乎垂直的緩墜
  float s=sa-(1.-exp(-.75*sa))/.75;
  bool up=aO.w<0.;
  vec3 p=up?aO.xyz+aV.xyz*(1.-pow(max(0.,1.-sa/aT.y),1.7)):aO.xyz+aV.xyz*q-vec3(0.,aT.w*s,0.);
  p.x+=uWind*(up?lag:aO.w*(sa-q+lag));
  float r1=h(aX.w*91.+u*37.)-.5, r2=h(aX.w*53.+u*71.)-.5;
  p+=vec3(r1,r2,0.)*lag*1.5; p.y-=lag*lag*.9;
  gl_Position=project(p);
  if(p.y<0.){gl_Position=vec4(9.,9.,9.,1.);return;}
  float life=sa/aT.y;
  float b=aC.w*(1.-smoothstep(up?.93:.5,1.,life))*exp(-u*aV.w);
  b*=mix(1.,.35+1.3*h(aX.w*17.+u*91.+floor(uT*24.)*.13),step(.02,u));
  if(!up) b*=1.+1.2*exp(-sa*6.);
  if(aX.z>0.&&(aD.w>90.||sa>aD.w)) b*=mix(step(.62,h(floor(age*aX.z+aX.w*7.)+aX.w*331.))*2.2,.75,uCalm);
  vec3 c=mix(aC.rgb,aD.rgb,smoothstep(aD.w-.08,aD.w+.22,sa));
  // 長尾末梢冷卻成暗橘色
  float cool=smoothstep(.35,1.4,aX.x)*clamp(u*.85+life*.35,0.,1.); c=mix(c,vec3(.95,.27,.045)*dot(c,vec3(.4,.5,.1))*1.5,cool);
  bool fl=aX.y>20.; if(fl) b*=mix(1.,.25,uCalm);
  float px=aX.y*uH/(uLens.y*gl_Position.w)*(fl?1.:mix(1.,.55,u));
  float m=fl?px:max(px,1.6); b*=min(1.,px*px/(m*m)+.25*float(!fl));
  gl_PointSize=min(m,1000.); vC=(c*b+(u<.02&&!fl?vec3(.22)*b:vec3(0)))*uI;
}`;
const STAR_FS = `${HEAD}
in vec3 vC; out vec4 o;
void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;float a=exp(-r*3.2)*(1.-r);o=vec4(vC*a*2.7,1.);}`;

const DRONE_VS = `${HEAD}
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; uniform float uH; out vec3 vC; ${PROJECT}
void main(){
  gl_Position=project(aP.xyz); float px=aP.w*uH/(uLens.y*gl_Position.w), m=max(px,1.8);
  gl_PointSize=m; vC=aC.rgb*aC.w*min(1.,px*px/(m*m)+.3);
}`;

const SMOKE_VS = `${HEAD}
layout(location=0) in vec4 aP; layout(location=1) in vec4 aS;
uniform float uT,uWind,uH; out float vA; ${PROJECT}
void main(){
  float age=uT-aP.w; vA=0.; gl_PointSize=1.;
  if(age<0.||age>aS.z){gl_Position=vec4(9.,9.,9.,1.);return;}
  float l=age/aS.z; vec3 p=aP.xyz; p.x+=uWind*age; p.y-=age*.5;
  gl_Position=project(p);
  gl_PointSize=min((aS.x+aS.y*age)*uH/(uLens.y*gl_Position.w),1000.);
  vA=aS.w*smoothstep(0.,.05,l)*(1.-l)*(1.-l);
}`;
const SMOKE_FS = `${HEAD}
in float vA; out vec4 o;
void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;o=vec4(vA*(1.-r)*(1.-r));}`;

const QUAD_VS = `${HEAD}
out vec2 uv; void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const DOWN_FS = `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D uS; uniform vec2 uP;
void main(){vec3 c=texture(uS,uv).rgb*4.;c+=texture(uS,uv+uP).rgb+texture(uS,uv-uP).rgb+texture(uS,uv+vec2(uP.x,-uP.y)).rgb+texture(uS,uv+vec2(-uP.x,uP.y)).rgb;o=vec4(c/8.,1.);}`;
const UP_FS = `${HEAD}
in vec2 uv; out vec4 o; uniform sampler2D uS; uniform vec2 uP;
void main(){vec2 p=uP;vec3 c=texture(uS,uv+vec2(-2.*p.x,0)).rgb+texture(uS,uv+vec2(2.*p.x,0)).rgb+texture(uS,uv+vec2(0,2.*p.y)).rgb+texture(uS,uv+vec2(0,-2.*p.y)).rgb;
c+=2.*(texture(uS,uv+p).rgb+texture(uS,uv-p).rgb+texture(uS,uv+vec2(p.x,-p.y)).rgb+texture(uS,uv+vec2(-p.x,p.y)).rgb);o=vec4(c/12.,1.);}`;

const FINAL_FS = `${HEAD}
in vec2 uv; out vec4 o;
uniform sampler2D uScene,uBloom,uWide,uSmokeT,uCity; uniform float uHz,uTime,uSmoke,uGain,uAspect,uLamp,uFade,uMono;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.2;}
vec3 sky(vec2 p){
  float e=clamp((p.y-uHz)/(1.-uHz),0.,1.);
  vec3 c=mix(vec3(.0085,.0095,.0230),vec3(.0012,.0015,.0060),pow(e,.6))+vec3(.012,.008,.006)*exp(-e*13.);
  vec2 g=floor(p*vec2(uAspect,1.)*620.); float s=h2(g);
  c+=vec3(.5,.55,.7)*step(.9991,s)*smoothstep(.15,.6,e)*(.15+.35*h2(g+9.));
  return c*(.45+.55*uLamp);
}
vec3 view(vec2 p){
  vec3 wide=texture(uWide,p).rgb, bl=texture(uBloom,p).rgb, sc=texture(uScene,p).rgb;
  float d=texture(uSmokeT,p).r*uSmoke;
  if(d>.002) d*=.45+1.1*fbm(p*vec2(uAspect,1.)*7.+vec2(-uTime*.05,uTime*.02));
  float tr=exp(-d*.75);
  vec4 ct=texture(uCity,p);
  vec3 back=mix(sky(p),ct.rgb*ct.rgb*(.25+.75*uLamp)+wide*.045,ct.a);
  vec3 lit=wide*uGain;
  return back*(.35+.65*tr)+(sc+bl*.40)*uGain*tr+lit*.06+(lit*.5+vec3(.004,.004,.008))*(1.-exp(-d*1.1));
}
vec3 mirror(vec2 p){ // 倒影用的簡化版：柔化光源、少取樣
  vec3 bl=texture(uBloom,p).rgb; vec4 ct=texture(uCity,p);
  return ct.rgb*ct.rgb*ct.a*(.25+.75*uLamp)+bl*2.3*uGain;
}
vec3 tone(vec3 c){ // 以最大色版壓縮，保留色相，避免白光洗掉金色尾跡
  float m=max(c.r,max(c.g,c.b)); float t=1.-exp(-m*1.35); c*=t/max(m,1e-4);
  return mix(c,vec3(t),smoothstep(1.6,7.,m)*.75);
}
void main(){
  vec3 c;
  if(uv.y>=uHz) c=view(uv);
  else{
    // 河面：細波法線把每個亮點拉成垂直光柱
    float d=uHz-uv.y, z=.05/(d+.015), x=uv.x*uAspect;
    float n1=n2(vec2(x*12.*(.35+z*.5),z*26.+uTime*.5))-.5, n3=n2(vec2(x*46.*(.35+z*.5),z*80.-uTime*.8))-.5;
    vec3 r=vec3(0); float ws=0.;
    for(int i=0;i<7;i++){
      float q=float(i)/3.-1., w=1.-.55*q*q;
      vec2 p=vec2(uv.x+(n1*.012+n3*.010)*(.3+d*4.)*(1.+.6*q),uHz+d*1.667+(q*.16+n1*.12+n3*.09)*(.06+d*1.5));
      r+=mirror(clamp(p,.001,.999))*w; ws+=w;
    }
    r/=ws; r+=sky(vec2(-1.,uHz+d*1.667))+texture(uWide,vec2(uv.x,uHz+d*1.667)).rgb*uGain*texture(uSmokeT,vec2(uv.x,uHz+d*1.667)).r*uSmoke*.25; float glint=.62+.9*smoothstep(-.1,.42,n1*.6+n3*.8);
    c=r*glint*mix(.80,.42,smoothstep(0.,.36,d))+vec3(.0005,.0008,.0028);
  }
  c*=uFade;
  c=pow(tone(c),vec3(1./2.2));
  c=mix(c,vec3(dot(c,vec3(.299,.587,.114)))*vec3(.97,.99,1.02),uMono); // 追思場：整個畫面轉為銀白單色
  o=vec4(c+(h2(gl_FragCoord.xy+fract(uTime))-.5)/255.,1.);
}`;

export class Engine {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    this.canvas = canvas;
    this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    this.p = { star: this.prog(STAR_VS, STAR_FS), drone: this.prog(DRONE_VS, STAR_FS), smoke: this.prog(SMOKE_VS, SMOKE_FS), down: this.prog(QUAD_VS, DOWN_FS), up: this.prog(QUAD_VS, UP_FS), final: this.prog(QUAD_VS, FINAL_FS) };
    this.empty = gl.createVertexArray();
    this.swarm = gl.createVertexArray(); this.swarmBuf = gl.createBuffer();
    gl.bindVertexArray(this.swarm); gl.bindBuffer(gl.ARRAY_BUFFER, this.swarmBuf);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
    gl.bindVertexArray(null);
    this.city = gl.createTexture();
    this.targets = [];
    this.resize();
  }
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  }
  target(w, h) {
    const gl = this.gl, tex = gl.createTexture(), fb = gl.createFramebuffer();
    w = Math.max(2, w | 0); h = Math.max(2, h | 0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (this.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    this.filter();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const t = { tex, fb, w, h }; this.targets.push(t); return t;
  }
  filter() {
    const gl = this.gl;
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  }
  resize() {
    const gl = this.gl, c = this.canvas, cw = c.clientWidth || 1280, ch = c.clientHeight || 720;
    const s = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.6e6 / (cw * ch))) * (this.quality ?? 1);
    const w = Math.max(2, Math.round(cw * s)), h = Math.max(2, Math.round(ch * s));
    if (w === this.w && h === this.h) return;
    this.w = c.width = w; this.h = c.height = h;
    this.aspect = w / h;
    this.lens = [LENS * this.aspect, LENS];
    this.hz = HZ;
    for (const t of this.targets) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
    this.targets = [];
    this.scene = this.target(w, h);
    this.mips = []; let mw = w, mh = h;
    for (let i = 0; i < 6; i++) { mw /= 2; mh /= 2; this.mips.push(this.target(mw, mh)); }
    this.ups = this.mips.slice(0, 5).map(m => this.target(m.w, m.h));
    this.wide = this.target(this.mips[3].w, this.mips[3].h);
    this.smokeT = this.target(w / 4, h / 4);
    this.drawCity();
  }
  // 河岸：遠山、低矮屋舍、岸燈與一座桁架橋
  drawCity() {
    const { gl, w, h } = this, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), base = Math.round(h * (1 - this.hz)), u = h;
    let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const ridge = (col, a, b, f, o) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, base); for (let x = 0; x <= w + 6; x += 6) { const t = x / u; g.lineTo(x, base - u * (a + b * Math.sin(t * f + o) + b * .5 * Math.sin(t * f * 2.7 + o * 3) + b * .18 * Math.sin(t * f * 7.1))); } g.lineTo(w, base); g.fill(); };
    ridge('#10131f', .062, .022, 2.1, 1.2); ridge('#0b0d17', .034, .011, 3.7, 4);
    for (let x = 0; x < w;) {
      const bw = u * (.010 + R() * .022), bh = u * (.006 + R() * R() * .020);
      g.fillStyle = '#07080f'; g.fillRect(x, base - bh, bw, bh);
      if (R() < .55) { g.globalAlpha = .3 + R() * .4; g.fillStyle = '#d9a05c'; const q = Math.max(1, u * .0016); g.fillRect(x + bw * R(), base - bh * (.3 + R() * .5), q, q); g.globalAlpha = 1; }
      x += bw * (1 + R() * .5);
    }
    // 橋在畫面右側
    const bx = w * .70, span = u * .085, n = Math.ceil((w - bx) / span) + 1, deck = base - u * .011;
    g.strokeStyle = '#1b1d2b'; g.lineWidth = Math.max(1, u * .0013); g.beginPath();
    for (let i = 0; i < n; i++) { const a = bx + i * span; g.moveTo(a, deck); g.quadraticCurveTo(a + span / 2, deck - u * .034, a + span, deck); for (let j = 1; j < 8; j++) { const k = j / 8, y = deck - u * .034 * 2 * k * (1 - k); g.moveTo(a + span * k, deck); g.lineTo(a + span * k, y); } }
    g.stroke(); g.fillStyle = '#10121d'; g.fillRect(bx, deck, w - bx, Math.max(1.5, u * .003));
    for (let i = 0; i < n; i++) g.fillRect(bx + i * span - u * .002, deck, u * .004, base - deck);
    // 岸燈
    for (let x = u * .02; x < w; x += u * .052) {
      const y = base - u * .0045, r = u * .006, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, '#ffcf8f'); gr.addColorStop(.25, '#c98a45aa'); gr.addColorStop(1, '#c98a4500');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    gl.bindTexture(gl.TEXTURE_2D, this.city);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); this.filter();
  }
  load(program) { // 上傳一套節目的粒子資料
    const gl = this.gl, vao = (data, n, sizes) => {
      const a = gl.createVertexArray(), b = gl.createBuffer(), stride = sizes * 16;
      gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      for (let i = 0; i < sizes; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, stride, i * 16); if (sizes === 6) gl.vertexAttribDivisor(i, 1); }
      return a;
    };
    const out = { fx: program.effects.map(e => ({ ...e, data: null, vao: vao(e.data, e.n, 6) })), smoke: vao(program.smoke, program.smokeN, 2), smokeN: program.smokeN };
    gl.bindVertexArray(null); return out;
  }
  pass(prog, src, dst, blend) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb); gl.viewport(0, 0, dst.w, dst.h);
    gl.useProgram(prog.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.tex);
    gl.uniform1i(prog.u.uS, 0); gl.uniform2f(prog.u.uP, .5 / src.w * (prog === this.p.down ? 2 : 1), .5 / src.h * (prog === this.p.down ? 2 : 1));
    blend ? gl.enable(gl.BLEND) : gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  view(cam) { // 鏡頭距離，以及爆點平面上看得到的半寬與高度（公尺）
    const sky = 2 * (1 - HZ) * LENS, dist = Math.max(cam.sky / sky, cam.half / (LENS * this.aspect));
    return { dist, half: dist * LENS * this.aspect, sky: dist * sky };
  }
  render(show, t, o) {
    const { gl, p } = this, { dist } = this.view(o.cam);
    const common = q => { gl.useProgram(q.p); gl.uniform1f(q.u.uT, t); gl.uniform1f(q.u.uWind, o.wind); gl.uniform2f(q.u.uCam, EYE, dist); gl.uniform2f(q.u.uLens, ...this.lens); };
    gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.fb); gl.viewport(0, 0, this.w, this.h); gl.clear(gl.COLOR_BUFFER_BIT);
    if (show) {
      common(p.star); gl.uniform1f(p.star.u.uH, this.h * .5); gl.uniform1f(p.star.u.uCalm, o.calm ? 1 : 0); gl.uniform1f(p.star.u.uI, o.gain ?? 1);
      for (const e of show.fx) if (t >= e.t0 && t <= e.t1) { gl.uniform1f(p.star.u.uN, e.N); gl.bindVertexArray(e.vao); gl.drawArraysInstanced(gl.POINTS, 0, e.N, e.n); }
    }
    if (o.drones?.n) {
      common(p.drone); gl.uniform1f(p.drone.u.uH, this.h * .5); gl.bindVertexArray(this.swarm);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.swarmBuf); gl.bufferData(gl.ARRAY_BUFFER, o.drones.buf.subarray(0, o.drones.n * 8), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, o.drones.n);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.smokeT.fb); gl.viewport(0, 0, this.smokeT.w, this.smokeT.h); gl.clear(gl.COLOR_BUFFER_BIT);
    if (show && o.smoke > 0) { common(p.smoke); gl.uniform1f(p.smoke.u.uH, this.smokeT.h * .5); gl.bindVertexArray(show.smoke); gl.drawArrays(gl.POINTS, 0, show.smokeN); }

    gl.bindVertexArray(this.empty);
    let src = this.scene; for (const m of this.mips) { this.pass(p.down, src, m); src = m; }
    for (let i = 4; i >= 0; i--) { // 逐級放大並疊加
      const d = this.ups[i]; this.pass(p.up, src, d); gl.blendFunc(gl.CONSTANT_COLOR, gl.ONE); gl.blendColor(.7, .7, .7, 1);
      this.pass(p.up, this.mips[i], d, true); gl.blendFunc(gl.ONE, gl.ONE); src = d;
      if (i === 3) this.pass(p.up, d, this.wide);
    }
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.w, this.h);
    const f = p.final; gl.useProgram(f.p);
    [['uScene', this.scene.tex], ['uBloom', this.ups[0].tex], ['uWide', this.wide.tex], ['uSmokeT', this.smokeT.tex], ['uCity', this.city]].forEach(([n, x], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(f.u[n], i); });
    gl.uniform1f(f.u.uHz, this.hz); gl.uniform1f(f.u.uTime, o.time % 1000); gl.uniform1f(f.u.uSmoke, o.smoke); gl.uniform1f(f.u.uGain, 1); gl.uniform1f(f.u.uAspect, this.aspect); gl.uniform1f(f.u.uLamp, o.lamp ?? 1); gl.uniform1f(f.u.uFade, o.fade ?? 1); gl.uniform1f(f.u.uMono, o.mono ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  }
}
