const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/mesher.worker-Cv4vB6PB.js","assets/index-CtKl30AL.js","assets/index-BAO2y9LS.css","assets/three.module-ctKqzm-X.js","assets/EffectComposer-CgznsPL2.js","assets/CopyShader-BzTUYzf6.js","assets/ShaderPass-DvuJtNTQ.js","assets/Pass-BVMcjZox.js","assets/RenderPass-BbtnzJqB.js","assets/UnrealBloomPass--4iPEf_B.js"])))=>i.map(i=>d[i]);
import{a2 as Ve}from"./index-CtKl30AL.js";import{Q as ea,o as ta,X as oa,V as me,r as Le,D as qo,x as go,w as yo,v as kt,L as et,b as Mo,J as aa,m as So,g as Tt,p as bo,ae as At,G as _t,ab as na,l as xe,af as ia,B as sa,f as ra,M as we,W as Ro,N as Po,U as Fo,ag as la,ah as ua,ai as ca,aj as pa,a6 as va,F as U,I as qt,s as Oe,ak as ma,al as fa,R as Do,u as Eo,z as ha,A as Rt,n as da,ad as xa,P as wa,t as zo,am as ga,a4 as ya,H as Ma,K as Co,C as Sa,an as ba,O as Pa,ao as za}from"./three.module-ctKqzm-X.js";var Ca=(n=>(n[n.Air=0]="Air",n[n.Cube=1]="Cube",n[n.Partial=2]="Partial",n[n.Glass=3]="Glass",n))(Ca||{});const ln=65535,Ao=[5,2,4,1,3,0];async function un(n,v){const f=await fetch(n);if(!f.ok||!f.body)throw new Error("мир не загрузился: "+f.status);const r=Number(f.headers.get("content-length"))||4e5,S=f.body.getReader(),l=[];let y=0;for(;;){const{done:C,value:c}=await S.read();if(C)break;l.push(c),y+=c.length,v==null||v(Math.min(1,y/r))}const M=new Uint8Array(y);let z=0;for(const C of l)M.set(C,z),z+=C.length;return M}async function cn(n){if(n[0]!==31||n[1]!==139)return n;const v=new Blob([n]).stream().pipeThrough(new DecompressionStream("gzip"));return new Uint8Array(await new Response(v).arrayBuffer())}function pn(n){const v=new DataView(n.buffer,n.byteOffset,n.byteLength);if(v.getUint32(0,!1)!==1314019121)throw new Error("не тот файл мира");const f=v.getUint32(4,!0),r=8+f,S=JSON.parse(new TextDecoder().decode(n.subarray(8,r))),l=u=>{const[A,B]=S.sections[u];return n.subarray(r+A,r+A+B)},[y,M,z]=S.dims,C=l("mats"),c=l("states"),m=l("boxes"),h=c.length/6,s=m.length/18,b=new Uint8Array(h),k=new Uint8Array(h),_=new Uint16Array(h),F=new Uint8Array(h);for(let u=0;u<h;u++)b[u]=c[u*6],k[u]=c[u*6+1],_[u]=c[u*6+2]|c[u*6+3]<<8,F[u]=c[u*6+4];const V=new Uint8Array(s*6),D=new Uint16Array(s*6);for(let u=0;u<s;u++)for(let A=0;A<6;A++)V[u*6+A]=m[u*18+A],D[u*6+A]=m[u*18+6+A*2]|m[u*18+7+A*2]<<8;const P=new Uint16Array(y*M*z),d=l("ids"),w=l("lens"),x=y*z;let a=0,i=0;for(let u=0;u<z;u++)for(let A=0;A<y;A++){let R=(u&1?y-1-A:A)+y*u,oe=0;for(;oe<M;){let L=d[a++];if(L>127){let j=7,H;L&=127;do H=d[a++],L|=(H&127)<<j,j+=7;while(H>127)}let G=w[i++];if(G>127){let j=7,H;G&=127;do H=w[i++],G|=(H&127)<<j,j+=7;while(H>127)}if(L)for(let j=0;j<G;j++,R+=x)P[R]=L;else R+=x*G;oe+=G}}return{head:S,W:y,H:M,D:z,vox:P,mats:C,nMats:C.length/8,kind:b,light:k,boxStart:_,boxCount:F,boxPos:V,boxMat:D}}const No=`
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DArray; precision highp sampler2DShadow;
uniform vec3 uCam; uniform vec2 uRes; uniform float uTime, uHdr, uExposure, uBand, uStars;
uniform vec3 uZen, uHor, uNadir, uGlow, uGlowDir; uniform sampler2D uNoise;
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hash13(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
// небо: от зарева у горизонта к густому зениту; горизонт опущен (uBand), потому что камера смотрит сверху
vec3 skyColor(vec3 d){
  float h = d.y - uBand;
  vec3 c = mix(uHor, uZen, 1. - exp(-max(h, 0.) * 5.2));
  c = mix(c, uNadir, 1. - exp(min(h, 0.) * 5.));
  float s = max(dot(normalize(d.xz + vec2(1e-5)), uGlowDir.xz), 0.);
  return c + uGlow * (.07 + .93 * s * s * s) * exp(-abs(h) * (h > 0. ? 8. : 14.));
}
vec3 aces(vec3 v){
  v = mat3(.59719,.07600,.02840, .35458,.90834,.13383, .04823,.01566,.83777) * (v / .6);
  v = (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081);
  return clamp(mat3(1.60475,-.10208,-.00327, -.53108,1.10813,-.07276, -.07367,-.00605,1.07602) * v, 0., 1.);
}
vec3 grade(vec3 c){
  vec2 q = gl_FragCoord.xy / uRes * 2. - 1.;
  c = aces(c * uExposure * (1. - .20 * dot(q, q) * dot(q, q) * .5));
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c));
}
vec4 finish(vec3 c, float a){
  if (uHdr > .5) return vec4(c, a);
  return vec4(grade(c) + (hash12(gl_FragCoord.xy + fract(uTime) * 61.) - .5) / 255., a);
}`,Lo=`
uniform sampler3D uVol; uniform sampler2DShadow uShadow; uniform mat4 uShadowM; uniform vec3 uOrg, uVolK, uSunDir, uSunCol, uAmbUp, uAmbDn, uAmbSide;
uniform float uLamp, uShadowTexel; uniform vec4 uFlashP[3]; uniform vec3 uFlashC[3];
float tap(vec3 q, float x, float y){ return textureLod(uShadow, vec3(q.xy + vec2(x, y) * uShadowTexel * 1.4, q.z), 0.); }
float shadowAt(vec3 p, vec3 n){
  vec3 q = (uShadowM * vec4(p + n * .13, 1.)).xyz;
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.;
  q.z -= .0004;
  return (tap(q, 0., 0.) * 2. + tap(q, -1., 0.) + tap(q, 1., 0.) + tap(q, 0., -1.) + tap(q, 0., 1.) + (tap(q, -1., -1.) + tap(q, 1., -1.) + tap(q, -1., 1.) + tap(q, 1., 1.)) * .5) / 8.;
}
vec4 volumeAt(vec3 p){ return textureLod(uVol, ((p - uOrg) * uVolK).xzy, 0.); }     // Lod — чтобы видеодрайвер не считал производные в циклах
vec3 lampOf(vec3 v){ vec3 l = v * v * 4. * uLamp; return l / (1. + 2.6 * max(l.r, max(l.g, l.b))); }   // у самой лампы не выжигаем снег добела
vec3 ambient(vec3 n){ return mix(uAmbDn, uAmbUp, n.y * .5 + .5) + uAmbSide * max(dot(n, normalize(vec3(uGlowDir.x, .25, uGlowDir.z))), 0.); }
vec3 flashes(vec3 p, vec3 n, float open){
  vec3 s = vec3(0.);
  for (int i = 0; i < 3; i++) { vec3 q = uFlashP[i].xyz - p; float d2 = dot(q, q); s += uFlashC[i] * uFlashP[i].w * (.3 + .7 * max(dot(n, q) / sqrt(d2 + 1.), 0.)) / (1. + d2 * .0004); }
  return s * (.25 + .75 * open);
}`,ko=`
uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uCam, uOrg; uniform highp sampler2D uMat; uniform float uPx;
in uvec4 aV;
flat out vec3 vCol; flat out vec4 vProp; flat out float vEmit; flat out int vD; out vec3 vPos;
void main(){
  int info = int(aV.w), m = info >> 3; vD = info & 7;
  vec4 a = texelFetch(uMat, ivec2(m, 0), 0), b = texelFetch(uMat, ivec2(m, 1), 0);
  vCol = pow(a.rgb, vec3(2.2)); vEmit = a.a; vProp = b * 255.;
  vec3 p = uOrg + vec3(uvec3(aV.x & 0x7fffu, aV.y, aV.z & 0x7fffu)) / 16.;
  vPos = p;
  // прямоугольники разного размера стыкуются с волосяными щелями — чуть раздвигаем края
  float e = distance(p, uCam) * uPx * .35, u = (aV.x & 0x8000u) != 0u ? e : -e, v = (aV.z & 0x8000u) != 0u ? e : -e;
  p += vD < 2 ? vec3(u, 0., v) : vD < 4 ? vec3(u, v, 0.) : vec3(0., v, u);
  // в раздвинутом крае соседи лежат в одной плоскости: у каждого материала своя глубина (доли пикселя), иначе граница идёт зубчиками
  p += (p - uCam) * (uPx * .6 * fract(float(m) * .618034));
  gl_Position = projectionMatrix * (viewMatrix * vec4(p, 1.));
}`,To=Lo+`
uniform sampler3D uShade; uniform sampler2DArray uDetail; uniform vec3 uShadeK, uCloudHi; uniform float uFogK, uEmitK, uGlass, uSpark, uPortX; uniform vec4 uPort;
flat in vec3 vCol; flat in vec4 vProp; flat in float vEmit; flat in int vD; in vec3 vPos;
out vec4 oC;
const vec3 NN[6] = vec3[6](vec3(0,-1,0), vec3(0,1,0), vec3(0,0,-1), vec3(0,0,1), vec3(-1,0,0), vec3(1,0,0));
void main(){
  vec3 N = NN[vD], V = uCam - vPos; float dist = length(V); V /= dist;
  vec2 uv = vD < 2 ? vPos.xz : vD < 4 ? vPos.xy : vPos.zy;
  // «пиксельный» рисунок поверхности: резкий вблизи, растворяется вдали
  vec2 px = uv * 16., w = max(fwidth(px), 1e-4), f = fract(px);
  vec2 sharp = (floor(px) + clamp(f / w, 0., .5) + clamp((f - 1.) / w + .5, 0., .5)) / 16.;
  float det = textureGrad(uDetail, vec3(sharp, vProp.x), dFdx(uv), dFdy(uv)).r * 2. - 1.;
  float rnd = hash13(floor(vPos - N * .03) + 7.), blockPx = 1. / max(fwidth(uv.x), fwidth(uv.y));
  vec3 alb = vCol * (1. + (rnd - .5) * 2. * (vProp.z / 255.) * smoothstep(.5, 2.5, blockPx)) * (1. + det * .5);

  float occ = textureLod(uShade, ((vPos + N * .5 - uOrg) * uShadeK).xzy, 0.).r;
  float ao = 1. - .64 * smoothstep(0., .95, occ);
  vec4 L = volumeAt(vPos + N * 1.05);
  vec3 lamp = lampOf(L.rgb); float open = L.a;

  bool snow = vProp.x == 1.;
  float nl = dot(N, uSunDir), sh = nl > -.12 ? shadowAt(vPos, N) : 0.;
  float wrap = snow ? clamp((nl + .12) / 1.12, 0., 1.) : max(nl, 0.);
  vec3 lit = ambient(N) * (.28 + .72 * open) * ao + uSunCol * wrap * sh * mix(1., ao, .35) + lamp * mix(.5, 1., ao) + flashes(vPos, N, open)
    + uCloudHi * (.24 - .18 * N.y) * smoothstep(64., 14., vPos.y);     // облака подсвечивают остров снизу
  vec3 c = alb * lit;

  float gl = vProp.y / 255.;                                           // лёд, вода, стекло, металл: отражение неба и ламп
  if (gl > .02) {
    bool ice = vProp.x == 11. && N.y > .5 && uGlass < .5;
    if (ice) {                                                         // тонкие царапины на льду
      vec2 p = vPos.xz; float t = 0., w = max(fwidth(p.x) + fwidth(p.y), .03);
      for (int i = 0; i < 3; i++) { vec2 o = vec2(hash12(vec2(float(i), 4.)), hash12(vec2(float(i), 9.))) * 60. - 30.; float r = length(p - uPort.xy.yx * vec2(0., 1.) - o) / 2.6; t += (1. - smoothstep(w * .5, w * 1.3, abs(fract(r) - .5) * 2.6)) * step(.45, hash12(vec2(floor(r), float(i)))) * smoothstep(.45, .7, textureLod(uNoise, p * .031 + float(i) * .37, 0.).g); }
      c += lit * vec3(.42, .46, .50) * min(t, 1.) * min(1., .05 / w) * .8;
    }
    vec3 R = reflect(-V, N); float nv = max(dot(N, V), 0.), fr = ice ? .10 + pow(1. - nv, 2.4) : pow(1. - nv, 4.);
    vec3 env = skyColor(normalize(vec3(R.x, max(R.y, .02) + uBand, R.z))) * open + lamp * .35;
    if (gl > .5 && uGlass < .5) for (int i = 1; i < 5; i++) env += lampOf(volumeAt(vPos + N + R * float(i * i) * 2.2).rgb) * .42;
    if (N.y > .5 && R.x < 0. && vPos.x > uPortX) {                     // портал отражается во льду и воде
      float t = (uPortX - vPos.x) / R.x; vec3 h = vPos + R * t;
      env += vec3(.50, .17, 1.) * 2.6 * (1. - smoothstep(.55, 1.25, length((h.zy - uPort.xy) / uPort.zw))) * exp(-t * .012);
    }
    c = mix(c, env, gl * (.10 + .75 * fr)) + uSunCol * sh * pow(max(dot(R, uSunDir), 0.), 60.) * gl * 1.5;
  }
  if (snow && uSpark > 0.) {                                           // искры на снегу
    float r = hash13(floor(vPos * 16. + N * .5)), tw = .5 + .5 * sin(uTime * 1.7 + r * 5e4);
    c += (uSunCol * sh * .9 + lamp * .8 + uAmbUp * .5) * step(.9978, r) * pow(tw, 6.) * smoothstep(50., 12., dist) * uSpark * 2.6;
  }
  if (vEmit > 0.) c += vCol * vEmit * uEmitK * (.88 + .12 * det + .08 * sin(uTime * 1.3 + rnd * 40.));

  vec3 fc = skyColor(-V);
  float low = smoothstep(44., -36., vPos.y);                           // низ острова тонет в дымке облаков
  c = mix(c, uNadir * 1.15 + uHor * .10, low * .72);
  c = mix(c, fc, clamp(1. - exp(-pow(max(dist - 60., 0.) * uFogK, 1.4)), 0., .92));
  oC = finish(c, uGlass > .5 ? .62 : 1.);
}`,Aa=`
uniform mat4 uVP; uniform vec3 uOrg; in uvec4 aV;
void main(){ gl_Position = uVP * vec4(uOrg + vec3(uvec3(aV.x & 0x7fffu, aV.y, aV.z & 0x7fffu)) / 16., 1.); }`,ka="precision lowp float; out vec4 o; void main(){ o = vec4(1.); }",Ta=`
uniform mat4 viewMatrix, projectionMatrix; in vec3 position; out vec3 vDir;
void main(){ vDir = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,_a=`
uniform vec3 uMoonDir, uMoonCol; uniform float uAurora, uMoonR, uPx; in vec3 vDir; out vec4 oC;
// занавес сияния: a — направление по кругу (0…1), h — высота; нижний край изгибается складками, вверх от него тянутся лучи
vec3 curtain(float a, float h, vec4 s){                                // s: сдвиг узора, высота края, яркость, скорость
  float t = uTime * .0045 * s.w, f = textureLod(uNoise, vec2(a * 2. + s.x, t + s.x), 2.).r - .5, g = textureLod(uNoise, vec2(a * 7. + s.x * 3., t * 1.7), 1.).g - .5;
  float y = h - s.y - f * .34 - g * .050, b = a + f * .10 + g * .012;
  float ray = textureLod(uNoise, vec2(b * 23., t * 2.6 + s.x), 1.).g * .72 + textureLod(uNoise, vec2(b * 61., t * 3.7), 1.).r * .28; ray = smoothstep(.24, .80, ray);
  float gate = smoothstep(.30, .70, textureLod(uNoise, vec2(a * 3. + s.x * 5., t * .8 + .37), 3.).r);
  float lum = smoothstep(-.016, .010, y) * exp(-max(y, 0.) * mix(13., 5.6, ray)) * mix(.38, 1., ray) * gate * s.z * .74;
  return mix(mix(vec3(.12, .95, .56), vec3(.10, .55, .75), smoothstep(.0, .10, y)), vec3(.62, .22, .95), smoothstep(.07, .24, y)) * lum;
}
void main(){
  vec3 d = normalize(vDir), c = skyColor(d); float h = d.y - uBand;
  if (uStars > .01) {                                                  // по одной звезде в клетке сферы
    vec2 g = vec2(atan(d.z, d.x) * 30., d.y * 36.), id = floor(g), q = fract(g) - .5;
    float r = hash12(id + 3.), sz = mix(.010, .050, pow(hash12(id + 9.), 6.));
    q -= (vec2(hash12(id + 1.), hash12(id + 2.)) - .5) * .8; q.x *= sqrt(max(1. - d.y * d.y, .05));
    float aa = fwidth(g.y) * .75, s = (1. - smoothstep(sz, sz + aa, length(q))) * step(.45, r) * (.65 + .35 * sin(uTime * (1. + r * 2.) + r * 50.));
    c += mix(vec3(.75, .82, 1.), vec3(1., .86, .7), hash12(id + 5.)) * s * uStars * smoothstep(.0, .22, h) * 1.5;
  }
  if (uAurora > .01 && h > 0.) {                                       // северное сияние
    float a = atan(d.z, d.x) / 6.2831853;
    c += (curtain(a, h, vec4(.13, .20, 1., 1.)) + curtain(a, h, vec4(.57, .34, .55, .7)) + curtain(a, h, vec4(.81, .09, .30, 1.4))) * smoothstep(.0, .07, h) * uAurora;
  }
  // луна — квадратная, как в игре
  vec3 mx = normalize(cross(vec3(0, 1, 0), uMoonDir)), my = cross(uMoonDir, mx);
  float mz = dot(d, uMoonDir);
  if (mz > .3 && uMoonCol.r > .002) {
    vec2 m = vec2(dot(d, mx), dot(d, my)) / mz / uMoonR; float r = max(abs(m.x), abs(m.y)), a = uPx / uMoonR;
    float face = 1. - smoothstep(1. - a, 1. + a, r), crater = .80 + .20 * step(.38, hash12(floor(m * 4. + 20.)));
    c = mix(c, skyColor(d) + uMoonCol * crater, face) + uMoonCol * (.05 / (1. + dot(m, m) * .6) + .008 / (1. + dot(m, m) * .04)) * (1. - face);
  }
  oC = finish(c, 1.);
}`,qa=`
uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uMid; uniform vec2 uSeaY; in vec3 position; out vec3 vP; flat out float vK;
void main(){ vK = position.y; vP = vec3(position.x + uMid.x, mix(uSeaY.x, uSeaY.y, vK), position.z + uMid.z); gl_Position = projectionMatrix * (viewMatrix * vec4(vP, 1.)); }`,Ra=`
uniform vec3 uMid, uCloudHi, uCloudLo; uniform vec2 uSeaY; uniform float uSeaSoft, uSeaStep; in vec3 vP; flat in float vK; out vec4 oC;
vec2 gx, gy;
float puff(vec2 q){ return textureGrad(uNoise, q, gx, gy).r * .70 + textureGrad(uNoise, q * 3.7 + vec2(.31, uTime * .0012), gx * 3.7, gy * 3.7).g * .30; }
void main(){
  vec2 q = vP.xz * .00125 + uTime * vec2(.00085, .00035); gx = dFdx(q); gy = dFdy(q);
  // слой смотрим не на его высоте, а на случайной рядом, вдоль луча зрения — иначе слои видны полосками
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy + mod(floor(uTime * 60.), 8.) * 5.588238 + vK * 97., vec2(.06711056, .00583715)))) - .5;
  vec2 s = (vP.xz - uCam.xz) / min(vP.y - uCam.y, -1.) * j * uSeaStep * (uSeaY.y - uSeaY.x); q += s * min(1., 26. / (length(s) + .001)) * .00125;
  float n = puff(q), r = length(vP.xz - uMid.xz);
  float k = clamp(vK + j * uSeaStep, 0., 1.), th = mix(.30, .74, k * k * .55 + k * .45) + smoothstep(330., 60., r) * .05;
  float a = smoothstep(th, th + uSeaSoft, n) * (1. - smoothstep(330., 780., r));
  if (a < .004) discard;
  float lit = clamp(.42 + (n - puff(q + uGlowDir.xz * .011)) * 3.2, 0., 1.);
  vec3 c = mix(uCloudLo, uCloudHi, clamp(lit * .75 + vK * .45 - .15, 0., 1.));
  c += vec3(.30, .12, .62) * exp(-r * r / 9000.) * .22 * uStars;       // отсвет кристаллов под островом
  vec3 V = vP - uCam; float d = length(V);
  oC = finish(mix(c, skyColor(V / d), clamp((d - 260.) / 760., 0., .85)), a);
}`,Fa=`
uniform mat4 viewMatrix, projectionMatrix; uniform float uTime; in vec3 position; in vec4 iP; in vec2 iS; out vec2 vQ; flat out vec2 vS;
void main(){
  vQ = position.xy; vS = iS; vec3 c = iP.xyz; c.x += sin(uTime * .021 + iS.y * 30.) * 9.; c.y += sin(uTime * .05 + iS.y * 50.) * 1.2;
  vec4 p = viewMatrix * vec4(c, 1.); p.xy += position.xy * iP.w * vec2(1., .42); gl_Position = projectionMatrix * p;
}`,Da=`
uniform vec3 uCloudHi, uCloudLo; in vec2 vQ; flat in vec2 vS; out vec4 oC;
void main(){
  vec2 q = vQ * vec2(.16, .09) + vS.y * 7.; float n = texture(uNoise, q + uTime * .0015).r * .7 + texture(uNoise, q * 3.1).g * .3;
  float a = smoothstep(.30, .85, n * 1.15 + .42 - dot(vQ, vQ) * .95 - max(-vQ.y, 0.) * .25) * vS.x;
  if (a < .004) discard;
  oC = finish(mix(uCloudLo, uCloudHi, clamp(.35 + vQ.y * .55 + (n - .5) * .9, 0., 1.)), a);
}`,Ea=`
precision highp sampler3D;
uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uCam, uOrg, uShadeK; uniform sampler3D uShade; uniform float uPx, uTime, uHalo; in vec3 position; in vec3 aCol; in vec3 aSet;
out vec3 vC;
void main(){                                                          // aSet: размер в блоках, фаза, глубина мигания
  vec3 d = uCam - position; float l = length(d), go = .9, way = 1.; d /= l;
  // выдвигаем ореол к камере, пока на пути нет блоков: иначе стена рядом срезает свечение по прямой линии
  for (int i = 0; i < 5; i++) { way *= 1. - smoothstep(.3, .7, textureLod(uShade, ((position + d * (1.2 + float(i) * .5) - uOrg) * uShadeK).xzy, 0.).r); go += way * .5; }
  vec3 p = position + d * min(go, l * .5);
  float b = 1. - aSet.z * (1. - smoothstep(.15, .85, .5 + .5 * sin(uTime * 1.9 + aSet.y * 6.283)));
  vC = aCol * b * uHalo * mix(1., .62, smoothstep(70., 260., l));
  gl_Position = projectionMatrix * (viewMatrix * vec4(p, 1.)); gl_PointSize = max(aSet.x / (l * uPx), 2.);
}`,Na=`
in vec3 vC; out vec4 oC;
void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; float k = 1. - r; oC = vec4(finish(vC * (k * k * k * .55 + exp(-r * 26.) * 1.1), 1.).rgb, 1.); }`,La=`
uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uCam, uBox, uFwd, uAmbUp; uniform float uPx, uTime, uSize; in vec4 position; out vec4 vC;
void main(){
  float t = uTime; vec3 p = position.xyz * uBox;
  p += vec3(t * 1.25 + sin(t * .7 + position.w * 40.) * .9, -t * (1.7 + position.w * 1.5), t * .55 + cos(t * .6 + position.w * 70.) * .9);
  vec3 c = uCam + uFwd * uBox.x * .42; p = c + mod(p - c, uBox) - uBox * .5;
  vec4 v = viewMatrix * vec4(p, 1.); float d = max(-v.z, .01);
  vec3 e = abs(p - c) / (uBox * .5);
  float s = uSize * (.6 + position.w * .8) / (d * uPx);
  vC = vec4(uAmbUp * 2.1 + .10, smoothstep(1.5, 5., d) * (1. - smoothstep(.75, 1., max(e.x, max(e.y, e.z)))) * clamp(s * .55, .15, 1.) * .85);
  gl_Position = projectionMatrix * v; gl_PointSize = clamp(s, 1.6, 26.);
}`,Va=`
in vec4 vC; out vec4 oC; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float a = smoothstep(1., .25, length(q)) * vC.a; if (a < .01) discard; oC = finish(vC.rgb, a); }`,Oa=`
uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uCam, uAmbUp, uSunCol; uniform float uPx, uTime, uLamp; in vec3 position; in vec2 aS; out vec4 vC; flat out float vR;
void main(){
  float k = fract(uTime * .055 + aS.x), h = k * 15.;
  vec3 p = position + vec3(k * k * 11. + sin(k * 9. + aS.y * 20.) * .7 * k, h, k * k * 4.5 + cos(k * 8. + aS.y * 33.) * .7 * k);
  vec3 amb = uAmbUp * 1.25 + uSunCol * .16;
  vC = vec4(mix(amb + vec3(1., .45, .15) * uLamp * .10, amb, smoothstep(0., .25, k)), smoothstep(0., .10, k) * pow(1. - k, 1.4) * .34); vR = aS.y * 9. + k * .8;
  float d = distance(p, uCam); gl_Position = projectionMatrix * (viewMatrix * vec4(p, 1.)); gl_PointSize = min(mix(1.4, 9., sqrt(k)) / (d * uPx), 900.);
}`,Ia=`
in vec4 vC; flat in float vR; out vec4 oC;
void main(){ vec2 q = gl_PointCoord * 2. - 1.; float n = texture(uNoise, gl_PointCoord * .22 + vR).r; float a = smoothstep(1., .15, length(q) + (n - .5) * 1.1) * vC.a; if (a < .004) discard; oC = finish(vC.rgb * (.8 + n * .5), a); }`,Ba=`
uniform mat4 viewMatrix, projectionMatrix; in vec3 position; out vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * (viewMatrix * vec4(position, 1.)); }`,Ga=`
uniform vec4 uPort; in vec3 vP; out vec4 oC;
void main(){                                                          // вихрь, нарезанный на «пиксели» 1/8 блока
  vec2 q = (floor(vP.zy * 8.) / 8. + .0625 - uPort.xy) / uPort.zw; float r = length(q), t = uTime * .24;
  float a = 3.1 * (1. - r) + t * 1.5; vec2 p = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
  float n1 = texture(uNoise, p * .20 + vec2(t * .021, -t * .013)).r, n2 = texture(uNoise, p * .41 - vec2(t * .017, t * .024) + n1 * .12).g;
  float v = smoothstep(.36, .86, n1 * .6 + n2 * .5), ring = .5 + .5 * sin(r * 10. - uTime * 1.4 + n1 * 7.);
  vec3 c = mix(vec3(.030, .004, .14), vec3(.30, .070, .82), v) + vec3(.80, .42, 1.) * pow(v, 6.) * .8 + vec3(.26, .08, .75) * ring * .22 * max(1. - r, 0.);
  c += vec3(.50, .20, 1.) * smoothstep(.74, 1.08, r) * .32;
  oC = finish(c * (1.30 + .15 * sin(uTime * .9)), 1.);
}`,Ua=`
uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uCam; uniform vec4 uPort; uniform float uPx, uTime, uPortX; in vec4 position; out vec3 vC;
void main(){                                                          // искры, которые портал выдувает на площадь
  float k = fract(uTime * (.05 + position.w * .05) + position.w * 13.), a = position.x * 6.283 + k * (2. + position.z * 3.), r = sqrt(position.y) * (1. - k * .25);
  vec3 p = vec3(uPortX + .4 + k * (9. + position.z * 9.), uPort.y + sin(a) * r * uPort.w * .9 - k * k * 5., uPort.x + cos(a) * r * uPort.z * .9);
  float d = distance(p, uCam); vC = mix(vec3(.75, .32, 1.), vec3(.95, .75, 1.), position.z) * sin(k * 3.1416) * 1.6 * smoothstep(16., 40., d);     // вблизи камеры искра — просто блёклый квадрат
  gl_Position = projectionMatrix * (viewMatrix * vec4(p, 1.)); gl_PointSize = max((.18 + position.z * .16) / (d * uPx), 1.5);
}`,ja="in vec3 vC; out vec4 oC; void main(){ vec2 q = abs(gl_PointCoord * 2. - 1.); float a = 1. - smoothstep(.55, 1., max(q.x, q.y)); oC = vec4(finish(vC * a, 1.).rgb, 1.); }",Ha=`
uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uCam; uniform float uPx, uTime; uniform vec4 uShell[9]; uniform vec4 uShellC[9]; in vec4 position; in vec3 aI; out vec3 vC;
void main(){                                                          // aI: номер заряда, номер искры 0…1, отставание в хвосте 0…1
  int i = int(aI.x); vec4 s = uShell[i]; float t = uTime - s.w; vec3 p = s.xyz; float I = 0., sz = 1.;
  if (t < 0. && t > -1.5) {                                           // ракета с хвостом
    float k = -t + aI.y * .28; p.y -= 62. * pow(k / 1.5, 1.25) ; p.xz += position.xz * aI.y * .5;
    I = step(aI.y, .30) * step(aI.z, 0.) * (1. - aI.y * 3.2) * step(k, 1.5) * 1.4; sz = .55; vC = vec3(1., .72, .36) * I;
  } else if (t >= 0. && t < 3.6) {                                     // в первый миг все искры в одной точке — приглушаем, чтобы не слепило
    float R = uShellC[i].w * (position.w < .22 ? .5 : .82 + .18 * position.w), q = max(t - aI.z * .20, 0.); p += position.xyz * R * (1. - exp(-2.6 * q)) - vec3(0., 1., 0.) * (q * q * R * .07);
    float tw = t > 1.1 ? .55 + .45 * sin(uTime * 26. + aI.y * 200.) : 1.; I = exp(-t * 1.15) * tw * smoothstep(3.6, 2.4, t) * (1. - aI.z * .85) * mix(.10, 1., smoothstep(0., .5, t)); sz = mix(1.25, .6, min(t * .5, 1.)) * (1. - aI.z * .35) * (.6 + R * .02);
    vC = mix(vec3(1.), uShellC[i].rgb, smoothstep(0., .22, t)) * I * 3.2;
  } else { gl_Position = vec4(0., 0., 2., 1.); gl_PointSize = 0.; vC = vec3(0.); return; }
  float d = distance(p, uCam); gl_Position = projectionMatrix * (viewMatrix * vec4(p, 1.)); gl_PointSize = max(sz * 1.5 / (d * uPx), 1.6);
}`,Wa="in vec3 vC; out vec4 oC; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; oC = vec4(finish(vC * (exp(-r * 9.) + (1. - r) * .18), 1.).rgb, 1.); }",Ka=`
uniform mat4 viewMatrix, projectionMatrix; in vec3 position, normal; in vec2 aPart; in vec4 iA, iB; in vec3 iJ, iT, iH;
out vec3 vP, vN; flat out vec3 vCol;
vec3 rx(vec3 p, float a){ float s = sin(a), c = cos(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
void main(){                                                          // iA: место и поворот; iB: фаза шага, размах, наклон, коньки
  int part = int(aPart.x), slot = int(aPart.y); float sw = sin(iB.x) * iB.y;
  float a = part == 2 || part == 5 ? sw : part == 3 || part == 4 ? -sw : 0.;
  if (iB.w > .5 && (part == 2 || part == 3)) a = -.75 + a * .45;
  vec3 piv = part == 2 ? vec3(-6., 22., 0.) : part == 3 ? vec3(6., 22., 0.) : part == 4 ? vec3(-2., 12., 0.) : part == 5 ? vec3(2., 12., 0.) : vec3(0.);
  vec3 p = rx(position - piv, a) + piv, n = rx(normal, a);
  if (iB.w > .5 && part > 3) p.x += max(0., (part == 4 ? -1. : 1.) * sin(iB.x)) * (part == 4 ? -1. : 1.) * (12. - position.y) * .28;
  if (part < 4) { p = rx(p - vec3(0., 12., 0.), iB.z) + vec3(0., 12., 0.); n = rx(n, iB.z); }
  p.y += abs(cos(iB.x)) * iB.y * .9 + iB.w * 1.4;
  float s = sin(iA.w), c = cos(iA.w); mat2 r = mat2(c, -s, s, c);
  p.xz = r * p.xz; n.xz = r * n.xz;
  vP = iA.xyz + p * .0586; vN = n;
  vCol = slot == 0 ? vec3(.80, .52, .37) : slot == 1 ? vec3(.10, .055, .035) : slot == 2 ? iJ : slot == 3 ? iT : slot == 4 ? iH : slot == 5 ? vec3(.045, .035, .04) : slot == 6 ? vec3(.85, .85, .88) : vec3(.02);
  gl_Position = projectionMatrix * (viewMatrix * vec4(vP, 1.));
}`,Qa=Lo+`
in vec3 vP, vN; flat in vec3 vCol; out vec4 oC;
void main(){
  vec3 N = normalize(vN); vec4 L = volumeAt(vP + N * .8);
  vec3 lit = ambient(N) * (.30 + .70 * L.a) + uSunCol * max(dot(N, uSunDir), 0.) * shadowAt(vP + vec3(0., .3, 0.), N) + lampOf(L.rgb) * (.75 + .25 * N.y) + flashes(vP, N, L.a);
  oC = finish(vCol * lit, 1.);
}`,Ya=`
uniform mat4 viewMatrix, projectionMatrix; in vec3 position; in vec4 iA; out vec2 vQ;
void main(){ vQ = position.xz; gl_Position = projectionMatrix * (viewMatrix * vec4(iA.xyz + vec3(position.x * .62, .035, position.z * .62), 1.)); }`,Xa="in vec2 vQ; out vec4 oC; void main(){ oC = vec4(.03, .015, .06, smoothstep(1., .1, length(vQ)) * .55); }",Za=`
uniform sampler2D tDiffuse; in vec2 vUv; out vec4 oC;
void main(){ oC = vec4(grade(texture(tDiffuse, vUv).rgb) + (hash12(gl_FragCoord.xy + fract(uTime) * 61.) - .5) / 255., 1.); }`,$e=[{t:0,az:140,el:38,gaz:40,sun:[2.7,2.45,2.1],zen:[.07,.19,.52],hor:[.2,.41,.88],nad:[.28,.45,.84],glow:[.5,.42,.28],chi:[1.55,1.47,1.44],clo:[.34,.47,.86],up:[.46,.58,.86],dn:[.24,.25,.32],side:[.1,.09,.06],lamp:.5,emit:.7,halo:.25,stars:0,aurora:0,fog:4e-4,exp:.7,moon:0,maz:5,mel:.1},{t:.32,az:134,el:24,gaz:36,sun:[2.9,2,1.25],zen:[.09,.12,.4],hor:[.66,.46,.6],nad:[.46,.36,.6],glow:[.9,.5,.2],chi:[1.3,.92,.8],clo:[.4,.34,.6],up:[.36,.38,.66],dn:[.24,.19,.27],side:[.3,.19,.12],lamp:.9,emit:.9,halo:.5,stars:0,aurora:0,fog:.001,exp:.7,moon:0,maz:5,mel:.1},{t:.5,az:130,el:17,gaz:32,sun:[2.8,1.35,.7],zen:[.045,.038,.17],hor:[.4,.2,.36],nad:[.18,.11,.28],glow:[1.3,.58,.2],chi:[1,.52,.46],clo:[.16,.1,.28],up:[.24,.2,.46],dn:[.17,.11,.2],side:[.42,.2,.14],lamp:1.4,emit:1.1,halo:.8,stars:.12,aurora:0,fog:.0011,exp:.86,moon:.35,maz:5,mel:.13},{t:.66,az:128,el:21,gaz:30,sun:[1.05,.62,.66],zen:[.018,.011,.066],hor:[.15,.074,.235],nad:[.046,.026,.105],glow:[.86,.38,.19],chi:[.42,.22,.38],clo:[.046,.028,.11],up:[.135,.108,.305],dn:[.072,.048,.118],side:[.2,.09,.1],lamp:1.9,emit:1.3,halo:1,stars:.8,aurora:0,fog:.001,exp:1.05,moon:.95,maz:6,mel:.165},{t:.82,az:122,el:34,gaz:30,sun:[.46,.46,.84],zen:[.01,.01,.046],hor:[.082,.052,.165],nad:[.03,.021,.078],glow:[.24,.11,.15],chi:[.19,.14,.32],clo:[.026,.02,.074],up:[.075,.08,.215],dn:[.04,.032,.082],side:[.05,.03,.07],lamp:2,emit:1.4,halo:1.1,stars:1,aurora:.35,fog:.0011,exp:1.15,moon:1,maz:12,mel:.21},{t:1,az:116,el:42,gaz:30,sun:[.4,.48,.92],zen:[.005,.008,.032],hor:[.036,.034,.105],nad:[.018,.016,.056],glow:[.05,.04,.08],chi:[.12,.12,.28],clo:[.016,.015,.056],up:[.058,.07,.19],dn:[.03,.027,.066],side:[.02,.02,.05],lamp:2.1,emit:1.45,halo:1.15,stars:1.2,aurora:.9,fog:.0011,exp:1.2,moon:1.05,maz:19,mel:.245}];function _o(n){n=Math.min(1,Math.max(0,n));let v=0;for(;v<$e.length-2&&$e[v+1].t<n;)v++;const f=$e[v],r=$e[v+1],S=Math.min(1,Math.max(0,(n-f.t)/(r.t-f.t))),l=S*S*(3-2*S),y={};for(const M of Object.keys(f)){const z=f[M],C=r[M];y[M]=Array.isArray(z)?z.map((c,m)=>c+(C[m]-c)*l):z+(C-z)*l}return y}function at(n){return()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296)}function Ja(){const f=new Uint8Array(4096),r=at(1),S=(P,d)=>{let w=Array.from({length:256},()=>r()*2-1);for(let a=0;a<d;a++)w=w.map((i,u)=>{const A=u%16,B=u/16|0,R=(oe,L)=>w[(oe+16)%16+(L+16)%16*16];return(R(A,B)*2+R(A+1,B)+R(A-1,B)+R(A,B+1)+R(A,B-1))/6});const x=Math.max(...w.map(Math.abs));return w.map(a=>a/x*P)},l=(P,d)=>{const w=[];for(let a=0;a<16;a++)for(let i=0;i<16;i++)w.push(d(i,a,i+a*16));const x=w.reduce((a,i)=>a+i,0)/w.length;w.forEach((a,i)=>{f[P*16*16+i]=Math.max(0,Math.min(255,Math.round(127.5+(a-x)*127.5)))})},y=S(.05,1),M=S(.045,1),z=S(.26,2),C=S(.1,0),c=S(.1,1),m=S(.09,0),h=S(.16,0),s=S(.42,0),b=S(.26,1),k=S(.07,0),_=S(.1,2),F=S(.24,0),V=S(.06,1);l(0,(P,d,w)=>y[w]),l(1,(P,d,w)=>M[w]),l(2,(P,d,w)=>z[w]+C[w]),l(3,(P,d,w)=>c[w]+(d%4===3||(P+(d/4|0)%2*4)%8===7?-.34:.05)),l(4,(P,d,w)=>c[w]+(d%8===7||(P+(d/8|0)%2*8)%16===15?-.36:d%8===0?.14:.03)),l(5,(P,d,w)=>m[(P>>2)+d*5%16*16]+m[w]*.4+(d%4===3?-.32:0)+((P+(d>>2)*5)%16===3&&d%4!==3?-.2:0)),l(6,(P,d,w)=>h[P+(d>>2)*3%16*16]*1.5+h[w]*.4+(P%5===2?-.18:0)),l(7,(P,d,w)=>h[d+(P>>2)*3%16*16]*1.5+h[w]*.4+(d%5===2?-.18:0)),l(8,(P,d,w)=>{const x=Math.max(Math.abs(P-7.5),Math.abs(d-7.5));return(x>6.6?-.34:(x|0)%2?-.1:.08)+m[w]*.5}),l(9,(P,d,w)=>b[w]+s[w]*.55),l(10,(P,d,w)=>k[w]+((P+d)%4<2?.04:-.04)+(d%4===3?-.05:0)),l(11,(P,d,w)=>_[w]+((P+d*2)%13===0?.2:0)),l(12,(P,d)=>P===0||d===0||P===15||d===15?.28:(P-d+16)%16===5||(P-d+16)%16===6?.12:0),l(13,(P,d,w)=>F[w]+z[w]*.4),l(14,(P,d,w)=>V[w]+(P===0||d===15?.18:P===15||d===0?-.18:0)),l(15,(P,d)=>.25-Math.hypot(P-7.5,d-7.5)*.04);const D=new fa(f,16,16,16);return D.format=kt,D.type=Fo,D.unpackAlignment=1,D.wrapS=D.wrapT=Do,D.magFilter=et,D.minFilter=Eo,D.generateMipmaps=!0,D.anisotropy=4,D.needsUpdate=!0,D}function $a(){const v=new Uint8Array(131072),f=at(7);for(let S=0;S<2;S++){let l=4,y=Float32Array.from({length:16},()=>f()),M=1;for(;l<256;){const c=l*2,m=new Float32Array(c*l),h=new Float32Array(c*c);M*=S?.62:.5;for(let s=0;s<l;s++)for(let b=0;b<l;b++){const k=y[b+s*l]*.75;m[b*2+s*c]=k+y[(b+l-1)%l+s*l]*.25,m[b*2+1+s*c]=k+y[(b+1)%l+s*l]*.25}for(let s=0;s<l;s++)for(let b=0;b<c;b++){const k=m[b+s*c]*.75;h[b+s*2*c]=k+m[b+(s+l-1)%l*c]*.25+(f()-.5)*M,h[b+(s*2+1)*c]=k+m[b+(s+1)%l*c]*.25+(f()-.5)*M}y=h,l=c}let z=9,C=-9;for(const c of y)c<z&&(z=c),c>C&&(C=c);for(let c=0;c<y.length;c++)v[c*2+S]=Math.round((y[c]-z)/(C-z)*255)}const r=new qo(v,256,256,ha);return r.wrapS=r.wrapT=Do,r.magFilter=et,r.minFilter=Eo,r.generateMipmaps=!0,r.unpackAlignment=1,r.needsUpdate=!0,r}function en(n,v,f,r){const S=new URL("/world/"+(n?"spawn-lite.v1.bin":"spawn.v1.bin"),document.baseURI).href;return new Promise((l,y)=>{let M;const z=()=>Ve(()=>import("./mesher.worker-Cv4vB6PB.js"),__vite__mapDeps([0,1,2,3])).then(C=>C.buildWorld({url:S,eye:v},f)).then(l,y);try{M=new Worker(new URL("/assets/mesher.worker-for9bn0v.js",import.meta.url),{type:"module"})}catch{z();return}M.onmessage=C=>{C.data.type==="progress"?f(C.data.p):(M.terminate(),C.data.type==="done"?l(C.data.world):y(new Error(C.data.message)))},M.onerror=()=>{M.terminate(),z()},M.postMessage({url:S,eye:v}),r==null||r.addEventListener("abort",()=>{M.terminate(),y(new Error("Закрыто до конца загрузки"))},{once:!0})})}const tn=()=>new Promise(n=>{const v=setTimeout(n,60);requestAnimationFrame(()=>{clearTimeout(v),n()})}),tt=(n,v,f)=>{const r=Math.min(1,Math.max(0,(f-n)/(v-n)));return r*r*(3-2*r)},ot=n=>{const v=new da().setHex(n,xa);return[v.r,v.g,v.b]};function Vo(n){const[v,f,r]=n.head.dims,[S,l,y]=n.head.origin,M=3.5,z=[[0,0,0]];for(const c of[-1,0,1])for(const m of[-1,0,1])for(const h of[-1,0,1]){const s=Math.hypot(c,m,h);s&&z.push([c/s*M,m/s*M,h/s*M],[c/s*1.8,m/s*1.8,h/s*1.8])}const C=(c,m,h)=>{const s=Math.floor(c-S),b=Math.floor(m-l),k=Math.floor(h-y);return s>=0&&b>=0&&k>=0&&s<v&&b<f&&k<r&&n.shade[s+v*(k+r*b)]>60};return c=>{for(let m=0;m<100;m+=1.5)if(!z.some(([h,s,b])=>C(c.x+h,c.y+m+s,c.z+b)))return m;return 0}}function Oo(n){const v=n.flatMap(f=>[[f.pos[0],f.pos[2],8+.05*Math.hypot(...f.pos.map((r,S)=>r-f.look[S]))],...(f.via??[]).map(r=>[r[0],r[2],14])]);return{x0:Math.min(...v.map(([f,,r])=>f-r)),x1:Math.max(...v.map(([f,,r])=>f+r)),z0:Math.min(...v.map(([,f,r])=>f-r)),z1:Math.max(...v.map(([,f,r])=>f+r))}}const Ft=n=>new me(...n),Dt=n=>({pos:Ft(n.pos),look:Ft(n.look),fov:n.fov??40,time:n.time??.66});function Io(n,v,f,r){const l=new ma([n.pos,...f.map(Ft),v.pos],!1,"centripetal").getSpacedPoints(96),y=l.map(r),M=l.map((h,s)=>{let b=0;for(let k=Math.max(0,s-20);k<=Math.min(96,s+20);k++)b=Math.max(b,y[k]*(.5+.5*Math.cos((s-k)/20*Math.PI)));return b*tt(0,.16,s/96)*tt(1,.84,s/96)});l.forEach((h,s)=>{h.y+=M[s]});const z=l.map((h,s)=>new me().lerpVectors(n.look,v.look,s/96).sub(h)),C=z.map(h=>h.length());z.forEach(h=>h.normalize());for(let h=0;h<260;h++)for(let s=1;s<96;s++){const b=h&1?s:96-s;z[b].multiplyScalar(2).add(z[b-1]).add(z[b+1]).normalize()}let c=0,m=0;for(let h=0;h<96;h++)c+=l[h].distanceTo(l[h+1]),m=Math.max(m,z[h].angleTo(z[h+1])*96);return{ms:Math.min(5200,Math.max(2200,1500+130*Math.sqrt(c),m*900)),at(h,s){const b=h*96,k=Math.min(95,Math.floor(b)),_=b-k;s.pos.lerpVectors(l[k],l[k+1],_),s.look.lerpVectors(z[k],z[k+1],_).normalize().multiplyScalar(C[k]+(C[k+1]-C[k])*_).add(s.pos),s.fov=n.fov+(v.fov-n.fov)*h,s.time=n.time+(v.time-n.time)*h}}}function Bo(n,v){const f=n.map(Dt),r=f.slice(1).map((S,l)=>Io(f[l],S,n[l].via??[],v));return{poses:f,legs:r}}async function on(n){var ho,xo,wo;const{host:v,stops:f}=n;if(!f.length)throw new Error("Нужна хотя бы одна точка маршрута");const r=matchMedia("(prefers-reduced-motion: reduce)").matches,S=matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<600,l=n.quality==="high"||n.quality==="low"?n.quality:S||(navigator.hardwareConcurrency||8)<=4?"low":"high",y=l==="low",M=document.createElement("canvas");M.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block",M.setAttribute("aria-hidden","true");const z=M.getContext("webgl2",{antialias:!0,alpha:!1,stencil:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!0});if(!z)throw new Error("WebGL2 нет или он без видеокарты — вместо сцены показываем картинку");let C=!1;const c=e=>{e.preventDefault(),C=!0,M.style.visibility="hidden",v.dispatchEvent(new CustomEvent("spawn:lost"))};M.addEventListener("webglcontextlost",c);const m=new ea({canvas:M,context:z,antialias:!0});m.outputColorSpace=ta,m.toneMapping=oa,m.autoClear=!1,m.info.autoReset=!1;const h=[],s=e=>(h.push(e),e),b=e=>{throw h.forEach(t=>t.dispose()),m.dispose(),C||m.forceContextLoss(),M.remove(),e},k=()=>{var e;(e=n.signal)!=null&&e.aborted&&b(new Error("Закрыто до конца загрузки")),C&&b(new Error("Видеокарта сбросила контекст WebGL — вместо сцены показываем картинку"))},_=await en(y,Oo(f),e=>{var t;return(t=n.onProgress)==null?void 0:t.call(n,e*.9)},n.signal).catch(b);k();const{head:F}=_,V=new me(...F.origin),[D,P,d]=F.dims,w=new me(V.x+D/2,78,V.z+d/2),x=(e,t,o)=>{let p=-99;for(let g=Math.floor(t-V.z)-o;g<=t-V.z+o;g++)for(let T=Math.floor(e-V.x)-o;T<=e-V.x+o;T++)T>=0&&g>=0&&T<D&&g<d&&(p=Math.max(p,_.top[T+D*g]));return p},a=()=>new me,i={uCam:{value:a()},uRes:{value:new Rt(1,1)},uTime:{value:0},uHdr:{value:0},uExposure:{value:1},uBand:{value:-.2},uStars:{value:0},uFwd:{value:a()},uSunDir:{value:a()},uSunCol:{value:a()},uZen:{value:a()},uHor:{value:a()},uNadir:{value:a()},uGlow:{value:a()},uGlowDir:{value:new me(1,0,0)},uCloudHi:{value:a()},uCloudLo:{value:a()},uOrg:{value:V},uMid:{value:w},uMat:{value:null},uPx:{value:.001},uNoise:{value:s($a())},uVol:{value:null},uShade:{value:null},uDetail:{value:s(Ja())},uShadow:{value:null},uShadowM:{value:new At},uVolK:{value:a()},uShadeK:{value:a()},uAmbUp:{value:a()},uAmbDn:{value:a()},uAmbSide:{value:a()},uLamp:{value:1},uHalo:{value:1},uShadowTexel:{value:1/4096},uFogK:{value:.001},uEmitK:{value:1},uSpark:{value:y||r?0:1},uFlashP:{value:[0,1,2].map(()=>new Le)},uFlashC:{value:[0,1,2].map(a)},uMoonDir:{value:a()},uMoonCol:{value:a()},uMoonR:{value:.026},uAurora:{value:0},uSeaY:{value:new Rt(-46,-6)},uSeaSoft:{value:y?.2:.13},uSeaStep:{value:1/(y?5:13)},uShell:{value:Array.from({length:9},()=>new Le(0,0,0,-99))},uShellC:{value:Array.from({length:9},()=>new Le)}},u=(e,t,o={},p={})=>s(new Tt({glslVersion:_t,vertexShader:`precision highp float; precision highp int;
`+e,fragmentShader:No+t,uniforms:{...i,...o},...p})),A={transparent:!0,depthWrite:!1,blending:Co},B=()=>le.traverse(e=>{const t=e.material;(t==null?void 0:t.blending)===Co&&(t.blending=Sa,t.blendSrc=ba,t.blendDst=Pa)}),R={transparent:!0,depthWrite:!1},oe=s(new qo(_.matTex,_.nMats,2,go));oe.needsUpdate=!0,i.uMat.value=oe;const[L,G,j]=_.lightDims,H=_.lightCell,ge=s(new yo(_.light,L,j,G)),ye=s(new yo(_.shade,D,d,P));ge.format=go,ye.format=kt;for(const e of[ge,ye])e.minFilter=e.magFilter=et,e.unpackAlignment=1,e.needsUpdate=!0;i.uVol.value=ge,i.uVolK.value.set(1/(L*H),1/(G*H),1/(j*H)),i.uShade.value=ye,i.uShadeK.value.set(1/D,1/P,1/d);const le=new Mo,q=new aa(40,1,1,2600),pe=(e,t)=>(e.frustumCulled=!1,e.renderOrder=t,e.matrixAutoUpdate=!1,le.add(e),e),Ie=_.chunks.reduce((e,t)=>Math.max(e,t.quads),1),$=new Uint32Array(Ie*6);for(let e=0,t=0;e<Ie;e++){const o=e*4;$[t++]=o,$[t++]=o+1,$[t++]=o+2,$[t++]=o,$[t++]=o+2,$[t++]=o+3}const Be=new So($,1),Y=F.portal,Ge={uPort:{value:Y?new Le((Y.z0+Y.z1)/2,(Y.y0+Y.y1)/2,(Y.z1-Y.z0)/2,(Y.y1-Y.y0)/2):new Le(0,0,1,1)},uPortX:{value:Y?Y.x:1e6}},Go=u(ko,To,{uGlass:{value:0},...Ge}),Uo=u(ko,To,{uGlass:{value:1},...Ge},R),nt={value:new At},jo=s(new Tt({glslVersion:_t,vertexShader:`precision highp float; precision highp int;
`+Aa,fragmentShader:ka,uniforms:{uVP:nt,uOrg:i.uOrg},side:bo})),Et=new na,it=new Mo,Nt=[];let Lt=0;for(const e of _.chunks){const t=s(new xe),o=new So(e.data,4);o.gpuType=ia,o.onUpload(function(){this.array=null}),t.setAttribute("aV",o),t.setIndex(Be),t.setDrawRange(0,e.quads*6),t.boundingBox=new sa(new me(...e.min).add(V),new me(...e.max).add(V)),t.boundingSphere=t.boundingBox.getBoundingSphere(new ra);const p=new we(t,e.glass?Uo:Go);if(p.matrixAutoUpdate=!1,p.renderOrder=e.glass?20:0,Et.add(p),Nt.push({g:t,ends:e.ends,box:t.boundingBox}),Lt+=e.quads*2,!e.glass){const g=new we(t,jo);g.matrixAutoUpdate=!1,g.frustumCulled=!1,it.add(g)}}le.add(Et);function Vt(e){for(const{g:t,ends:o,box:{min:p,max:g}}of Nt){let T=0,N=5;if(e){const re=Pe=>Pe===0?e.y<g.y:Pe===1?e.y>p.y:Pe===2?e.z<g.z:Pe===3?e.z>p.z:Pe===4?e.x<g.x:e.x>p.x;for(;T<5&&!re(Ao[T]);)T++;for(;N>T&&!re(Ao[N]);)N--}const be=T?o[T-1]:0;t.setDrawRange(be*6,(o[N]-be)*6)}}const Te=y?2048:4096,Ot=s(new Ro(Te,Te,{format:kt,type:Fo,depthBuffer:!0,minFilter:Po,magFilter:Po})),_e=s(new la(Te,Te,ua));_e.compareFunction=ca,_e.minFilter=_e.magFilter=et,Ot.depthTexture=_e,i.uShadow.value=_e,i.uShadowTexel.value=1/Te;const ae=new pa(-1,1,1,-1,1,900),st=Math.hypot(D,d)/2*.98,Ho=new At().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);function It(){const e=i.uSunDir.value,t=Math.asin(e.y),o=st*Math.sin(t)+78*Math.cos(t);ae.position.copy(w).addScaledVector(e,420),ae.lookAt(w),ae.left=-st,ae.right=st,ae.top=o,ae.bottom=-o,ae.updateProjectionMatrix(),ae.updateMatrixWorld(),nt.value.multiplyMatrices(ae.projectionMatrix,ae.matrixWorldInverse),i.uShadowM.value.multiplyMatrices(Ho,nt.value)}function Bt(e=!0){m.setRenderTarget(Ot),Vt(null),e&&m.clear(!0,!0,!1),m.render(it,ae),m.setRenderTarget(null)}pe(new we(s(new va(2,2,2)),u(Ta,_a,{},{side:za,depthWrite:!1})),10);const Gt=y?6:14,rt=s(new xe),Ut=[],jt=[];for(let e=0;e<Gt;e++){const t=e/(Gt-1),o=e*4,p=800;Ut.push(-p,t,-p,-p,t,p,p,t,p,p,t,-p),jt.push(o,o+1,o+2,o,o+2,o+3)}rt.setAttribute("position",new U(Ut,3)),rt.setIndex(jt),pe(new we(rt,u(qa,Ra,{},R)),12);const ee=at(41),ze=s(new qt);ze.setAttribute("position",new U([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),ze.setIndex([0,1,2,0,2,3]);const qe=y?7:12,Ht=new Float32Array(qe*4),Wt=new Float32Array(qe*2);for(let e=0;e<qe;e++){const t=(e+ee()*.5)/qe*Math.PI*2,o=.62+ee()*.28;Ht.set([w.x+Math.cos(t)*D*o,2+ee()*34,w.z+Math.sin(t)*d*o,46+ee()*44],e*4),Wt.set([.5+ee()*.3,ee()],e*2)}ze.setAttribute("iP",new Oe(Ht,4)),ze.setAttribute("iS",new Oe(Wt,2)),ze.instanceCount=qe,pe(new we(ze,u(Fa,Da,{},R)),14);const Kt=[16726853,16760906,5999871,4645002,12614655,16743237,16773328,16736168].map(ot),Wo={lamp:[6.5,.17],soul:[4.4,.13],rod:[4,.06],fire:[9,.2],redstone:[4,.08],sea:[6,.1],candle:[4,.1],window:[4.4,.035],sign:[8,.022]},lt=[],Qt=[],Yt=[],ut=(e,t,o,p,g,T,N=0)=>{lt.push(e,t,o),Qt.push(p[0]*T,p[1]*T,p[2]*T),Yt.push(g,ee(),N)},ct=new Map,pt=e=>[0,1,2].map(t=>Math.floor(_.lamps[e+t]/5)).join();for(let e=0;e<_.lamps.length;e+=4)ct.set(pt(e),(ct.get(pt(e))??0)+1);for(let e=0;e<_.lamps.length;e+=4){const t=F.lightNames[_.lamps[e+3]],o=Wo[t];o&&ut(_.lamps[e],_.lamps[e+1],_.lamps[e+2],F.lights[_.lamps[e+3]].slice(0,3),o[0],o[1]*(t==="sign"?1:1.15/Math.sqrt(ct.get(pt(e)))),t==="lamp"||t==="soul"?.12:0)}for(const[e,t,o,p]of F.bulbs)ut(e+.5,t+.4,o+.5,Kt[p%Kt.length],4.2,.3,.85);for(const[e,t,o]of F.crystals)ut(e+.5,t-1,o+.5,[.5,.22,1],26,.1,.25);const Re=(e,t,o)=>pe(new wa(s(e),t),o),Ue=new xe;if(Ue.setAttribute("position",new U(lt,3)),Ue.setAttribute("aCol",new U(Qt,3)),Ue.setAttribute("aSet",new U(Yt,3)),Re(Ue,u(Ea,Na,{},A),40),Y){const e=Y,t=[],o=[];for(let g=e.y0,T=0;g<e.y1;g++,T++){const[N,be]=e.rows[T],re=t.length/3;t.push(e.x,g,N,e.x,g,be,e.x,g+1,be,e.x,g+1,N),o.push(re,re+2,re+1,re,re+3,re+2)}const p=s(new xe);if(p.setAttribute("position",new U(t,3)),p.setIndex(o),pe(new we(p,u(Ba,Ga,Ge,{side:bo})),5),!r){const g=new xe;g.setAttribute("position",new U(Array.from({length:(y?60:150)*4},ee),4)),Re(g,u(Ua,ja,Ge,A),42)}}const je=[];for(const e of F.smoke)je.some(t=>Math.abs(t[0]-e[0])+Math.abs(t[2]-e[2])<4)||je.push(e);if(je.length){const t=[],o=[];for(const g of je){const T=Math.max(g[1]+.6,x(g[0]+.5,g[2]+.5,0));for(let N=0;N<11;N++)t.push(g[0]+.7,T,g[2]+.7),o.push(N/11+ee()*.03,ee())}const p=new xe;p.setAttribute("position",new U(t,3)),p.setAttribute("aS",new U(o,2)),Re(p,u(Oa,Ia,{},R),30)}if(!r)for(const[e,t,o]of y?[[900,60,.13],[600,190,.34]]:[[2200,64,.12],[2600,230,.32]]){const p=new xe;p.setAttribute("position",new U(Array.from({length:e*4},ee),4)),Re(p,u(La,Va,{uBox:{value:new me(t,t*.62,t)},uSize:{value:o}},R),50)}const vt=y?80:140,Xt=y?3:5,Zt=[],Jt=[];for(let e=0;e<i.uShell.value.length;e++)for(let t=0;t<vt;t++){const o=1-2*(t+.5)/vt,p=Math.sqrt(1-o*o),g=t*2.39996+e,T=ee();for(let N=0;N<Xt;N++)Zt.push(Math.cos(g)*p,o,Math.sin(g)*p,T),Jt.push(e,t/vt,N/Xt)}const mt=new xe;mt.setAttribute("position",new U(Zt,4)),mt.setAttribute("aI",new U(Jt,3));const ft=Re(mt,u(Ha,Wa,{},A),44),$t=[16761946,11893759,16740241,8376575,16773328,9306032].map(ot);let eo=6;function to(e,t){const o=i.uShell.value.findIndex(g=>he-g.w>3.7),p=$t[Math.floor(Math.random()*$t.length)];if(!(o<0)){if(e)W.fromArray(e);else{const g=I.left+(ue-I.left-I.right)*(.18+Math.random()*.64),T=I.top+(se-I.top-I.bottom)*(.1+Math.random()*.22);W.set(g/ue*2-1,1-T/se*2,.5).unproject(q).sub(q.position).setLength(Math.min(340,Math.max(130,Me.distanceTo(Ae)*.9))*(.85+Math.random()*.3)).add(q.position)}i.uShell.value[o].set(W.x,W.y,W.z,he+1.5+t),i.uShellC.value[o].set(p[0],p[1],p[2],W.distanceTo(q.position)*(.085+Math.random()*.04))}}const ne=nn(F,y?9:14);ne&&(h.push(ne.body,ne.blob),pe(new we(ne.body,u(Ka,Qa)),2),pe(new we(ne.blob,u(Ya,Xa,{},{...R,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),16));const oo=Vo(_),{poses:ht,legs:Ce}=Bo(f,oo),Me=a(),Ae=a(),W=a(),E=Dt(f[0]),He=Dt(f[0]),We={pos:a(),look:a()},ie={pos:a(),look:a(),t:9};let O=null,K=0,te=0,ke=0,Se=f[0].time??.66,dt=-1,ve=null,Ke=-1,ao=0,ue=1,se=1,fe=1,xt=y?1.5:1.75,Q=null,he=0;const ce={x:0,y:0,tx:0,ty:0},I={left:0,right:0,top:0,bottom:0},X={x:0,y:0,k:1,ready:!1};function Ko(e,t){const o=_o(e),p=o.az*Math.PI/180,g=o.el*Math.PI/180;Math.abs(e-Ke)>.004&&(t-ao>80||Ke<0)&&(i.uSunDir.value.set(Math.cos(p)*Math.cos(g),Math.sin(g),Math.sin(p)*Math.cos(g)),Ke=e,ao=t,It(),Bt()),i.uGlowDir.value.set(Math.cos(o.gaz*Math.PI/180),0,Math.sin(o.gaz*Math.PI/180)),i.uSunCol.value.fromArray(o.sun),i.uZen.value.fromArray(o.zen),i.uHor.value.fromArray(o.hor),i.uNadir.value.fromArray(o.nad),i.uGlow.value.fromArray(o.glow),i.uCloudHi.value.fromArray(o.chi),i.uCloudLo.value.fromArray(o.clo),i.uAmbUp.value.fromArray(o.up),i.uAmbDn.value.fromArray(o.dn),i.uAmbSide.value.fromArray(o.side),i.uLamp.value=o.lamp,i.uEmitK.value=o.emit,i.uHalo.value=o.halo,i.uStars.value=o.stars,i.uAurora.value=o.aurora,i.uFogK.value=o.fog,i.uExposure.value=o.exp,i.uMoonCol.value.set(1.08,.97,.82).multiplyScalar(o.moon),i.uMoonDir.value.set(Math.cos(o.maz*Math.PI/180),o.mel+i.uBand.value,Math.sin(o.maz*Math.PI/180)).normalize()}const wt=.07,no=e=>e*e*(3-2*e);function Qo(e){if(e=Math.min(f.length-1,Math.max(0,Math.round(e))),e===K&&!ve&&Number.isInteger(K))return ke=0,0;if(ve=null,r)return K=e,O=null,ke=te=0,Z(),0;if(!O&&Math.abs(e-K)===1){const o=e>K==te>0?Math.abs(te)*wt:0;ie.t=9,O={leg:Ce[Math.min(K,e)],back:e<K,k:.5-Math.sin(Math.asin(1-2*o)/3)}}else{const o={...E,pos:E.pos.clone(),look:E.look.clone()},p=ht[e],g=Math.hypot(p.pos.x-o.pos.x,p.pos.z-o.pos.z);ie.pos.copy(We.pos),ie.look.copy(We.look),ie.t=O?0:9,O={leg:Io(o,p,g<60?[]:[[(o.pos.x+p.pos.x)/2,Math.max(o.pos.y,p.pos.y)+Math.min(60,g*.25),(o.pos.z+p.pos.z)/2]],oo),back:!1,k:0}}return K=e,te=ke=0,Z(),O.leg.ms}function io(e){if(ve)E.pos.fromArray(ve.pos),E.look.fromArray(ve.look),E.fov=ve.fov??40,E.time=ve.time??E.time;else if(O)O.k=Math.min(1,O.k+e*1e3/O.leg.ms),O.leg.at(O.back?1-no(O.k):no(O.k),E),O.k>=1&&(O=null);else{te+=(ke-te)*(1-Math.exp(-e*10));const J=Math.min(Ce.length-1,Math.floor(K)),Ne=te<0?Ce[K-1]:Ce[K];Math.abs(te)>.002&&Ne?Ne.at(te>0?te*wt:1+te*wt,E):Ce[J]?Ce[J].at(K-J,E):(E.pos.copy(ht[0].pos),E.look.copy(ht[0].look))}if(ie.t<3){ie.t+=e;const J=ie.t*Math.exp(-3.2*ie.t);E.pos.addScaledVector(ie.pos,J),E.look.addScaledVector(ie.look,J)}e>0&&(We.pos.subVectors(E.pos,He.pos).divideScalar(e),We.look.subVectors(E.look,He.look).divideScalar(e),He.pos.copy(E.pos),He.look.copy(E.look)),Me.copy(E.pos),Ae.copy(E.look);const t=E.fov,o=Me.distanceTo(Ae);if(Se+=((dt>=0?dt:E.time)-Se)*(r?1:Math.min(1,e*3)),!r&&!ve){const J=i.uTime.value,Ne=1-Math.exp(-e*3);ce.x+=(ce.tx-ce.x)*Ne,ce.y+=(ce.ty-ce.y)*Ne;const Jo=Math.sin(J*.11)*.014-ce.x*.034,$o=Math.sin(J*.085+1)*.006+ce.y*.018;W.subVectors(Me,Ae).applyAxisAngle(ga.DEFAULT_UP,Jo),W.y+=o*$o,Me.copy(Ae).add(W)}const p=Math.max(.3,1-(I.left+I.right)/ue),g=Math.max(.3,1-(I.top+I.bottom)/se),T=ue/se,N=T>=1?.94:.46,be=Math.min(1.9,Math.max(1,N/(T*p),(T>=1?.85:.6)/g)),re=(I.right-I.left)/2,Pe=(I.bottom-I.top)/2;if(!X.ready&&n.poster&&!r)X.k=Math.min(1,n.poster/T);else{const J=X.ready&&!r?(1-Math.exp(-e*3.5))*(n.poster?tt(.5,2.4,he):1):1;X.x+=(re-X.x)*J,X.y+=(Pe-X.y)*J,X.k+=(be-X.k)*J}X.ready=!0,q.fov=Math.atan(Math.tan(t*Math.PI/360)*X.k)*360/Math.PI,q.aspect=T,q.near=Math.min(2,Math.max(.3,o*.01)),q.far=2400,q.position.copy(Me),q.lookAt(Ae),q.setViewOffset(ue,se,X.x,X.y,ue,se),q.updateMatrixWorld(),i.uCam.value.copy(q.position),q.getWorldDirection(i.uFwd.value),i.uPx.value=2*Math.tan(q.fov*Math.PI/360)/(se*fe),i.uBand.value=ya.lerp(-.03,-.27,tt(105,185,Me.y))}function Yo(e){return W.fromArray(e).project(q),{x:(W.x*.5+.5)*ue,y:(-W.y*.5+.5)*se,visible:W.z<1&&Math.abs(W.x)<=1&&Math.abs(W.y)<=1}}function Qe(){const e=Math.max(1,v.clientWidth),t=Math.max(1,v.clientHeight),o=Math.min(devicePixelRatio||1,xt);return e===ue&&t===se&&o===fe?!1:(ue=e,se=t,fe=o,m.setPixelRatio(fe),m.setSize(ue,se,!1),i.uRes.value.set(M.width,M.height),Q==null||Q.size(M.width,M.height),!0)}let Fe=0,Ye=!0,gt=!0,so=!0,yt=performance.now(),ro=0,lo=0,de=16.7,De=0,Xe=0,uo=!1,Ze=0,Mt=0,St=0,Ee=0;function bt(e,t){if(he+=t,i.uTime.value=r?12:he,io(t),Ko(Se,e),ne==null||ne.step(r?0:t),r)ft.visible=!1;else{if(he>eo&&Se>.4){eo=he+(K===f.length-1?3:9)+Math.random()*7;const p=1+Math.floor(Math.random()*3);for(let g=0;g<p;g++)to(null,g*.55)}let o=0;for(ft.visible=!1,i.uShell.value.forEach((p,g)=>{const T=he-p.w;if(T>-1.6&&T<3.7&&(ft.visible=!0),T>0&&T<2&&o<3){const N=i.uShellC.value[g];i.uFlashP.value[o].set(p.x,p.y,p.z,Math.exp(-T*2.6)*1.5),i.uFlashC.value[o++].set(N.x,N.y,N.z)}});o<3;o++)i.uFlashP.value[o].w=0}Vt(q.position),m.info.reset(),Q?Q.draw():(i.uHdr.value=0,m.setRenderTarget(null),m.clear(!0,!0,!1),m.render(le,q)),ro=m.info.render.calls,lo=m.info.render.triangles}function Xo(e){const t=e>1500&&!uo;if(uo=e>1500,t||n.adaptive===!1){De=Xe=0;return}if(De+=e,Xe++,!(De<1e3)){if(de=De/Xe,De=Xe=0,Mt=de>140?Mt+1:0,Mt>5){v.dispatchEvent(new CustomEvent("spawn:lost"));return}Ze=de>22?Ze+1:0,!(Ze<2||Ee<0)&&(Ze=0,Q?(St=de,Q.dispose(),Q=null,B()):fe>1?(St||(St=de),Ee||(Ee=fe),xt=de>45?1:Math.max(1,fe-.25),Qe()):Ee&&de>St*.85&&(xt=Ee,Ee=-1,Qe()))}}const Pt=()=>Ye&&gt&&so&&!C&&!document.hidden;function co(e){if(Fe=0,!Pt())return;const t=Math.max(0,e-yt);yt=e,r||Xo(t),Ye&&(bt(e,Math.min(t,100)/1e3),r||(Fe=requestAnimationFrame(co)))}const Z=()=>{!Fe&&Pt()&&(yt=performance.now(),Fe=requestAnimationFrame(co))};v.appendChild(M),Qe(),io(0);const po=_o(Se),vo=po.az*Math.PI/180,zt=po.el*Math.PI/180;i.uSunDir.value.set(Math.cos(vo)*Math.cos(zt),Math.sin(zt),Math.sin(vo)*Math.cos(zt)),It();const Zo=m.compileAsync(le,q).catch(()=>{}),Je=it.children.slice(),Ct=10;for(let e=0;e<Je.length&&!C&&!((ho=n.signal)!=null&&ho.aborted);e+=Ct)Je.forEach((t,o)=>{t.visible=o>=e&&o<e+Ct}),Bt(e===0),(xo=n.onProgress)==null||xo.call(n,.9+.07*Math.min(1,(e+Ct)/Je.length)),await tn();Je.forEach(e=>{e.visible=!0}),Ke=Se,await Promise.race([Zo,new Promise(e=>setTimeout(e,6e3))]),k(),!y&&!r&&(Q=await an(m,le,q,i,M).catch(()=>null)),Q||B(),k(),bt(performance.now(),0),(wo=n.onProgress)==null||wo.call(n,1);const mo=new ResizeObserver(()=>{Qe()&&Pt()&&bt(performance.now(),0),Z()});mo.observe(v);const fo=new IntersectionObserver(([e])=>{so=e.isIntersecting,Z()});return fo.observe(v),document.addEventListener("visibilitychange",Z),Z(),{goTo:Qo,lean(e){ke=r?0:Math.max(-1,Math.min(1,e)),Z()},setProgress(e){K=Math.min(f.length-1,Math.max(0,e)),O=null,ie.t=9,te=ke=0,Z()},setTime(e){dt=e,Z()},setPointer(e,t){ce.tx=Math.max(-1,Math.min(1,e)),ce.ty=Math.max(-1,Math.min(1,t))},project:Yo,firework(e){if(!r)for(let t=0;t<(e?1:3);t++)to(e??null,t*.4-.7)},setInsets(e){I.left=e.left??0,I.right=e.right??0,I.top=e.top??0,I.bottom=e.bottom??0,Z()},pause(){gt=!1},resume(){gt=!0,Z()},dispose(){Ye&&(Ye=!1,cancelAnimationFrame(Fe),mo.disconnect(),fo.disconnect(),document.removeEventListener("visibilitychange",Z),M.removeEventListener("webglcontextlost",c),Q==null||Q.dispose(),h.forEach(e=>e.dispose()),m.dispose(),m.forceContextLoss(),M.remove())},stats(){return{quality:l,bloom:Q?"да":"нет",fps:Math.round(1e3/de),dpr:fe,calls:ro,drawn:lo,triangles:Lt,lamps:lt.length/3,folk:(ne==null?void 0:ne.count)??0,lost:C?"да":"нет",kb:Math.round(_.bytes/1024),time:+Se.toFixed(3),stop:+K.toFixed(3),flying:O?"да":"нет",...Object.fromEntries(Object.entries(_.ms).map(([e,t])=>["ms_"+e,Math.round(t)]))}},view(e){ve=e,Z()}}}async function an(n,v,f,r,S){const[{EffectComposer:l},{RenderPass:y},{UnrealBloomPass:M},{ShaderPass:z}]=await Promise.all([Ve(()=>import("./EffectComposer-CgznsPL2.js"),__vite__mapDeps([4,3,5,6,7])),Ve(()=>import("./RenderPass-BbtnzJqB.js"),__vite__mapDeps([8,3,7])),Ve(()=>import("./UnrealBloomPass--4iPEf_B.js"),__vite__mapDeps([9,3,7,5])),Ve(()=>import("./ShaderPass-DvuJtNTQ.js"),__vite__mapDeps([6,3,7]))]),C=new Ro(S.width,S.height,{type:Ma,samples:4}),c=new l(n,C);c.setPixelRatio(1);const m=new M(new Rt(S.width/2,S.height/2),.4,.55,1),h=new z(new Tt({glslVersion:_t,uniforms:{...r,tDiffuse:{value:null}},depthTest:!1,depthWrite:!1,vertexShader:"precision highp float; in vec3 position; in vec2 uv; out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:No+Za}));for(const s of[new y(v,f),m,h])c.addPass(s);return{draw(){const s=r.uExposure.value;r.uHdr.value=1,m.threshold=1.05/Math.min(s,1.05)**3,m.strength=.36*Math.min(1,s*s),c.render(0)},size(s,b){c.setSize(s,b)},dispose(){r.uHdr.value=0,m.dispose(),h.dispose(),c.dispose(),C.dispose(),n.setRenderTarget(null)}}}function nn(n,v){const f=(n.walks??[]).map(x=>{const a=x.loop?[...x.pts,x.pts[0]]:x.pts,i=[0];for(let u=1;u<a.length;u++)i.push(i[u-1]+Math.hypot(a[u][0]-a[u-1][0],a[u][2]-a[u-1][2]));return{...x,p:a,at:i,len:i[i.length-1]}}),r=f.filter(x=>x.kind!=="stand"&&x.len>4),S=f.filter(x=>x.kind==="stand");if(!r.length)return null;v+=S.length;const l=[[0,0,-4,24,-4,4,32,4],[0,1,-4.3,26,-4.4,4.3,32,-1],[0,7,-3,27,3.9,-1.4,28.8,4.2],[0,7,1.4,27,3.9,3,28.8,4.2],[0,4,-4.7,29.6,-4.8,4.7,33.6,4.7],[0,6,-1.6,33.6,-1.6,1.6,36.4,1.6],[1,2,-4,11.5,-2.3,4,24,2.3],[1,4,-4.7,22,-3,4.7,24.8,3],[1,4,.8,15,2.3,3.4,22,3.1],[2,2,-8,13.6,-2,-4,24,2],[2,6,-8.2,11.2,-2.2,-3.8,13.8,2.2],[3,2,4,13.6,-2,8,24,2],[3,6,3.8,11.2,-2.2,8.2,13.8,2.2],[4,3,-4,2.6,-2,-.1,12,2],[4,5,-4.2,0,-2.4,0,3,2.9],[5,3,.1,2.6,-2,4,12,2],[5,5,0,0,-2.4,4.2,3,2.9]],y=[],M=[],z=[],C=[];for(const[x,a,i,u,A,B,R,oe]of l)for(let L=0;L<6;L++){const G=L>>1,j=L&1,H=(G+1)%3,ge=(G+2)%3,ye=[i,u,A],le=[B,R,oe],q=y.length/3;for(const[pe,Ie]of[[0,0],[1,0],[1,1],[0,1]]){const $=[0,0,0],Be=[0,0,0];$[G]=j?le[G]:ye[G],$[H]=pe?le[H]:ye[H],$[ge]=Ie?le[ge]:ye[ge],Be[G]=j?1:-1,y.push(...$),M.push(...Be),z.push(x,a)}C.push(...j?[q,q+1,q+2,q,q+2,q+3]:[q,q+2,q+1,q,q+3,q+2])}const c=[11740718,2062957,14260779,5913242,3104688,12867450,4161338,14735044,9060126,2854824].map(ot),m=[2828858,3812130,2503242,4206655].map(ot),h=at(99),s=Array.from({length:v},(x,a)=>{const i=a<S.length,u=i?S[a]:r[(a-S.length)%r.length],A=u.kind==="skate";return{w:u,skate:A,idle:i,s:i?0:h()*u.len,dir:A||i||h()<.5?1:-1,v:i?0:A?3.6+h()*1.8:1.35+h()*.5,side:i?0:(h()-.5)*(A?1.4:.9),yaw:0,go:1,phase:h()*6,ready:!1}}),b=new Oe(new Float32Array(v*4),4),k=new Oe(new Float32Array(v*4),4);b.setUsage(zo),k.setUsage(zo);const _=x=>new Oe(new Float32Array(s.flatMap((a,i)=>x(i))),3),F=new qt,V=new qt;F.setAttribute("position",new U(y,3)),F.setAttribute("normal",new U(M,3)),F.setAttribute("aPart",new U(z,2)),F.setIndex(C),F.setAttribute("iA",b),F.setAttribute("iB",k),F.instanceCount=v,F.setAttribute("iJ",_(x=>c[x%c.length])),F.setAttribute("iT",_(x=>m[x%m.length])),F.setAttribute("iH",_(x=>c[(x*3+2)%c.length])),V.setAttribute("position",new U([-1,0,-1,-1,0,1,1,0,1,1,0,-1],3)),V.setIndex([0,1,2,0,2,3]),V.setAttribute("iA",b),V.instanceCount=v;const D=(x,a,i)=>{a=x.loop?(a%x.len+x.len)%x.len:Math.min(x.len,Math.max(0,a));let u=0,A=x.at.length-1;for(;A-u>1;){const R=u+A>>1;x.at[R]<=a?u=R:A=R}const B=(a-x.at[u])/Math.max(1e-6,x.at[A]-x.at[u]);for(let R=0;R<3;R++)i[R]=x.p[u][R]+(x.p[A][R]-x.p[u][R])*B},P=[0,0,0],d=[0,0,0],w=x=>{s.forEach((a,i)=>{a.s+=a.v*a.go*a.dir*x,!a.w.loop&&(a.s>a.w.len||a.s<0)&&(a.s=Math.min(a.w.len,Math.max(0,a.s)),a.dir=-a.dir),D(a.w,a.s,P),D(a.w,a.s+.9*a.dir,d);const u=d[0]-P[0],A=d[2]-P[2];if(Math.hypot(u,A)>.02){let L=Math.atan2(u,A)-a.yaw;L-=Math.round(L/6.28318)*6.28318,a.go+=(Math.max(0,Math.cos(L))-a.go)*Math.min(1,x*8),a.yaw+=a.ready?Math.max(-x*4,Math.min(x*4,L*Math.min(1,x*6))):L,a.ready=!0}a.phase+=x*(a.skate?3.4:a.idle?.9:a.v*4.1*a.go);const R=Math.cos(a.yaw)*a.side,oe=-Math.sin(a.yaw)*a.side;b.setXYZW(i,P[0]+R,P[1],P[2]+oe,a.yaw),k.setXYZW(i,a.phase,a.skate?.5:a.idle?.07:.55*a.go,a.skate?.22:.03,a.skate?1:0)}),b.needsUpdate=!0,k.needsUpdate=!0};return w(0),{body:F,blob:V,step:w,count:v}}const vn=Object.freeze(Object.defineProperty({__proto__:null,eyeBox:Oo,flightPath:Bo,mountSpawn:on,riseOver:Vo},Symbol.toStringTag,{value:"Module"}));export{Ca as K,ln as N,Ao as S,vn as a,un as f,cn as g,pn as p};
