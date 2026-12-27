// Mirar alrededor dentro de una habitación: una imagen de 360 grados, o dos a la vez (fundidas, o partidas por una raya para comparar).
const VS=`#version 300 es
in vec2 p;out vec2 s;void main(){s=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec2 s;out vec4 o;
uniform vec2 uRes,uPxA,uPxB,uLatA,uLatB;uniform vec2 uCentro;uniform sampler2D uA,uB;uniform vec3 uCam,uFija;uniform float uMix,uCorte;
vec3 rumbo(vec3 k){
  vec2 q=(s-uCentro)*2.;float t=tan(k.z*.5);vec3 d=normalize(vec3(q.x*t*uRes.x/uRes.y,-q.y*t,1.));
  float a=cos(k.y),b=sin(k.y);d=vec3(d.x,d.y*a+d.z*b,-d.y*b+d.z*a);
  a=cos(k.x);b=sin(k.x);return vec3(d.x*a+d.z*b,d.y,-d.x*b+d.z*a);
}
vec3 mira(sampler2D t,vec3 d,vec2 px,vec2 lat){                                       // lat: la mas baja y la mas alta que trae la imagen
  vec2 uv=vec2(fract(atan(d.x,d.z)/6.2831853+.5),clamp((lat.y-asin(clamp(d.y,-1.,1.)))/(lat.y-lat.x),.001,.999));
  vec3 m=textureLod(t,uv,0.).rgb,v=textureLod(t,uv+vec2(px.x,0.),0.).rgb+textureLod(t,uv-vec2(px.x,0.),0.).rgb+textureLod(t,uv+vec2(0.,px.y),0.).rgb+textureLod(t,uv-vec2(0.,px.y),0.).rgb;
  return clamp(m+(m-v*.25)*.25,0.,1.);
}
void main(){
  vec3 d=rumbo(uCam),c;
  if(uCorte>=0.){c=s.x<uCorte?mira(uA,d,uPxA,uLatA):mira(uB,d,uPxB,uLatB);}
  else{c=mira(uA,rumbo(uFija),uPxA,uLatA);if(uMix>0.)c=mix(c,mira(uB,d,uPxB,uLatB),uMix);}      // la que se va conserva su propia mirada
  o=vec4(c,1.);
}`;
export class Vuelta{
  constructor(lienzo){
    this.c=lienzo;const g=this.g=lienzo.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!g)throw new Error('sin webgl2');
    const mk=(t,x)=>{const h=g.createShader(t);g.shaderSource(h,x);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(h));return h},p=g.createProgram();
    g.attachShader(p,mk(g.VERTEX_SHADER,VS));g.attachShader(p,mk(g.FRAGMENT_SHADER,FS));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));g.useProgram(p);
    const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
    this.u={};for(const k of['uRes','uPxA','uPxB','uLatA','uLatB','uCentro','uA','uB','uCam','uFija','uMix','uCorte'])this.u[k]=g.getUniformLocation(p,k);
    g.uniform1i(this.u.uA,0);g.uniform1i(this.u.uB,1);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);this.max=g.getParameter(g.MAX_TEXTURE_SIZE);this.guarda=new Map();
  }
  // baja una habitación y la deja lista en la tarjeta gráfica; las que hace más que no se miran se sueltan
  carga(url,lat=[-60,60]){
    if(this.guarda.has(url)){const x=this.guarda.get(url);this.guarda.delete(url);this.guarda.set(url,x);return x}
    const x=(async()=>{
      const r=await fetch(url);if(!r.ok)throw new Error(url);const im=await createImageBitmap(await r.blob()),g=this.g,id=g.createTexture();
      g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,id);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);
      for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.REPEAT],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
      const t={id,w:im.width,h:im.height,url,lat:lat.map(a=>a*Math.PI/180)};im.close();return t;
    })();
    this.guarda.set(url,x);x.catch(()=>this.guarda.delete(url));return x;
  }
  suelta(enUso,tope=5){for(const[k,x]of[...this.guarda]){if(this.guarda.size<=tope)break;if(!enUso.includes(k)){this.guarda.delete(k);x.then(t=>this.g.deleteTexture(t.id)).catch(()=>{})}}}
  medida(){const d=Math.min(devicePixelRatio||1,2),w=Math.round(this.c.clientWidth*d),h=Math.round(this.c.clientHeight*d);if(w&&h&&(this.c.width!==w||this.c.height!==h)){this.c.width=w;this.c.height=h;return true}return false}
  pinta({A,B,mezcla=0,corte=-1,fija=null,g:gi,c:ca,ap,centro=[.5,.5]}){
    if(!A)return;const g=this.g,u=this.u,W=this.c.width,H=this.c.height;g.viewport(0,0,W,H);
    g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,A.id);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,(B||A).id);
    g.uniform2f(u.uRes,W,H);g.uniform2f(u.uPxA,1/A.w,1/A.h);g.uniform2f(u.uPxB,1/(B||A).w,1/(B||A).h);g.uniform2f(u.uLatA,...A.lat);g.uniform2f(u.uLatB,...(B||A).lat);g.uniform2f(u.uCentro,centro[0],centro[1]);g.uniform3f(u.uCam,gi,ca,ap);g.uniform3f(u.uFija,fija?fija.g:gi,fija?fija.c:ca,fija?fija.ap:ap);g.uniform1f(u.uMix,B?mezcla:0);g.uniform1f(u.uCorte,B?corte:-1);
    g.drawArrays(g.TRIANGLES,0,3);
  }
}
