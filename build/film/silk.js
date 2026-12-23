/* 3 · the line is a length of silk seen from its edge. It turns, fills the frame, and is drawn away. */
import { T, P, mix, E, kf, archPts, tex, shot } from './kit.js';

/* what the loom put in: one band of small arches in gold thread */
const border = (() => { const w = 256, h = 256, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#fff'; g.fillRect(0, h - 30, w, 12); g.fillRect(0, h - 48, w, 4); g.fillRect(0, 18, w, 12); g.fillRect(0, 44, w, 4); g.lineWidth = 7; [1, 0.62].forEach((q) => { g.beginPath(); archPts(72 * q, 78 * q, 40).forEach(([x, y], i) => { const X = w / 2 + x, Y = h - 100 - y; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); }); g.beginPath(); g.arc(w / 2, h - 112, 8, 0, 7); g.fill(); return tex(c, { wrapS: T.RepeatWrapping, colorSpace: T.NoColorSpace }); })();

const L = 34, Wd = 11, GL = `
uniform float t,open,amp,pull;varying vec3 vp,vn,vt;varying vec2 q;
/* folds: a few long ones, their crests sharper than their hollows, leaning and closing on each other */
float fold(float a){float s=sin(a)*.5+.5;return pow(s,1.7)*2.-.85;}
float h(vec2 p){float x=p.x-pull*.3,y=p.y;float g=x+.95*sin(y*.26+t*.32)+.3*sin(y*.62-t*.4);return amp*(1.05*fold(g*.84+y*.22-t*.85)+.36*fold(g*1.7-y*.15-t*1.2+.9*sin(y*.24+t*.2))+.1*sin(g*2.6+y*.5-t*1.2));}
vec3 pos(vec2 p){float a=open*1.5708,sa=sin(a),ca=cos(a);float k=h(p),y=p.y;return vec3(p.x+pull+min(pull,1.)*(.9*sin(y*.45+.6)),y*sa+k*ca*.55,k*sa*1.25-y*ca*.42);}
void main(){vec2 p=vec2(uv.x-.5,uv.y-.5)*vec2(${L}.,${Wd}.);float e=.02;vec3 a=pos(p),b=pos(p+vec2(e,0.)),c=pos(p+vec2(0.,e));vp=(modelMatrix*vec4(a,1.)).xyz;vt=normalize(b-a);vn=normalize(cross(b-a,c-a)+vec3(0.,0.,1e-5));q=p;gl_Position=projectionMatrix*viewMatrix*vec4(vp,1.);}`;
const FR = `
varying vec3 vp,vn,vt;varying vec2 q;uniform sampler2D bd;uniform float sweep;
float lobe(vec3 r,vec3 d,float s){return exp((dot(r,normalize(d))-1.)*s);}
void main(){vec3 V=normalize(cameraPosition-vp),N=normalize(vn);if(dot(N,V)<0.)N=-N;vec3 B=normalize(cross(N,vt));
 float bw=1.5,by=(q.y+2.35)/bw;float ib=step(0.,by)*step(by,1.);float z=ib*texture2D(bd,vec2(q.x/bw,by)).r;float hem=smoothstep(.0,.05,EDGE-abs(q.y));
 vec3 L1=normalize(vec3(-.75+sweep,.5,.55)),L2=normalize(vec3(.95,-.1,.3));float n1=max(dot(N,L1),0.),n2=max(dot(N,L2),0.),nv=max(dot(N,V),0.);
 /* hollows keep their shadow */
 float occ=smoothstep(-1.5,1.3,vp.z);vec3 deep=vec3(.34,.062,.006),body=vec3(1.,.36,.03),lit=vec3(1.,.63,.17);
 float d=pow(n1,1.5);vec3 c=deep*(.05+.25*occ)+body*d*(.25+.75*occ)*.95+body*pow(n2,2.)*.16;
 vec3 H=normalize(L1+V),H2=normalize(L2+V);float nh=max(dot(N,H),0.),nh2=max(dot(N,H2),0.);float sp=(.62*pow(nh,11.)+.75*pow(nh,60.))*(.3+.7*occ)*smoothstep(0.,.25,n1);c+=mix(vec3(1.,.33,.03),lit,clamp(sp*1.7,0.,1.))*sp+vec3(1.,.31,.025)*.34*pow(nh2,14.);
 c+=body*.16*pow(1.-nv,3.);
 float fw=smoothstep(.02,.004,length(vec2(dFdx(q.x),dFdy(q.x))));c*=1.+.05*fw*sin(q.x*230.)*sin(q.y*230.);
 vec3 r=reflect(-V,normalize(N+B*.16*sin(q.x*120.)*fw));float m=.42+1.7*lobe(r,vec3(-.45+sweep*1.4,.7,.7),5.)+.7*lobe(r,vec3(.9,.15,.6),9.);c=mix(c,mix(vec3(1.,.52,.1),vec3(1.,.8,.42),clamp(m*.6,0.,1.))*m*1.25*(.45+.55*occ),z*.92);
 c*=mix(.5,1.,hem);gl_FragColor=vec4(c,1.);}`.replace('EDGE', (Wd / 2).toFixed(2));
export const s3 = (() => {
    const v = shot(30), { s, c } = v; const none = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' })); none.renderOrder = -10; none.frustumCulled = false; s.add(none);
    const m = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: GL, fragmentShader: FR, uniforms: { t: { value: 0 }, open: { value: 0 }, amp: { value: 0 }, pull: { value: 0 }, sweep: { value: 0 }, bd: { value: border } } }), cloth = new T.Mesh(new T.PlaneGeometry(1, 1, 620, 200), m); cloth.frustumCulled = false; s.add(cloth); const U = m.uniforms;
    return { v, f(t) {
        U.t.value = t * 1.25 + 2; U.open.value = kf(t, [[0, 0], [0.95, 1]], 'io'); U.amp.value = kf(t, [[0, 0], [1.0, 1.0], [3.1, 1.2]], 's'); U.pull.value = 30 * E.i(P(t, 1.75, 3.2)); U.sweep.value = kf(t, [[0.3, -0.35], [2.8, 0.75]], 's');
        const z = kf(t, [[0, 9.1], [1.3, 8.0], [2.0, 7.8], [3.1, 9.4]], 's'); c.position.set(0, 0, z); v.look.set(0, 0, 0); v.lens = 0.035; v.focus = new T.Vector3(0, 0, 0.6); v.roll = kf(t, [[0.1, 0], [1.4, -0.24], [3.1, -0.3]], 's'); cloth.position.y = mix(0.055, 0, P(t, 0, 0.8)); } };
})();
