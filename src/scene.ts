import sprite0 from '../public/sprites/character-0.png';
import sprite1 from '../public/sprites/character-1.png';
import sprite2 from '../public/sprites/character-2.png';
import type { ChessGame } from './chess';
import type { Dialogs } from './dialogs';
import { colors } from './colors';

const canvas=document.getElementById('c') as HTMLCanvasElement;
const g=canvas.getContext('2d')!;
const sprites=[sprite0,sprite1,sprite2].map(src=>{const image=new Image();image.src=src;return image;});
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const makeCanvas=(w:number,h:number)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e;};
let background=makeCanvas(1,1);
function makeBackground(width:number,height:number){
  const image=makeCanvas(width,height),context=image.getContext('2d')!;
  const layers=[{cell:80,weight:.58},{cell:40,weight:.28},{cell:20,weight:.14}].map(layer=>({
    ...layer,
    columns:Math.ceil(width/layer.cell)+2,
    rows:Math.ceil(height/layer.cell)+2,
    samples:Array.from({length:(Math.ceil(width/layer.cell)+2)*(Math.ceil(height/layer.cell)+2)},()=>Math.random()),
  }));
  const noise=(x:number,y:number,layer:typeof layers[number])=>{
    const gx=x/layer.cell,gy=y/layer.cell,i=Math.floor(gx),j=Math.floor(gy),fx=gx-i,fy=gy-j;
    const at=(col:number,row:number)=>layer.samples[row*layer.columns+col];
    const top=at(i,j)*(1-fx)+at(i+1,j)*fx,bottom=at(i,j+1)*(1-fx)+at(i+1,j+1)*fx;
    return top*(1-fy)+bottom*fy;
  };
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const value=layers.reduce((sum,layer)=>sum+noise(x,y,layer)*layer.weight,0);
    context.fillStyle=value>.53?colors.cloud:colors.background;
    context.fillRect(x,y,1,1);
  }
  return image;
}
const F=[['...##...','..####..','...##...','..####..','...##...','..####..','.######.','########'],['...##...','.#####..','###.###.','#######.','...####.','..####..','.######.','########'],['#..##..#','########','.######.','..####..','..####..','..####..','.######.','########'],['##.##.##','########','.######.','.######.','.######.','.######.','########','########']];
const pieces=F.flatMap((form,n)=>[-.45,-.2,.25,.5].map(angle=>{const e=makeCanvas(16,16),x=e.getContext('2d')!;x.translate(8,8);x.rotate(angle);const px=(color:string,dx:number,dy:number)=>{x.fillStyle=color;form.forEach((row,j)=>[...row].forEach((value,i)=>{if(value==='#')x.fillRect(i-4+dx,j-4+dy,1.05,1.05);}));};for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,-1]])px(colors.shadow,dx,dy);px(n%2?colors.burgundy:colors.cream,0,0);const data=x.getImageData(0,0,16,16);for(let i=3;i<data.data.length;i+=4)data.data[i]=data.data[i]>110?255:0;x.putImageData(data,0,0);return e;}));

let W=0,H=0,k=1,cx=0,top0=0,floating:any[]=[],hover=false;
const box=document.getElementById('caja') as HTMLButtonElement;
const bubble=document.getElementById('globo') as HTMLDivElement;
const progress=document.getElementById('progreso') as HTMLDivElement;
export function measure(chess:ChessGame){
  k=Math.max(2,Math.floor(chess.playing?Math.min(innerWidth/104,(innerHeight-(innerWidth<700?170:40))/142):Math.min(innerWidth/110,innerHeight/130)));
  W=Math.ceil(innerWidth/k);H=Math.ceil(innerHeight/k);canvas.width=W;canvas.height=H;canvas.style.width=W*k+'px';canvas.style.height=H*k+'px';g.imageSmoothingEnabled=false;
  background=makeBackground(W+96,H+96);
  cx=W>>1;top0=chess.playing?Math.max(Math.ceil((innerWidth<700?155:20)/k),(H-138)>>1):(H>>1)-30;floating=[];const count=W>180?10:6;
  for(let i=0;i<count;i++){floating.push({x:Math.random()*W,y:Math.random()*H,p:Math.floor(Math.random()*pieces.length),s:Math.random()<.2?2:1});}
  box.style.left=(cx-30)*k+'px';box.style.top=(top0+39)*k+'px';box.style.width=60*k+'px';box.style.height=22*k+'px';placeBubble();
}
function placeBubble(){const style=bubble.style,right=(cx+22)*k;if(right+250<innerWidth){bubble.dataset.tail='side';style.left=right+'px';style.top=(top0+6)*k+'px';style.transform='none';}else{bubble.dataset.tail='bottom';style.left='50%';style.top=Math.max(56,top0*k-12)+'px';style.transform='translate(-50%,-100%)';if(top0*k<150)style.top='150px';}positionProgress();}
export function positionProgress(){const bounds=bubble.getBoundingClientRect();progress.style.left=`${bounds.left+bounds.width/2}px`;progress.style.top=bubble.dataset.tail==='bottom'?`${bounds.top-13}px`:`${bounds.bottom+7}px`;progress.style.transform='translateX(-50%)';}
const rect=(color:string,x:number,y:number,w:number,h:number)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
const B:any={p:['........','...##...','..####..','...##...','..####..','..####..','.######.','########'],n:['...##...','.#####..','###.###.','#######.','...####.','..####..','.######.','########'],b:['...##...','...##...','..##.#..','.###.##.','.######.','..####..','.######.','########'],r:['##.##.##','########','.######.','..####..','..####..','..####..','.######.','########'],q:['#..##..#','#.####.#','########','.######.','..####..','..####..','.######.','########'],k:['...##...','.######.','...##...','.######.','.######.','..####..','.######.','########']};
function drawPiece(type:string,color:string,x:number,y:number){const form=B[type],px=(fill:string,dx:number,dy:number)=>form.forEach((row:string,j:number)=>{for(let i=0;i<8;i++)if(row[i]==='#')rect(fill,x+i+dx,y+j+dy,1,1);});for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1]])px(colors.shadow,a,b);px(color==='w'?colors.creamLight:colors.burgundyDeep,0,0);}
function drawBoard(y:number,time:number,chess:ChessGame,dialogs:Dialogs){const state=chess.view,fade=quiet?1:Math.min(1,(time-state.since)/600),x=cx-48,y0=y+42,height=Math.max(1,Math.round(12*fade));if(sprites[dialogs.sprite]?.complete)g.drawImage(sprites[dialogs.sprite],cx-17,y);rect(colors.shadow,x-2,y0-2,100,height*8+8);rect(colors.burgundyDark,x,y0+height*8,96,4);const board=state.game.board();for(let j=0;j<8;j++)for(let i=0;i<8;i++){const square='abcdefgh'[i]+(8-j);let color:string=(i+j)%2?colors.burgundy:colors.creamSquare;if(state.lastMove&&(square===state.lastMove.from||square===state.lastMove.to))color=(i+j)%2?colors.burgundyMove:colors.creamMove;if(square===state.selected)color=colors.yellow;rect(color,x+i*12,y0+j*height,12,height);}if(fade<1)return;for(let j=0;j<8;j++)for(let i=0;i<8;i++){const piece=board[j][i];if(piece)drawPiece(piece.type,piece.color,x+i*12+2,y0+j*12+2);}for(const square of state.destinations){const i=square.charCodeAt(0)-97,j=8-Number(square[1]);rect(colors.shadow,x+i*12+4,y0+j*12+4,4,4);rect(colors.yellow,x+i*12+5,y0+j*12+5,2,2);}}

export function paint(time:number,chess:ChessGame,dialogs:Dialogs){const motion=quiet?0:time,offset=(motion/300|0)%96;g.drawImage(background,-offset,-offset);const step=motion/190|0;floating.forEach((item,i)=>{const shift=quiet?0:((step+i)%4<2?0:1),size=item.s*16;g.globalAlpha=item.s>1?.32:.16;g.drawImage(pieces[(item.p+((step+i*3)%12<6?0:1))%16],Math.round(item.x)+shift,Math.round(item.y+Math.sin(motion/1100+i)*3)-shift,size,size);});g.globalAlpha=1;const y=top0+Math.round(Math.sin(motion/800)*2),x=cx-28;if(chess.playing){drawBoard(y,time,chess,dialogs);return;}g.globalAlpha=.35;rect(colors.spriteShadow,cx-20,y+70,40,2);rect(colors.spriteShadow,cx-13,y+69,26,4);g.globalAlpha=1;if(sprites[dialogs.sprite]?.complete)g.drawImage(sprites[dialogs.sprite],cx-17,y);const phase=motion%4000,hop=quiet||phase>=360?0:[0,1,2,2,1,0][Math.floor(phase/60)];g.save();g.translate(0,-hop);rect(colors.shadow,x-2,y+40,60,19);if(hover)rect(colors.yellow,x-1,y+41,58,17);for(let j=0;j<2;j++)for(let i=0;i<8;i++)rect((i+j)%2?colors.burgundy:colors.cream,x+i*7,y+42+j*5,7,5);rect(colors.burgundyDark,x,y+52,56,5);rect(colors.cream,cx-3,y+52,6,3);g.restore();for(let i=0;i<10;i++){const q=(motion/45+i*29)%24;g.globalAlpha=1-q/24;rect(i%2?colors.burgundy:colors.cream,x+3+(i*17)%52,y+60+Math.round(q),i%3?1:2,i%3?1:2);}g.globalAlpha=1;}
export function getScale(){return {k,cx,top:top0};}
export function setHover(value:boolean){hover=value;}
