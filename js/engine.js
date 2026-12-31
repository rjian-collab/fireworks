// WebGL2 渲染：粒子位置由時間直接解出（無累積狀態），所以可任意拖曳時間軸。
const CAM = { y: 2, z: 350, pitch: 18 * Math.PI / 180 };
const HEAD = `#version 300 es
precision highp float;`;

const PROJECT = `
uniform vec4 uCam; uniform vec2 uLens;
vec4 project(vec3 p){
  vec3 q=p-vec3(0.,uCam.x,uCam.y); float f=-q.z;
  float d=f*uCam.w+q.y*uCam.z, y=q.y*uCam.w-f*uCam.z;
  return vec4(q.x/uLens.x,y/uLens.y,0.,d);
}`;

const STAR_VS = `${HEAD}
layout(location=0) in vec4 aO; layout(location=1) in vec4 aV; layout(location=2) in vec4 aT;
layout(location=3) in vec4 aC; layout(location=4) in vec4 aD; layout(location=5) in vec4 aX;
uniform float uT,uWind,uN,uH,uCalm; out vec3 vC;
${PROJECT}
float h(float n){return fract(sin(n*78.233)*43758.5453);}
void main(){
  float u=uN>1.?float(gl_VertexID)/(uN-1.):0.;
  float lag=aX.x*pow(u,1.35), age=uT-aT.x, sa=age-lag;
  gl_PointSize=1.; vC=vec3(0);
  if(sa<0.||sa>aT.y){gl_Position=vec4(9.,9.,9.,1.);return;}
  float k=aT.z,q=(1.-exp(-k*sa))/k, s=(sa-q)/k*k;
  vec3 p=aO.xyz+aV.xyz*q; p.y-=aT.w/k*s;
  p.x+=uWind*aO.w*(s+lag);
  float r1=h(aX.w*91.+u*37.)-.5, r2=h(aX.w*53.+u*71.)-.5;
  p+=vec3(r1,r2,0.)*lag*1.5; p.y-=lag*lag*.9;
  gl_Position=project(p);
  float life=sa/aT.y;
  float b=aC.w*(1.-smoothstep(.55,1.,life))*exp(-u*aV.w);
  b*=mix(1.,.35+1.3*h(aX.w*17.+u*91.+floor(uT*24.)*.13),step(.02,u));
  b*=1.+1.6*exp(-sa*7.);
  if(aX.z>0.) b*=mix(step(.62,h(floor(age*aX.z+aX.w*7.)+aX.w*331.))*2.2,.75,uCalm);
  vec3 c=mix(aC.rgb,aD.rgb,smoothstep(aD.w-.12,aD.w+.3,sa));
  bool fl=aX.y>10.; if(fl) b*=mix(1.,.25,uCalm);
  float px=aX.y*uH/(uLens.y*gl_Position.w)*(fl?1.:mix(1.,.55,u));
  float m=fl?px:max(px,1.6); b*=min(1.,px*px/(m*m)+.25*float(!fl));
  gl_PointSize=min(m,1000.); vC=c*b+(u<.02&&!fl?vec3(.22)*b:vec3(0));
}`;
const STAR_FS = `${HEAD}
in vec3 vC; out vec4 o;
void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;float a=exp(-r*3.2)*(1.-r);o=vec4(vC*a*3.0,1.);}`;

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
uniform sampler2D uScene,uBloom,uWide,uSmokeT,uCity; uniform float uHz,uTime,uSmoke,uGain,uAspect;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.3+n2(p*4.3+3.)*.2;}
vec3 sky(vec2 p){
  float e=clamp((p.y-uHz)/(1.-uHz),0.,1.);
  vec3 c=mix(vec3(.020,.008,.031),vec3(.0022,.0016,.0095),pow(e,.55));
  c+=vec3(.034,.015,.012)*exp(-e*11.);
  vec2 g=floor(p*vec2(uAspect,1.)*620.); float s=h2(g);
  c+=vec3(.5,.55,.7)*step(.9991,s)*smoothstep(.15,.6,e)*(.2+.5*h2(g+9.));
  return c;
}
vec3 view(vec2 p,float soft){
  vec3 wide=texture(uWide,p).rgb, bl=texture(uBloom,p).rgb;
  vec3 sc=mix(texture(uScene,p).rgb,bl*2.2,soft);
  float d=texture(uSmokeT,p).r*uSmoke;
  d*=.45+1.1*fbm(p*vec2(uAspect,1.)*7.+vec2(-uTime*.05,uTime*.02));
  float tr=exp(-d*.75);
  vec4 ct=texture(uCity,p);
  vec3 back=mix(sky(p),ct.rgb*ct.rgb*.9+wide*.05*ct.a+vec3(.006,.004,.014),ct.a);
  vec3 lit=wide*uGain;
  return back*(.35+.65*tr)+(sc+bl*.7)*uGain*tr+lit*.16+(lit*.85+vec3(.010,.007,.015))*(1.-exp(-d*1.1));
}
vec3 tone(vec3 c){ // 以最大色版壓縮，保留色相，避免白光洗掉金色尾跡
  float m=max(c.r,max(c.g,c.b)); float t=1.-exp(-m*1.35); c*=t/max(m,1e-4);
  return mix(c,vec3(t),smoothstep(1.6,7.,m)*.75);
}
void main(){
  vec3 c;
  if(uv.y>=uHz) c=view(uv,0.);
  else{
    float d=uHz-uv.y, z=.035/(d+.012);
    float w=n2(vec2(uv.x*uAspect*14.*(.4+z*.5),z*34.+uTime*.55))-.5, w2=n2(vec2(uv.x*uAspect*50.,z*90.-uTime*.9))-.5;
    vec2 p=vec2(uv.x+(w*.030+w2*.012)*(.25+d*5.),uHz+d*2.1+(w*.10+w2*.05)*(.2+d*3.));
    vec3 r=view(clamp(p,.001,.999),.65);
    c=r*mix(.62,.34,smoothstep(0.,.22,d))+vec3(.004,.003,.011);
  }
  c=pow(tone(c),vec3(1./2.2));
  o=vec4(c+(h2(gl_FragCoord.xy+fract(uTime))-.5)/255.,1.);
}`;

export class Engine {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    this.canvas = canvas;
    this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    this.p = { star: this.prog(STAR_VS, STAR_FS), smoke: this.prog(SMOKE_VS, SMOKE_FS), down: this.prog(QUAD_VS, DOWN_FS), up: this.prog(QUAD_VS, UP_FS), final: this.prog(QUAD_VS, FINAL_FS) };
    this.empty = gl.createVertexArray();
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
    const s = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.6e6 / (cw * ch)));
    const w = Math.max(2, Math.round(cw * s)), h = Math.max(2, Math.round(ch * s));
    if (w === this.w && h === this.h) return;
    this.w = c.width = w; this.h = c.height = h;
    this.aspect = w / h;
    const v = Math.max(.56, .56 / this.aspect);
    this.lens = [v * this.aspect, v];
    this.hz = .5 - .5 * Math.tan(CAM.pitch) / v;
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
  // 港灣天際線剪影，窗燈以固定亂數產生
  drawCity() {
    const { gl, w, h } = this, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), base = h * (1 - this.hz), u = h * .56 / this.lens[1];
    let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#1a1024'; g.beginPath(); g.moveTo(0, base);
    for (let x = 0; x <= w + 8; x += 8) { const t = x / u; g.lineTo(x, base - u * (.045 + .022 * Math.sin(t * 3.1 + 1) + .012 * Math.sin(t * 7.7))); }
    g.lineTo(w, base); g.fill();
    const win = (x, y, bw, bh, p) => {
      const q = Math.max(1.4, u * .0024), st = q * 2.6;
      for (let yy = y + st; yy < base - st; yy += st) for (let xx = x + q; xx < x + bw - q; xx += st) if (R() < p) {
        g.globalAlpha = .25 + R() * .5; g.fillStyle = ['#d99a55', '#e8c184', '#a58ad8', '#8a6a9c'][R() * 4 | 0]; g.fillRect(xx, yy, q, q);
      }
      g.globalAlpha = 1;
    };
    for (let layer = 0; layer < 2; layer++) for (let x = -u * .02; x < w;) {
      const bw = u * (.014 + R() * .034), bh = u * (layer ? .016 + R() * .042 : .035 + R() * R() * .085);
      g.fillStyle = layer ? '#0d0716' : '#140b20'; g.fillRect(x, base - bh, bw, bh);
      win(x, base - bh, bw, bh, layer ? .2 : .13); x += bw * (layer ? 1.05 : .95) + (R() < .2 ? u * .012 : 0);
    }
    // 分節高塔
    const tx = w * (this.aspect > 1 ? .80 : .84), seg = u * .0165;
    g.fillStyle = '#100819';
    g.fillRect(tx - u * .019, base - u * .05, u * .038, u * .05);
    let y = base - u * .05;
    for (let i = 0; i < 8; i++) {
      g.fillStyle = '#100819'; g.beginPath(); g.moveTo(tx - u * .0125, y); g.lineTo(tx - u * .0165, y - seg); g.lineTo(tx + u * .0165, y - seg); g.lineTo(tx + u * .0125, y); g.fill();
      g.globalAlpha = .75; g.fillStyle = '#b98cff'; g.fillRect(tx - u * .016, y - seg, u * .032, Math.max(1, u * .0012)); g.globalAlpha = 1;
      y -= seg;
    }
    g.fillStyle = '#100819'; g.fillRect(tx - u * .008, y - u * .014, u * .016, u * .014); g.fillRect(tx - u * .0012, y - u * .05, u * .0024, u * .04);
    // 發射平台（駁船）
    const m = u / (2 * .56 * CAM.z * Math.cos(CAM.pitch)), bx = w / 2;
    g.fillStyle = '#07030d'; g.fillRect(bx - 70 * m, base - 2.6 * m, 140 * m, 3.4 * m);
    for (let i = 0; i < 11; i++) g.fillRect(bx + (-60 + i * 12) * m - m, base - 5 * m, 2 * m, 3 * m);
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
  render(show, t, o) {
    const { gl, p } = this;
    const common = q => { gl.useProgram(q.p); gl.uniform1f(q.u.uT, t); gl.uniform1f(q.u.uWind, o.wind); gl.uniform4f(q.u.uCam, CAM.y, CAM.z, Math.sin(CAM.pitch), Math.cos(CAM.pitch)); gl.uniform2f(q.u.uLens, ...this.lens); };
    gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.fb); gl.viewport(0, 0, this.w, this.h); gl.clear(gl.COLOR_BUFFER_BIT);
    if (show) {
      common(p.star); gl.uniform1f(p.star.u.uH, this.h * .5); gl.uniform1f(p.star.u.uCalm, o.calm ? 1 : 0);
      for (const e of show.fx) if (t >= e.t0 && t <= e.t1) { gl.uniform1f(p.star.u.uN, e.N); gl.bindVertexArray(e.vao); gl.drawArraysInstanced(gl.POINTS, 0, e.N, e.n); }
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
    gl.uniform1f(f.u.uHz, this.hz); gl.uniform1f(f.u.uTime, o.time % 1000); gl.uniform1f(f.u.uSmoke, o.smoke); gl.uniform1f(f.u.uGain, o.gain ?? 1); gl.uniform1f(f.u.uAspect, this.aspect);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  }
}
