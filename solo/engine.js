"use strict";

// A tiny 3D engine for the snow world: soft shapes become meshes, then WebGL 2 draws them.
// No libraries. If WebGL 2 is missing, snowEngine.create returns null and the page uses still pictures.
(() => {
  // ---------- Vectors and matrices (column major) ----------
  const clamp = (v,a,b) => v < a ? a : v > b ? b : v;
  const mix = (a,b,t) => a + (b-a)*t;
  const smooth = (a,b,v) => { const t = clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); };
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x/l); };
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  function mul(a,b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
    return o;
  }
  // Move, turn (y, then x, then z) and scale around a pivot.
  function pose(t = [0,0,0], r = [0,0,0], s = [1,1,1], p = [0,0,0]) {
    const [cx,cy,cz] = r.map(Math.cos), [sx,sy,sz] = r.map(Math.sin);
    const m = new Float32Array([
      (cy*cz+sy*sx*sz)*s[0], cx*sz*s[0], (cy*sx*sz-sy*cz)*s[0], 0,
      (sy*sx*cz-cy*sz)*s[1], cx*cz*s[1], (sy*sz+cy*sx*cz)*s[1], 0,
      sy*cx*s[2], -sx*s[2], cy*cx*s[2], 0, 0,0,0,1]);
    for (let i = 0; i < 3; i++) m[12+i] = t[i] + p[i] - (m[i]*p[0] + m[4+i]*p[1] + m[8+i]*p[2]);
    return m;
  }
  const apply = (m,p) => [0,1,2].map(i => m[i]*p[0] + m[4+i]*p[1] + m[8+i]*p[2] + m[12+i]);
  function look(eye,at) {
    const z = norm([eye[0]-at[0],eye[1]-at[1],eye[2]-at[2]]), x = norm(cross([0,1,0],z)), y = cross(z,x);
    return {x, y, z, m:new Float32Array([x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -dot(x,eye),-dot(y,eye),-dot(z,eye),1])};
  }
  const hex = c => [1,3,5].map(i => { const v = parseInt(c.slice(i,i+2),16)/255; return v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4; });
  const blend = (a,b,t) => [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];

  // ---------- Soft shapes (signed distance functions) ----------
  const ball = (cx,cy,cz,r) => (x,y,z) => Math.sqrt((x-cx)**2+(y-cy)**2+(z-cz)**2) - r;
  const egg = (cx,cy,cz,rx,ry,rz) => (x,y,z) => {
    const a = (x-cx)/rx, b = (y-cy)/ry, c = (z-cz)/rz;
    const k = Math.sqrt(a*a+b*b+c*c), g = Math.sqrt((a/rx)**2+(b/ry)**2+(c/rz)**2);
    return g < 1e-6 ? -Math.min(rx,ry,rz) : k*(k-1)/g;
  };
  // A rounded stick from a to b whose thickness changes from r1 to r2.
  const stick = (a,b,r1,r2 = r1) => {
    const bx = b[0]-a[0], by = b[1]-a[1], bz = b[2]-a[2], bb = bx*bx+by*by+bz*bz;
    return (x,y,z) => {
      const px = x-a[0], py = y-a[1], pz = z-a[2], t = clamp((px*bx+py*by+pz*bz)/bb,0,1);
      return Math.sqrt((px-t*bx)**2+(py-t*by)**2+(pz-t*bz)**2) - (r1+(r2-r1)*t);
    };
  };
  const block = (cx,cy,cz,hx,hy,hz,r) => (x,y,z) => {
    const a = Math.abs(x-cx)-hx+r, b = Math.abs(y-cy)-hy+r, c = Math.abs(z-cz)-hz+r;
    return Math.sqrt(Math.max(a,0)**2+Math.max(b,0)**2+Math.max(c,0)**2) + Math.min(Math.max(a,b,c),0) - r;
  };
  const ring = (cx,cy,cz,R,r,flat = 1) => (x,y,z) => Math.hypot(Math.hypot(x-cx,z-cz)-R,(y-cy)/flat) - r;
  const join = (k,...fs) => (x,y,z) => {
    let d = fs[0](x,y,z);
    for (let i = 1; i < fs.length; i++) {
      const e = fs[i](x,y,z), h = Math.max(k-Math.abs(d-e),0)/k;
      d = Math.min(d,e) - h*h*k*.25;
    }
    return d;
  };
  const turn = (f,p,r) => {
    // Rotates the shape by rotating the point the other way.
    const m = pose([0,0,0],r);
    return (x,y,z) => {
      const a = x-p[0], b = y-p[1], c = z-p[2];
      return f(m[0]*a+m[1]*b+m[2]*c+p[0], m[4]*a+m[5]*b+m[6]*c+p[1], m[8]*a+m[9]*b+m[10]*c+p[2]);
    };
  };
  const mirror = f => (x,y,z) => f(Math.abs(x),y,z);
  // A convex gem cut by random planes.
  function gem(cx,cy,cz,hx,hy,hz,cuts,random,round = .03,deep = .74) {
    const planes = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(n => {
      const v = norm(n.map(c => c + (random()-.5)*.16));
      return [...v, Math.abs(n[0])*hx+Math.abs(n[1])*hy+Math.abs(n[2])*hz];
    });
    for (let i = 0; i < cuts; i++) {
      const v = norm([random()-.5,(random()-.5)*.9,random()-.5]);
      const reach = Math.abs(v[0])*hx+Math.abs(v[1])*hy+Math.abs(v[2])*hz;
      planes.push([...v, reach*(deep+random()*.13)]);
    }
    return (x,y,z) => {
      let d = -1e3;
      for (const p of planes) {
        const e = (x-cx)*p[0]+(y-cy)*p[1]+(z-cz)*p[2]-p[3], h = Math.max(round-Math.abs(d-e),0)/round;
        d = Math.max(d,e) + h*h*round*.25;
      }
      return d;
    };
  }

  // ---------- Meshes: 12 numbers per point = position, normal, colour, (shade, gloss, glow) ----------
  // gloss -1 means snow.
  function carve(f, b, h, paint, opt = {}) {
    const n = [0,1,2].map(i => Math.ceil((b[i+3]-b[i])/h)+1), [nx,ny,nz] = n;
    const grid = new Float32Array(nx*ny*nz), at = (i,j,k) => i+nx*(j+ny*k), B = 4, reach = h*B*.87*(opt.slack || 1.7);
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const d = f(b[0]+(i+1.5)*h, b[1]+(j+1.5)*h, b[2]+(k+1.5)*h), far = Math.abs(d) > reach;
      for (let c = k; c < Math.min(k+B,nz); c++) for (let e = j; e < Math.min(j+B,ny); e++) for (let a = i; a < Math.min(i+B,nx); a++)
        grid[at(a,e,c)] = far ? d : f(b[0]+a*h, b[1]+e*h, b[2]+c*h);
    }
    const cell = new Int32Array(nx*ny*nz).fill(-1), v = [], idx = [], e = h*.5, shade = opt.around || f;
    const edges = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
    const val = new Float32Array(8);
    let count = 0;
    for (let k = 0; k < nz-1; k++) for (let j = 0; j < ny-1; j++) for (let i = 0; i < nx-1; i++) {
      let inside = 0;
      for (let c = 0; c < 8; c++) { val[c] = grid[at(i+(c&1),j+(c>>1&1),k+(c>>2))]; if (val[c] < 0) inside++; }
      if (!inside || inside === 8) continue;
      let x = 0, y = 0, z = 0, hits = 0;
      for (const [p,q] of edges) {
        if (val[p] < 0 === val[q] < 0) continue;
        const t = val[p]/(val[p]-val[q]);
        x += mix(p&1,q&1,t); y += mix(p>>1&1,q>>1&1,t); z += mix(p>>2,q>>2,t); hits++;
      }
      x = b[0]+(i+x/hits)*h; y = b[1]+(j+y/hits)*h; z = b[2]+(k+z/hits)*h;
      let N = norm([f(x+e,y,z)-f(x-e,y,z), f(x,y+e,z)-f(x,y-e,z), f(x,y,z+e)-f(x,y,z-e)]);
      const d = clamp(f(x,y,z),-h*.6,h*.6);
      x -= N[0]*d; y -= N[1]*d; z -= N[2]*d;
      let dark = 0;
      for (let s = 1; s < 4; s++) { const t = s*s*.035; dark += Math.max(0,t-shade(x+N[0]*t,y+N[1]*t,z+N[2]*t))/t/(s+.6); }
      const c = paint(x,y,z,N);
      cell[at(i,j,k)] = count++;
      v.push(x,y,z,N[0],N[1],N[2],c[0],c[1],c[2],clamp(1-dark*.85,.25,1),c[3] ?? opt.gloss ?? .15,c[4] || 0);
    }
    for (let k = 1; k < nz-1; k++) for (let j = 1; j < ny-1; j++) for (let i = 1; i < nx-1; i++) {
      const s = grid[at(i,j,k)] < 0;
      const quad = (a,b2,c,d) => { if (a >= 0 && b2 >= 0 && c >= 0 && d >= 0) idx.push(a,b2,c,a,c,d); };
      if (s !== grid[at(i+1,j,k)] < 0) quad(cell[at(i,j,k)],cell[at(i,j-1,k)],cell[at(i,j-1,k-1)],cell[at(i,j,k-1)]);
      if (s !== grid[at(i,j+1,k)] < 0) quad(cell[at(i,j,k)],cell[at(i-1,j,k)],cell[at(i-1,j,k-1)],cell[at(i,j,k-1)]);
      if (s !== grid[at(i,j,k+1)] < 0) quad(cell[at(i,j,k)],cell[at(i-1,j,k)],cell[at(i-1,j-1,k)],cell[at(i,j-1,k)]);
    }
    return {v,idx};
  }
  function globe(cx,cy,cz,rx,ry,rz,paint,gloss = .2,glow = 0,rows = 14) {
    const v = [], idx = [], cols = rows*2;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const a = j/rows*Math.PI, b = i/cols*Math.PI*2, n = [Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];
      const c = typeof paint === "function" ? paint(...n) : paint;
      v.push(cx+n[0]*rx,cy+n[1]*ry,cz+n[2]*rz,...norm([n[0]/rx,n[1]/ry,n[2]/rz]),c[0],c[1],c[2],1,gloss,glow);
      if (j < rows && i < cols) { const p = j*(cols+1)+i; idx.push(p,p+1,p+cols+1,p+1,p+cols+2,p+cols+1); }
    }
    return {v,idx};
  }
  // A tube along points; radius and paint can change along the way (t from 0 to 1).
  function tube(points,radius,paint,gloss = .5,sides = 14) {
    const v = [], idx = [], n = points.length, size = typeof radius === "function" ? radius : () => radius;
    let up = [.13,.21,.97];
    points.forEach((p,i) => {
      const a = points[Math.max(0,i-1)], b = points[Math.min(n-1,i+1)], d = norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
      const s = norm(cross(d,up)), u = cross(s,d), t = i/(n-1);
      up = u;
      for (let k = 0; k <= sides; k++) {
        const w = k/sides*Math.PI*2, N = [0,1,2].map(q => s[q]*Math.cos(w)+u[q]*Math.sin(w)), r = size(t);
        const c = typeof paint === "function" ? paint(t,w) : paint;
        v.push(p[0]+N[0]*r,p[1]+N[1]*r,p[2]+N[2]*r,...N,c[0],c[1],c[2],1,gloss,0);
        if (i < n-1 && k < sides) { const q = i*(sides+1)+k; idx.push(q,q+1,q+sides+1,q+1,q+sides+2,q+sides+1); }
      }
    });
    return {v,idx};
  }
  function field(x0,z0,x1,z1,nx,nz,height,paint) {
    const v = [], idx = [], e = .06;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = mix(x0,x1,i/nx), z = mix(z0,z1,j/nz), y = height(x,z);
      const N = norm([height(x-e,z)-height(x+e,z),2*e,height(x,z-e)-height(x,z+e)]), c = paint(x,y,z,N);
      v.push(x,y,z,...N,c[0],c[1],c[2],c[5] ?? 1,c[3] ?? -1,c[4] || 0);
      if (i < nx && j < nz) { const p = j*(nx+1)+i; idx.push(p,p+1,p+nx+1,p+1,p+nx+2,p+nx+1); }
    }
    return {v,idx};
  }
  // Joins meshes, each with an optional matrix, into one.
  function weld(list) {
    const v = [], idx = [];
    for (const [m,t] of list) {
      const base = v.length/12;
      for (let i = 0; i < m.v.length; i += 12) {
        let p = m.v.slice(i,i+3), n = m.v.slice(i+3,i+6);
        if (t) { p = apply(t,p); n = norm([0,1,2].map(q => t[q]*n[0]+t[4+q]*n[1]+t[8+q]*n[2])); }
        v.push(p[0],p[1],p[2],n[0],n[1],n[2]);
        for (let q = 6; q < 12; q++) v.push(m.v[i+q]);
      }
      for (const q of m.idx) idx.push(q+base);
    }
    return {v,idx};
  }

  // ---------- Shaders ----------
  const head = `#version 300 es
  precision highp float;
  uniform vec3 uEye,uSun,uSunC,uSkyC,uGndC,uFogC,uTop; uniform float uFar;`;
  const tone = `vec3 tone(vec3 c){ vec3 h=.62+.4*tanh((c-.62)/.4); c=mix(c,h,step(.62,c)); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
  float hash(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }`;
  const solidV = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec3 m;
  uniform mat4 uVP,uM,uL; out vec3 vP,vN,vC,vM,vO; out vec4 vS;
  void main(){ vec4 w=uM*vec4(p,1.); vP=w.xyz; vO=p; vN=mat3(uM)*n; vC=c; vM=m; vS=uL*vec4(w.xyz+normalize(vN)*.035,1.); gl_Position=uVP*w; }`;
  const solidF = head + `
  uniform highp sampler2DShadow uShadow; uniform float uFrost,uTime,uLights,uFlash; in vec3 vP,vN,vC,vM,vO; in vec4 vS; out vec4 o;
  ${tone}
  float shadow(){ vec3 q=vS.xyz/vS.w*.5+.5; if(q.z>1.||any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.)))) return 1.;
    float s=0.; for(int x=0;x<2;x++) for(int y=0;y<2;y++) s+=texture(uShadow,vec3(q.xy+(vec2(x,y)-.5)*2.4/2048.,q.z-.0016)); s*=.25;
    vec2 e=smoothstep(.42,.5,abs(q.xy-.5)); return mix(s,1.,max(e.x,e.y)); }
  void main(){
    vec3 N=normalize(vN),V=normalize(uEye-vP); if(dot(N,V)<0.) N=-N;
    float snow=step(vM.y,-.5),gloss=max(vM.y,0.),ao=vM.x,nl=dot(N,uSun),s=shadow();
    float lit=mix(smoothstep(-.28,.95,nl),smoothstep(-.5,.9,nl),snow)*mix(1.,s,smoothstep(-.2,.15,nl));
    vec3 a=mix(vC,vec3(.55,.8,.98)*(.45+.6*dot(vC,vec3(.33))),uFrost);
    vec3 amb=mix(uGndC,uSkyC,N.y*.5+.5)*mix(ao,1.,snow*.35);
    vec3 c=a*(uSunC*lit*mix(ao,1.,.55)+amb);
    // Soft light passing through the edge of a shadow.
    c+=a*a*uSunC*vec3(.22,.1,.12)*(1.-snow)*smoothstep(-.45,.05,nl)*(1.-smoothstep(.05,.6,nl));
    float f=pow(1.-max(dot(N,V),0.),3.5); vec3 H=normalize(uSun+V); float nh=max(dot(N,H),0.);
    c+=uSkyC*f*(.2+.5*gloss)*ao*(1.-snow*.8);
    c+=uSunC*pow(nh,mix(14.,240.,gloss))*(gloss*gloss*1.6+.03)*s*(1.-snow);
    c+=mix(uSkyC,uTop,.3)*smoothstep(.2,.9,reflect(-V,N).y)*gloss*gloss*.28*ao;
    if(snow>.5){ vec3 g=floor(vP*46.); float k=hash(g); c+=step(.988,k)*pow(max(0.,sin(k*900.+uTime*1.3+dot(V,vec3(40.)))),6.)*.9*s; }
    float tw=.62+.38*sin(uTime*2.4+vC.r*40.+vO.x*9.+vO.y*7.);
    c=mix(c,vC*(vM.z>1.5?mix(.35,2.2*tw,uLights):1.6),min(vM.z,1.));
    c+=uFlash*vec3(1.,.9,.7)*(f+.12);
    float d=length(uEye-vP); c=mix(c,uFogC,1.-exp(-pow(max(d-uFar,0.)*.036,1.35)));
    o=vec4(tone(c),1.); }`;
  const depthV = `#version 300 es
  layout(location=0) in vec3 p; uniform mat4 uM,uL; void main(){ gl_Position=uL*uM*vec4(p,1.); }`;
  const depthF = `#version 300 es
  precision mediump float; void main(){}`;
  const skyV = `#version 300 es
  out vec2 v; void main(){ v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(v,.9999,1.); }`;
  const skyF = head + `
  uniform vec3 uX,uY,uZ; uniform vec4 uLens; uniform float uTime; in vec2 v; out vec4 o; ${tone}
  float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=hash(vec3(i,1.)),b=hash(vec3(i+vec2(1,0),1.)),c=hash(vec3(i+vec2(0,1),1.)),d=hash(vec3(i+1.,1.)); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
  void main(){ vec3 d=normalize(uX*(v.x+uLens.z)*uLens.x+uY*(v.y+uLens.w)*uLens.y-uZ);
    float h=clamp(d.y,0.,1.); vec3 c=mix(uFogC,uTop,pow(smoothstep(0.,.42,h),.6));
    vec2 q=d.xz/(d.y+.22)*1.5+uTime*.006; float k=n2(q)*.55+n2(q*2.1+3.)*.28+n2(q*4.3)*.17;
    c=mix(c,vec3(1.04),smoothstep(.5,.78,k)*.75*smoothstep(.02,.3,h));
    float g=max(dot(d,uSun),0.); c+=uSunC*(pow(g,12.)*.12+pow(g,300.)*1.);
    o=vec4(tone(c),1.); }`;
  const iceF = head + `
  uniform sampler2D uScene; uniform vec2 uRes; uniform vec4 uHits[4]; uniform vec3 uX,uY; uniform float uClear,uFlash,uFade; in vec3 vP,vN,vC,vM,vO; in vec4 vS; out vec4 o; ${tone}
  uniform sampler2D uWeb;
  void main(){
    vec3 V=normalize(uEye-vP),S=normalize(vN),F=normalize(cross(dFdx(vP),dFdy(vP))); if(dot(F,V)<0.) F=-F; if(dot(S,V)<0.) S=-S;
    vec3 N=normalize(mix(S,F,.35)); float nv=max(dot(N,V),0.),f=pow(1.-nv,2.6);
    vec2 uv=gl_FragCoord.xy/uRes,k=vec2(dot(N,uX),dot(N,uY))*-.045; k+=sin(vO.yx*9.+vO.zz*5.)*.004+sin(vO.xy*23.)*.0014;
    vec3 bg=vec3(texture(uScene,uv+k*1.15).r,texture(uScene,uv+k).g,texture(uScene,uv+k*.85).b); bg=pow(bg,vec3(2.2));
    vec3 A=abs(cross(dFdx(vO),dFdy(vO))); vec2 cu=(A.z>max(A.x,A.y)*.8?vO.xy:A.x>A.y?vO.zy+.37:vO.xz+.71)*.36; vec3 wb=texture(uWeb,cu).rgb; float mist=smoothstep(.4,.8,wb.b);
    vec3 c=mix(bg*vec3(.66,.92,1.02),vec3(.36,.74,.98),mix(.3,.1,uClear)+mist*mix(.22,.06,uClear));
    c=mix(c,vec3(.8,.95,1.05),f*.6);
    vec3 R=reflect(-V,N); c+=mix(uFogC,uTop,smoothstep(0.,.7,R.y))*(.04+.3*f);
    vec3 H=normalize(uSun+V); c+=uSunC*pow(max(dot(N,H),0.),130.)*1.5+uSunC*pow(max(dot(F,normalize(vec3(-.5,.75,.6)+V)),0.),70.)*.45;
    float line=0.,near=0.; for(int i=0;i<4;i++){ float r=uHits[i].w; if(r>0.){ float d=length(vO-uHits[i].xyz)/r; near=max(near,1.-smoothstep(.55,1.,d)); line=max(line,(1.-smoothstep(.05,.2,d))*.8); } }
    if(near>.01){ float cr=max(1.-smoothstep(.01,.075,wb.r),(1.-smoothstep(.02,.12,wb.g))*.45*near); line=max(line,cr*near); c=mix(c,vec3(.8,.94,1.),near*.12); }
    c=mix(c,vec3(1.05,1.12,1.2),clamp(line,0.,1.)*.74);
    c+=uFlash*vec3(.9,.95,1.)*.6;
    o=vec4(tone(c),uFade); }`;
  // The crack pattern: two sizes of broken cells and a soft cloud, drawn once into a repeating picture.
  const webF = `#version 300 es
  precision highp float; in vec2 v; out vec4 o;
  vec2 h2(vec2 p,float n){ p=mod(p,n); return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
  float web(vec2 p,float n){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int x=-1;x<2;x++) for(int y=-1;y<2;y++){ vec2 g=vec2(x,y); float d=length(g+h2(i+g,n)*.9-f); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return b-a; }
  float cloud(vec2 p,float n){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i,n).x,h2(i+vec2(1,0),n).x,f.x),mix(h2(i+vec2(0,1),n).x,h2(i+1.,n).x,f.x),f.y); }
  void main(){ vec2 q=v*.5+.5; vec2 k=q+sin(q.yx*6.2832*3.)*.012; o=vec4(web(k*9.,9.),web(k*23.,23.),cloud(q*6.,6.)*.65+cloud(q*15.,15.)*.35,1.); }`;
  // Falling snow, sparks and confetti are points.
  const dotV = `#version 300 es
  layout(location=0) in vec4 p; layout(location=1) in vec4 c; layout(location=2) in vec2 k;
  uniform mat4 uVP; uniform float uPx,uTime,uFall; uniform vec3 uAt; out vec4 vC; out vec2 vK;
  void main(){ vec3 q=p.xyz; if(uFall>0.){ q.y=mod(p.y-uTime*(.35+p.w*6.),9.); q.x=mod(p.x+sin(uTime*.5+p.y*3.)*.4-uAt.x+8.,16.)+uAt.x-8.; q.z=mod(p.z-uAt.z+8.,16.)+uAt.z-8.; }
    gl_Position=uVP*vec4(q,1.); gl_PointSize=clamp(p.w*uPx/max(gl_Position.w,.1),0.,220.); vC=c; vK=k;
    if(uFall>0.) vC.a*=smoothstep(1.2,3.,gl_Position.w); }`;
  const dotF = `#version 300 es
  precision mediump float; in vec4 vC; in vec2 vK; out vec4 o;
  void main(){ vec2 q=gl_PointCoord*2.-1.; float cs=cos(vK.y),sn=sin(vK.y),a; q=mat2(cs,-sn,sn,cs)*q;
    if(vK.x<.5) a=pow(max(0.,1.-dot(q,q)),1.3);
    else if(vK.x<1.5) a=step(abs(q.x),.62)*step(abs(q.y),.38);
    else { float t=atan(q.x,-q.y),r=length(q),k=abs(mod(t+.6283,1.2566)-.6283); a=1.-smoothstep(-.03,.03,r*(cos(k)*.384+sin(k)*.923)-.35); }
    if(a*vC.a<.01) discard; o=vec4(vC.rgb*vC.a*a,vC.a*a); }`;

  // The still part of the world is kept as a picture with depth, and moving things are drawn into it.
  const backF = `#version 300 es
  precision highp float; uniform sampler2D uScene; uniform highp sampler2D uDepth; uniform vec2 uPart; in vec2 v; out vec4 o;
  void main(){ vec2 q=(v*.5+.5)*uPart; o=texture(uScene,q); gl_FragDepth=texture(uDepth,q).r; }`;

  function create(canvas) {
    const gl = canvas.getContext("webgl2", {antialias:true, alpha:true, powerPreference:"high-performance"});
    if (!gl) return null;
    function program(vs,fs) {
      const p = gl.createProgram();
      for (const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s,src);
        gl.compileShader(s);
        gl.attachShader(p,s);
        if (!gl.getShaderParameter(s,gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s));
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p,gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p));
      const at = {}, n = gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const u = gl.getActiveUniform(p,i), name = u.name.replace("[0]",""), loc = gl.getUniformLocation(p,u.name);
        at[name] = value => u.type === gl.FLOAT_MAT4 ? gl.uniformMatrix4fv(loc,false,value)
          : u.type === gl.FLOAT_VEC4 ? gl.uniform4fv(loc,value) : u.type === gl.FLOAT_VEC3 ? gl.uniform3fv(loc,value)
          : u.type === gl.FLOAT_VEC2 ? gl.uniform2fv(loc,value) : u.type === gl.FLOAT ? gl.uniform1f(loc,value) : gl.uniform1i(loc,value);
      }
      return {use:() => gl.useProgram(p), set:values => { for (const k in values) at[k]?.(values[k]); }};
    }
    const solid = program(solidV,solidF), depth = program(depthV,depthF), sky = program(skyV,skyF), ice = program(solidV,iceF), dots = program(dotV,dotF), back = program(skyV,backF);
    const blank = gl.createVertexArray();
    const webTex = gl.createTexture();
    {
      const bake = program(skyV,webF), fb = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D,webTex);
      gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,1024,1024);
      for (const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,webTex,0);
      gl.viewport(0,0,1024,1024);
      bake.use();
      gl.bindVertexArray(blank);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.deleteFramebuffer(fb);
    }

    function upload({v,idx}) {
      const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,vb);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
      for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return {vao, count:idx.length, free() { gl.deleteVertexArray(vao); gl.deleteBuffer(vb); gl.deleteBuffer(ib); }};
    }
    function points(max) {
      const vao = gl.createVertexArray(), buf = gl.createBuffer(), data = new Float32Array(max*10);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
      [[4,0],[4,16],[2,32]].forEach(([n,o],i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o); });
      gl.bindVertexArray(null);
      return {vao, data, max, send(n) { gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,n*10); }};
    }

    const shadowTex = gl.createTexture(), shadowFb = gl.createFramebuffer(), S = 2048;
    gl.bindTexture(gl.TEXTURE_2D,shadowTex);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,S,S);
    for (const [k,v] of [[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowTex,0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const setTex = (t,filter) => { gl.bindTexture(gl.TEXTURE_2D,t); for (const [k,v] of [[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,filter],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,v); return t; };
    let sceneTex = null, sceneW = 0, sceneH = 0;
    // Two buffers: a smooth-edged one to draw in, and plain textures to read from.
    let kept = null;
    function keeper(w,h) {
      if (kept?.w === w && kept.h === h) return kept;
      if (kept) { gl.deleteFramebuffer(kept.draw); gl.deleteFramebuffer(kept.read); gl.deleteRenderbuffer(kept.rc); gl.deleteRenderbuffer(kept.rd); gl.deleteTexture(kept.color); gl.deleteTexture(kept.depth); }
      const n = Math.min(4,gl.getParameter(gl.MAX_SAMPLES)), k = {w,h,draw:gl.createFramebuffer(),read:gl.createFramebuffer(),rc:gl.createRenderbuffer(),rd:gl.createRenderbuffer(),color:gl.createTexture(),depth:gl.createTexture(),part:[1,1],fresh:true};
      gl.bindFramebuffer(gl.FRAMEBUFFER,k.draw);
      gl.bindRenderbuffer(gl.RENDERBUFFER,k.rc);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,k.rc);
      gl.bindRenderbuffer(gl.RENDERBUFFER,k.rd);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,k.rd);
      setTex(k.color,gl.LINEAR);
      gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);
      setTex(k.depth,gl.NEAREST);
      gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h);
      gl.bindFramebuffer(gl.FRAMEBUFFER,k.read);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,k.color,0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,k.depth,0);
      return kept = k;
    }

    function camera({eye,at,fov = 30,shift = [0,0]}, aspect) {
      const v = look(eye,at), ty = Math.tan(fov*Math.PI/360), tx = ty*aspect, near = .1, far = 80;
      // shift moves the middle of the picture, so the subject stays centred beside the question panel.
      const proj = new Float32Array([1/tx,0,0,0, 0,1/ty,0,0, -shift[0],-shift[1],-(far+near)/(far-near),-1, 0,0,-2*far*near/(far-near),0]);
      return {vp:mul(proj,v.m), view:v, eye, lens:[tx,ty,-shift[0],-shift[1]]};
    }

    // scene: {camera, sun, colours, focus, reach, still:[...], solids:[{mesh,m,frost,flash}], ice:[{mesh,m,hits,clear,flash}],
    // points:[...], time, lights, bare, changed: redraw the still part, soft: how sharp to draw it (0 to 1)}
    function draw(s, w = canvas.width, h = canvas.height) {
      const cam = camera(s.camera,w/h), L = norm(s.sun), r = s.reach, f = s.focus;
      const lv = look([f[0]+L[0]*20,f[1]+L[1]*20,f[2]+L[2]*20],f).m;
      const lvp = mul(new Float32Array([1/r,0,0,0, 0,1/r,0,0, 0,0,-1/20,0, 0,0,-1,1]),lv);
      const common = {uVP:cam.vp, uL:lvp, uEye:cam.eye, uSun:L, uSunC:s.sunC, uSkyC:s.skyC, uGndC:s.gndC, uFogC:s.fogC, uTop:s.topC,
        uX:cam.view.x, uY:cam.view.y, uZ:cam.view.z, uTime:s.time, uLens:cam.lens, uLights:s.lights || 0, uFar:s.far || 9, uRes:[w,h]};
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE0);
      const shadows = list => {
        gl.bindTexture(gl.TEXTURE_2D,null);
        gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFb);
        gl.viewport(0,0,S,S);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.5,2);
        depth.use();
        depth.set({uL:lvp});
        for (const o of list) if (!o.noShadow) { depth.set({uM:o.m}); gl.bindVertexArray(o.mesh.vao); gl.drawElements(gl.TRIANGLES,o.mesh.count,gl.UNSIGNED_INT,0); }
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.bindTexture(gl.TEXTURE_2D,shadowTex);
      };
      const paint = list => {
        solid.use();
        solid.set({...common, uShadow:0});
        for (const o of list) {
          solid.set({uM:o.m, uFrost:o.frost || 0, uFlash:o.flash || 0});
          gl.bindVertexArray(o.mesh.vao);
          gl.drawElements(gl.TRIANGLES,o.mesh.count,gl.UNSIGNED_INT,0);
        }
      };
      // clip: the part of the picture that is not hidden behind the question panel (0 to 1, from the top left).
      const cut = (W,H) => { if (!s.clip) return; const [x,y,a,b] = s.clip; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(x*W),Math.floor((1-y-b)*H),Math.ceil(a*W)+1,Math.ceil(b*H)+1); };
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0,0,0,0);
      const k = s.still && keeper(w,h);
      if (k && (s.changed || k.fresh)) {
        const soft = s.soft || 1, a = Math.max(2,Math.round(w*soft)), b = Math.max(2,Math.round(h*soft));
        shadows([...s.still,...s.solids]);
        gl.bindFramebuffer(gl.FRAMEBUFFER,k.draw);
        gl.viewport(0,0,a,b);
        cut(a,b);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        paint(s.still);
        sky.use();
        sky.set(common);
        gl.bindVertexArray(blank);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER,k.draw);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,k.read);
        gl.blitFramebuffer(0,0,a,b,0,0,a,b,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
        gl.disable(gl.SCISSOR_TEST);
        k.part = [a/w,b/h];
        k.fresh = false;
      }
      shadows(s.solids);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,w,h);
      cut(w,h);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      if (k) {
        gl.bindTexture(gl.TEXTURE_2D,k.color);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D,k.depth);
        gl.activeTexture(gl.TEXTURE0);
        back.use();
        back.set({uScene:0, uDepth:1, uPart:k.part});
        gl.depthFunc(gl.ALWAYS);
        gl.bindVertexArray(blank);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.depthFunc(gl.LEQUAL);
        gl.bindTexture(gl.TEXTURE_2D,shadowTex);
      }
      paint(s.solids);
      if (s.ice?.length) {
        if (sceneW !== w || sceneH !== h) {
          if (sceneTex) gl.deleteTexture(sceneTex);
          sceneTex = setTex(gl.createTexture(),gl.LINEAR);
          gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,w,h,0);
          sceneW = w; sceneH = h;
        } else { gl.bindTexture(gl.TEXTURE_2D,sceneTex); gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h); }
        ice.use();
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D,webTex);
        gl.activeTexture(gl.TEXTURE0);
        ice.set({...common, uScene:0, uWeb:1});
        for (const o of s.ice) {
          ice.set({uM:o.m, uHits:o.hits || new Float32Array(16), uClear:o.clear ?? 1, uFlash:o.flash || 0, uFade:1});
          gl.bindVertexArray(o.mesh.vao);
          gl.drawElements(gl.TRIANGLES,o.mesh.count,gl.UNSIGNED_INT,0);
        }
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      dots.use();
      for (const p of s.points || []) {
        dots.set({uVP:cam.vp, uPx:h/(2*cam.lens[1]), uTime:s.time, uFall:p.fall ? 1 : 0, uAt:cam.eye});
        gl.bindVertexArray(p.set.vao);
        gl.drawArrays(gl.POINTS,0,p.count);
      }
      gl.depthMask(true);
      gl.disable(gl.SCISSOR_TEST);
      gl.bindVertexArray(null);
      return cam;
    }
    return {gl, upload, points, draw, camera};
  }

  window.snowEngine = {create, clamp, mix, smooth, norm, cross, mul, pose, apply, hex, blend,
    ball, egg, stick, block, ring, join, turn, mirror, gem, carve, globe, tube, field, weld};
})();
