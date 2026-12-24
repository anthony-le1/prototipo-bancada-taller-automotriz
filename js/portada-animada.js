/* Lienzo que se pega a la foto de portada y sigue su encuadre. Coordenadas en píxeles de la foto (W×H). */
function escena(W,H,dibuja,opc){
  opc=opc||{};var hero=document.querySelector('.hero'),med=hero&&hero.querySelector('.hero-media'),im=med&&med.querySelector('.hero-img');if(!im)return null;
  var cv=document.createElement('canvas'),c=cv.getContext('2d');cv.className='esc';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';im.insertAdjacentElement('afterend',cv);
  var RM=matchMedia('(prefers-reduced-motion:reduce)').matches,M={},t=0,ult=0,raf=0,vis=true;
  function mide(){var w=med.clientWidth,h=med.clientHeight,d=Math.min(devicePixelRatio||1,1.5),cw=Math.round(w*d),ch=Math.round(h*d);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
    var k=Math.max(w/W,h/H),op=getComputedStyle(im).objectPosition.split(' '),px=parseFloat(op[0])/100,py=parseFloat(op[1]===undefined?'50':op[1])/100;if(isNaN(px))px=.5;if(isNaN(py))py=.5;
    M={k:k,x:(w-W*k)*px,y:(h-H*k)*py,d:d,x0:-(w-W*k)*px/k,x1:(w-(w-W*k)*px)/k,movil:w<860}}
  function cuadro(dt){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(M.k*M.d,0,0,M.k*M.d,M.x*M.d,M.y*M.d);dibuja(c,t,dt,M)}
  function bucle(ms){raf=0;if(!vis)return;var n=ms/1000,dt=Math.min(.05,n-ult||.016);ult=n;t+=dt;cv.style.transform=im.style.transform;cv.style.transformOrigin=im.style.transformOrigin;cuadro(dt);raf=requestAnimationFrame(bucle)}
  mide();new ResizeObserver(function(){mide();if(RM)cuadro(0)}).observe(med);
  if(RM){setTimeout(function(){cuadro(0)},400);im.addEventListener('load',function(){cuadro(0)});return {quieto:true}}
  new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(bucle)}).observe(hero);
  function pos(e){var r=med.getBoundingClientRect();return {x:(e.clientX-r.left-M.x)/M.k,y:(e.clientY-r.top-M.y)/M.k}}
  if(opc.toca)hero.addEventListener('click',function(e){if(!e.target.closest('button,a,input'))opc.toca(pos(e))});
  return {hasta:function(s,p){/* prueba */vis=false;for(var i=0;i<s*60;i++){t+=1/60;cuadro(1/60)}}};
}
function capas(o){var r={};Object.keys(o).forEach(function(k){r[k]=new Image();r[k].src='img/'+o[k]+'.webp'});return r}
function lista(L){return Object.keys(L).every(function(k){return L[k].complete&&L[k].naturalWidth})}
/* Portada de Bancada: la llave trinquete gira, el motor vibra apenas y una luz de taller recorre la foto (900×600). */
(function(){
  var med=document.querySelector('.cov .hero-media'),im=med&&med.querySelector('.hero-img');if(!im)return;
  var W=900,H=600,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,S={a:0,lx:-200,li:0,v:0},t0=0;
  function origen(){var w=med.clientWidth,h=med.clientHeight,k=Math.max(w/W,h/H);med.style.transformOrigin=((w-W*k)/2+(w>860?90:500)*k).toFixed(0)+'px '+((h-H*k)/2+(w>860?190:230)*k).toFixed(0)+'px'}
  origen();addEventListener('resize',origen);
  function sua(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
  function estado(t){
    /* ciclo: jala, aguanta, regresa a saltitos (trinquete) y descansa */
    var m=t%4.2,A=5.6,a;
    if(m<1.15)a=A*sua(0,1.15,m);else if(m<1.4)a=A+.10*Math.sin((m-1.15)*40)*(1.4-m)*4;else if(m<2.3){var q=(m-1.4)/.9,n=6,f=q*n,e=Math.floor(f);a=A*(1-(e+sua(.35,1,f-e))/n)}else a=0;
    S.a=(a-2.2)*Math.PI/180;var l=(t+3)%9;S.lx=-260+l/6*1420;S.li=l<6?Math.sin(l/6*Math.PI):0;S.v=t}
  /* polvo en el aire y destello en el dado */
  var P=[],i;for(i=0;i<46;i++)P.push({x:Math.random()*W,y:Math.random()*H,z:.4+Math.random()*1.3,f:Math.random()*6.28,b:Math.random()<.16});
  escena(W,H,function(c,t){
    if(document.documentElement.classList.contains('br-in')){t0=t;return}
    c.globalCompositeOperation='screen';
    P.forEach(function(p){var x=(p.x+t*5*p.z+Math.sin(t*.4+p.f)*14)%W,y=((p.y-t*4*p.z)%H+H)%H,luz=.10+.75*Math.exp(-Math.pow((x-S.lx)/170,2))*S.li,r=p.b?5+p.z*4:p.z*1.1,a=(p.b?.16:.75)*luz*(.6+.4*Math.sin(t*1.3+p.f));
      if(p.b){c.fillStyle='rgba(255,214,170,'+a.toFixed(3)+')';c.beginPath();c.arc(x,y,r,0,6.2832);c.fill()}else{var g=c.createRadialGradient(x,y,0,x,y,r*2.4);g.addColorStop(0,'rgba(255,232,205,'+a.toFixed(3)+')');g.addColorStop(1,'rgba(255,232,205,0)');c.fillStyle=g;c.fillRect(x-r*2.4,y-r*2.4,r*4.8,r*4.8)}});
    var m=(t-t0)%4.2,b=m>1.05&&m<1.65?Math.sin((m-1.05)/.6*3.1416):0;
    if(b>0){c.save();c.translate(603,176);c.rotate(.25+b*.3);for(i=0;i<4;i++){c.rotate(Math.PI/2);var L=(i%2?13:27)*b,g2=c.createLinearGradient(0,0,L,0);g2.addColorStop(0,'rgba(255,246,230,.95)');g2.addColorStop(1,'rgba(255,246,230,0)');c.fillStyle=g2;c.beginPath();c.moveTo(0,-1.3);c.lineTo(L,0);c.lineTo(0,1.3);c.fill()}c.restore()}
    c.globalCompositeOperation='source-over'});
  if(RM)return;
  var cv=document.createElement('canvas'),gl=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});if(!gl)return;
  cv.width=1350;cv.height=900;gl.viewport(0,0,1350,900);cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;opacity:0';
  var FS='precision highp float;varying vec2 u;uniform sampler2D T;uniform float a,lx,li,v;'+
  'void main(){vec2 p=u*vec2(900.,600.);vec2 C=vec2(588.,186.);'+
  /* zona que gira: mango, mano y antebrazo izquierdos */
  'float iz=smoothstep(405.,300.,p.x);float cy=mix(183.,148.,iz),hw=mix(17.,106.,iz),fa=mix(17.,54.,iz);'+
  'float w=(1.-smoothstep(hw,hw+fa,abs(p.y-cy)-(p.y<cy?iz*70.:0.)))*smoothstep(592.,530.,p.x);'+
  'float g=a*w;vec2 d=p-C;float s=sin(-g),k=cos(-g);vec2 q=C+vec2(k*d.x-s*d.y,s*d.x+k*d.y);'+
  /* la otra mano acompana un poco */
  'float w2=exp(-pow((p.x-575.)/85.,2.)-pow((p.y-275.)/70.,2.));q.x+=w2*a*26.;q.y-=w2*a*10.;'+
  /* motor encendido: vibracion minima */
  'float m=smoothstep(330.,400.,p.y);q+=m*vec2(sin(v*61.),cos(v*73.))*.42;'+
  'vec3 c=texture2D(T,q/vec2(900.,600.)).rgb;float L=dot(c,vec3(.3,.6,.1));'+
  'float h=exp(-pow((p.x-lx-(p.y-300.)*.35)/125.,2.))*li;c+=c*vec3(1.05,.82,.58)*h*(.35+L*1.1)+vec3(.10,.065,.035)*h;'+
  'gl_FragColor=vec4(c,1.);}';
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);gl.useProgram(pr);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  var U={};['a','lx','li','v'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
  var vis=true,raf=0,ini=0,listo=false;
  function carga(){gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im)}catch(e){return}listo=true;im.insertAdjacentElement('afterend',cv);
    new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(pinta)}).observe(med)}
  function pinta(ms){raf=0;if(!vis)return;var t=ms/1000;if(!ini||document.documentElement.classList.contains('br-in'))ini=t;estado(t-ini);
    gl.uniform1f(U.a,S.a);gl.uniform1f(U.lx,S.lx);gl.uniform1f(U.li,S.li);gl.uniform1f(U.v,S.v%60);gl.drawArrays(gl.TRIANGLES,0,3);cv.style.opacity=1;cv.style.transform=im.style.transform;cv.style.transformOrigin=im.style.transformOrigin;raf=requestAnimationFrame(pinta)}
  cv.addEventListener('webglcontextlost',function(){cv.remove();vis=false});
  if(im.complete&&im.naturalWidth)carga();else im.addEventListener('load',carga);
})();
