import * as T from './three.js';
export function surfaces(){
 let seed=79;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 function surface(kind){
  const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');
  if(kind==='brick'){
   g.fillStyle='#9e8271';g.fillRect(0,0,512,256);
   for(let row=0;row<13;row++)for(let col=-1;col<10;col++){let n=Math.round(noise()*22);g.fillStyle='rgb('+[155+n,93+n,68+n]+')';g.fillRect(col*57+(row%2)*28,row*20,55,18);g.fillStyle='#ffffff19';g.fillRect(col*57+(row%2)*28,row*20,54,1)}
  }else if(kind==='glass'){
   const grad=g.createLinearGradient(0,0,190,256);grad.addColorStop(0,'#8ea4a5');grad.addColorStop(.54,'#5f777a');grad.addColorStop(1,'#384d51');g.fillStyle=grad;g.fillRect(0,0,512,256);
   for(let j=0;j<44;j++){const x=noise()*530,y=155+noise()*98;g.fillStyle='rgba(38,68,61,.30)';g.beginPath();g.arc(x,y,12+noise()*32,0,Math.PI*2);g.fill()}
   g.fillStyle='#dee6dc18';g.beginPath();g.moveTo(167,0);g.lineTo(245,0);g.lineTo(88,256);g.lineTo(10,256);g.fill()
  }else{g.fillStyle='#85918d';g.fillRect(0,0,512,256);for(let i=0;i<1800;i++){g.fillStyle=noise()>.5?'#ced8cf55':'#35464333';g.fillRect(noise()*512,noise()*256,1+noise()*4,1)}}
  const pixels=g.getImageData(0,0,512,256);for(let i=0;i<pixels.data.length;i+=4){const d=(noise()-.5)*(kind==='glass'?7:25);for(let j=0;j<3;j++)pixels.data[i+j]+=d}g.putImageData(pixels,0,0);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:tex,roughness:kind==='glass'?.18:.68})
 }
 return {brick:surface('brick'),glass:surface('glass'),paving:surface('paving')}
}
