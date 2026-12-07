import * as T from './three.js';

// Depth-tested triangle rasterization for devices without WebGL.
export function depthRenderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),projection=new T.Matrix4(),model=new T.Matrix4(),instance=new T.Matrix4(),color=new T.Color();
 const sun=new T.Vector3(-.56,.74,.42).normalize(),tmp=new T.Vector3(),normal=new T.Vector3(),fixed=[],moving=[],textures=new WeakMap();
 let frame,rgba,zBuffer,w,h,ready=false,last=-100,sky;
 function collect(mesh,matrix,tint,bucket){
  const geo=mesh.geometry,pos=geo.attributes.position,uv=geo.attributes.uv,idx=geo.index,points=[];
  let tex=null;
  if(mesh.material.map?.image){const img=mesh.material.map.image;if(!textures.has(img))textures.set(img,img.getContext('2d').getImageData(0,0,img.width,img.height));tex=textures.get(img)}
  for(let i=0;i<pos.count;i++){const v=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(matrix);points.push([v,uv?.getX(i)||0,uv?.getY(i)||0])}
  for(let i=0;i<(idx?.count??pos.count);i+=3){
   const a=points[idx?idx.getX(i):i],b=points[idx?idx.getX(i+1):i+1],c=points[idx?idx.getX(i+2):i+2];
   normal.crossVectors(tmp.subVectors(b[0],a[0]),new T.Vector3().subVectors(c[0],a[0])).normalize();
   const lit=mesh.material.isMeshBasicMaterial?1:.55+.64*Math.max(0,normal.dot(sun))+.11*Math.max(0,normal.y);
   const rgb=tint.clone().multiplyScalar(lit).convertLinearToSRGB();
   bucket.push([a,b,c,rgb.r*255,rgb.g*255,rgb.b*255,tex]);
  }
 }
 function paint(a,b,c,f){
  const area=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  if(Math.abs(area)<.03)return;
  const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),x1=Math.min(w-1,Math.ceil(Math.max(a.x,b.x,c.x)));
  const y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),y1=Math.min(h-1,Math.ceil(Math.max(a.y,b.y,c.y)));
  if(x0>x1||y0>y1)return;
  const dx1=(c.y-a.y)/area,dx2=-(b.y-a.y)/area;
  const fog=Math.min(.48,Math.max(0,(a.k+b.k+c.k)/3-12)*.012),tex=f[6];
  const R=f[3]*(1-fog)+sky[0]*fog,G=f[4]*(1-fog)+sky[1]*fog,B=f[5]*(1-fog)+sky[2]*fog;
  for(let y=y0;y<=y1;y++){
   let v=((x0+.5-a.x)*(c.y-a.y)-(y+.5-a.y)*(c.x-a.x))/area;
   let u=((b.x-a.x)*(y+.5-a.y)-(b.y-a.y)*(x0+.5-a.x))/area;
   for(let x=x0,i=y*w+x;x<=x1;x++,i++,v+=dx1,u+=dx2){
    const t=1-v-u;if(v<0||u<0||t<0)continue;
    const z=t*a.z+v*b.z+u*c.z;if(z>=zBuffer[i])continue;zBuffer[i]=z;let j=4*i;
    if(tex){const inv=t/a.k+v/b.k+u/c.k;
     const tx=Math.min(tex.width-1,Math.max(0,Math.floor((t*a.u/a.k+v*b.u/b.k+u*c.u/c.k)/inv*tex.width)));
     const ty=Math.min(tex.height-1,Math.max(0,Math.floor((1-(t*a.v/a.k+v*b.v/b.k+u*c.v/c.k)/inv)*tex.height)));
     const off=(ty*tex.width+tx)*4;rgba[j]=tex.data[off];rgba[j+1]=tex.data[off+1];rgba[j+2]=tex.data[off+2]
    }else{rgba[j]=R;rgba[j+1]=G;rgba[j+2]=B}
   }
  }
 }
 return {setPixelRatio(){},setSize(width,height){const scale=Math.min(1,850/width,520/height);w=canvas.width=Math.round(width*scale);h=canvas.height=Math.round(height*scale);frame=ctx.createImageData(w,h);rgba=frame.data;zBuffer=new Float32Array(w*h)},render(scene,camera){
 const now=performance.now();if(now-last<40)return;last=now;scene.updateMatrixWorld();camera.updateMatrixWorld();
 if(!ready){for(const mesh of scene.children){if(mesh.isInstancedMesh){for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,instance);mesh.getColorAt(i,color);collect(mesh,model.multiplyMatrices(mesh.matrixWorld,instance),color,fixed)}}else if(mesh.isGroup)moving.push(mesh);else if(mesh.isMesh)collect(mesh,mesh.matrixWorld,mesh.material.color,fixed)}ready=true}
 sky=climate===0?[[186,215,228],[239,187,148],[158,177,200]][hour]:[[173,194,193],[225,169,137],[141,172,190]][hour];const top=climate===0?[[82,147,193],[162,135,160],[80,108,154]][hour]:[[80,111,134],[116,101,134],[63,112,152]][hour];zBuffer.fill(Infinity);
 for(let y=0;y<h;y++){const t=Math.min(1,y/(h*.62));const r=top[0]*(1-t)+sky[0]*t,g=top[1]*(1-t)+sky[1]*t,b=top[2]*(1-t)+sky[2]*t;for(let x=0,i=y*w*4;x<w;x++,i+=4){rgba[i]=r;rgba[i+1]=g;rgba[i+2]=b;rgba[i+3]=255}}
 const dynamic=[];for(const group of moving)group.traverseVisible(m=>{if(m.isMesh)collect(m,m.matrixWorld,m.material.color,dynamic)});
 const e=projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements,cache=new Map();
 function project(p){if(cache.has(p))return cache.get(p);const {x,y,z}=p[0];const q={X:e[0]*x+e[4]*y+e[8]*z+e[12],Y:e[1]*x+e[5]*y+e[9]*z+e[13],Z:e[2]*x+e[6]*y+e[10]*z+e[14],k:e[3]*x+e[7]*y+e[11]*z+e[15],u:p[1],v:p[2]};cache.set(p,q);return q}
 function screen(q){if(q.x===undefined){q.x=(1+q.X/q.k)*w*.5;q.y=(1-q.Y/q.k)*h*.5;q.z=q.Z/q.k}return q}
 for(const f of fixed.concat(dynamic)){let poly=[project(f[0]),project(f[1]),project(f[2])];
 if(poly.some(p=>p.k<camera.near)){let clipped=[];for(let i=0;i<3;i++){const a=poly[(i+2)%3],b=poly[i];if((a.k>=camera.near)!==(b.k>=camera.near)){const t=(camera.near-a.k)/(b.k-a.k),q={};for(const key of ['X','Y','Z','k','u','v'])q[key]=a[key]+(b[key]-a[key])*t;clipped.push(q)}if(b.k>=camera.near)clipped.push(b)}poly=clipped}
 for(let i=1;i+1<poly.length;i++)paint(screen(poly[0]),screen(poly[i]),screen(poly[i+1]),f)
 }
 ctx.putImageData(frame,0,0);
 if(climate===2&&!matchMedia('(prefers-reduced-motion: reduce)').matches){ctx.strokeStyle='rgba(227,236,231,.27)';ctx.beginPath();for(let i=0;i<75;i++){const y=(i*171.6+now*.19)%h,x=(i*96.7-y*.12+w)%w;ctx.moveTo(x,y);ctx.lineTo(x-1.3,y+6)}ctx.stroke()}
 }}
}
