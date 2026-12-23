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
const background=makeCanvas(96,96);
{
  const x=background.getContext('2d')!,N=8,R=Array.from({length:N*N},(_,i)=>(Math.sin(i*91.7+3)*4375.5)%1);
  const v=(a:number,b:number,s:number)=>{a/=s;b/=s;const m=96/s,i=a|0,j=b|0,f=a-i,h=b-j,q=(p:number,r:number)=>Math.abs(R[((r%m)*N+(p%m))%(N*N)]);return(q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h;};
  for(let y=0;y<96;y++)for(let i=0;i<96;i++){const n=v(i,y,16)*.65+v(i,y,8)*.35;x.fillStyle=n>.62?colors.cloud:n>.52?colors.background:colors.shadow;x.fillRect(i,y,1,1);}
}
const F=[['...##...','..####..','...##...','..####..','...##...','..####..','.######.','########'],['...##...','.#####..','###.###.','#######.','...####.','..####..','.######.','########'],['#..##..#','########','.######.','..####..','..####..','..####..','.######.','########'],['##.##.##','########','.######.','.######.','.######.','.######.','########','########']];
const pieces=F.flatMap((form,n)=>[-.45,-.2,.25,.5].map(angle=>{const e=makeCanvas(16,16),x=e.getContext('2d')!;x.translate(8,8);x.rotate(angle);const px=(color:string,dx:number,dy:number)=>{x.fillStyle=color;form.forEach((row,j)=>[...row].forEach((value,i)=>{if(value==='#')x.fillRect(i-4+dx,j-4+dy,1.05,1.05);}));};for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,-1]])px(colors.shadow,dx,dy);px(n%2?colors.burgundy:colors.cream,0,0);const data=x.getImageData(0,0,16,16);for(let i=3;i<data.data.length;i+=4)data.data[i]=data.data[i]>110?255:0;x.putImageData(data,0,0);return e;}));

let W=0,H=0,k=1,cx=0,top0=0,floating:any[]=[],hover=false;
const INTRO_BOARD_WIDTH=42,INTRO_BOARD_HEIGHT=18,INTRO_BOARD_TOP=43;
const box=document.getElementById('caja') as HTMLButtonElement;
const bubble=document.getElementById('globo') as HTMLDivElement;
const progress=document.getElementById('progreso') as HTMLDivElement;
const transitionCover=document.getElementById('transition-cover') as HTMLDivElement;
let sittingEntry:{started:number;switched:boolean;switchAt:number;onEnter:()=>void}|null=null;
export function measure(chess:ChessGame){
  k=Math.max(2,Math.floor(chess.playing?Math.min(innerWidth/104,(innerHeight-(innerWidth<700?170:40))/142):Math.min(innerWidth/110,innerHeight/130)));
  W=Math.ceil(innerWidth/k);H=Math.ceil(innerHeight/k);canvas.width=W;canvas.height=H;canvas.style.width=W*k+'px';canvas.style.height=H*k+'px';g.imageSmoothingEnabled=false;
  cx=W>>1;top0=chess.playing?Math.max(Math.ceil((innerWidth<700?155:20)/k),(H-138)>>1):(H>>1)-30;floating=[];const count=W>180?10:6;
  for(let i=0;i<count;i++){const left=i%2,row=(i>>1)/Math.ceil(count/2);floating.push({x:(left?.04:.72)*W+((i*37)%23)/100*W,y:row*H+((i*13)%17),p:(i*7)%16,s:i%3?1:2});}
  box.style.left=(cx-INTRO_BOARD_WIDTH/2)*k+'px';box.style.top=(top0+INTRO_BOARD_TOP)*k+'px';box.style.width=INTRO_BOARD_WIDTH*k+'px';box.style.height=INTRO_BOARD_HEIGHT*k+'px';placeBubble();
}
function placeBubble(){const style=bubble.style,right=(cx+22)*k;if(right+250<innerWidth){bubble.dataset.tail='side';style.left=right+'px';style.top=(top0+6)*k+'px';style.transform='none';}else{bubble.dataset.tail='bottom';style.left='50%';style.top=Math.max(56,top0*k-12)+'px';style.transform='translate(-50%,-100%)';if(top0*k<150)style.top='150px';}positionProgress();}
export function positionProgress(){const bounds=bubble.getBoundingClientRect();progress.style.left=`${bounds.left+bounds.width/2}px`;progress.style.top=bubble.dataset.tail==='bottom'?`${bounds.top-13}px`:`${bounds.bottom+7}px`;progress.style.transform='translateX(-50%)';}
const rect=(color:string,x:number,y:number,w:number,h:number)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
const B:any={p:['........','...##...','..####..','...##...','..####..','..####..','.######.','########'],n:['...##...','.#####..','###.###.','#######.','...####.','..####..','.######.','########'],b:['...##...','...##...','..##.#..','.###.##.','.######.','..####..','.######.','########'],r:['##.##.##','########','.######.','..####..','..####..','..####..','.######.','########'],q:['#..##..#','#.####.#','########','.######.','..####..','..####..','.######.','########'],k:['...##...','.######.','...##...','.######.','.######.','..####..','.######.','########']};
const MOVE_DURATION=250;
type DragVisual={from:string;piece:string;color:string;x:number;y:number;offsetX:number;offsetY:number;started:number;releasedAt?:number};
let dragVisual:DragVisual|null=null,pendingDropOrigin:{x:number;y:number}|null=null;
let observedMove:any=null,moveAnimation:{move:any;started:number;duration:number;dropOrigin?:{x:number;y:number}}|null=null;
const movingSprites=new Map<string,HTMLCanvasElement>();
function movingSprite(type:string,color:string){
  const key=`${type}${color}`;let sprite=movingSprites.get(key);if(sprite)return sprite;
  sprite=makeCanvas(10,10);const context=sprite.getContext('2d')!,form=B[type],fill=color==='w'?colors.creamLight:colors.burgundyDeep;
  const px=(paint:string,dx:number,dy:number)=>{context.fillStyle=paint;form.forEach((row:string,j:number)=>{for(let i=0;i<8;i++)if(row[i]==='#')context.fillRect(i+1+dx,j+1+dy,1,1);});};
  for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1]])px(colors.shadow,dx,dy);px(fill,0,0);
  movingSprites.set(key,sprite);return sprite;
}
function squarePosition(square:string,x:number,y:number){return{x:x+(square.charCodeAt(0)-97)*12+1,y:y+(8-Number(square[1]))*12+1};}
function drawMoving(type:string,color:string,x:number,y:number,width:number,height:number){g.imageSmoothingEnabled=false;g.drawImage(movingSprite(type,color),Math.round(x),Math.round(y),width,height);}
function motionProgress(time:number){return moveAnimation?Math.max(0,Math.min(1,(time-moveAnimation.started)/moveAnimation.duration)):1;}
function eased(value:number){return value*value*(3-2*value);}
function drawMovePiece(type:string,color:string,from:string,to:string,progress:number,arc:number){
  const start=squarePosition(from,cx-48,boardTop),end=squarePosition(to,cx-48,boardTop);
  if(moveAnimation?.dropOrigin){const t=eased(progress),x=moveAnimation.dropOrigin.x+(end.x-moveAnimation.dropOrigin.x)*t,y=moveAnimation.dropOrigin.y+(end.y-moveAnimation.dropOrigin.y)*t-Math.sin(Math.PI*progress)*2,scale=progress>.84?1-Math.sin((progress-.84)/.16*Math.PI)*.12:1;drawMoving(type,color,x,y,Math.round(10*scale),Math.round(10*(2-scale)));return;}
  let x=start.x,y=start.y,width=10,height=10;
  if(progress<.14){const t=progress/.14;x=start.x;y=start.y+Math.round(t);width=10+Math.round(t);height=10-Math.round(t*2);}
  else if(progress<.82){const t=(progress-.14)/.68,move=eased(t),lift=Math.sin(Math.PI*t)*arc;width=Math.round(9+Math.sin(Math.PI*t));height=Math.round(10+Math.sin(Math.PI*t));x=start.x+(end.x-start.x)*move;y=start.y+(end.y-start.y)*move-lift;}
  else {const t=(progress-.82)/.18;x=end.x;y=end.y;width=Math.round(12-2*t);height=Math.round(8+2*t);}
  drawMoving(type,color,x+(10-width)/2,y+(10-height)/2,width,height);
}
export function setDragVisual(value:DragVisual|null){dragVisual=value;}
export function setDropOrigin(x:number,y:number){pendingDropOrigin={x,y};}
let boardTop=0;
function captureSquare(move:any){return typeof move.flags==='string'&&move.flags.includes('e')?move.to[0]+move.from[1]:move.to;}
function drawCapturePixels(move:any,progress:number){
  const form=B[move.captured],where=squarePosition(captureSquare(move),cx-48,boardTop),t=Math.max(0,Math.min(1,(progress-.68)/.32)),color=move.color==='w'?colors.burgundyDeep:colors.creamLight;
  g.globalAlpha=1-t;
  form.forEach((row:string,j:number)=>{for(let i=0;i<8;i++)if(row[i]==='#'){
    const dx=Math.round((i-3.5)*t*2),dy=Math.round((j-3.5)*t*2-t*3);
    rect((i+j)%3===0?colors.shadow:color,where.x+1+i+dx,where.y+1+j+dy,1,1);
  }});
  g.globalAlpha=1;
}
function sitEase(value:number){const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t);}
export function beginSitting(onEnter:()=>void){
  if(quiet){canvas.style.transform='none';transitionCover.style.opacity='0';onEnter();return;}
  sittingEntry={started:performance.now(),switched:false,switchAt:0,onEnter};
}
export function isEnteringGame(time:number,chess:ChessGame){return !!sittingEntry||(!quiet&&chess.playing&&time-chess.since<360);}
function updateEntryTransition(time:number){
  if(!sittingEntry){canvas.style.transform='none';canvas.style.transformOrigin='0 0';transitionCover.style.opacity='0';return;}
  const entry=sittingEntry,elapsed=time-entry.started;
  if(!entry.switched){
    const zoom=1+.32*sitEase(elapsed/760),step=Math.floor(elapsed/128),shake=[0,1,0,-1][step%4];
    canvas.style.transformOrigin=`${Math.round(cx*k)}px ${Math.round((top0+54)*k)}px`;
    canvas.style.transform=`translate(${shake*k}px,${-shake*k}px) scale(${zoom})`;
    transitionCover.style.opacity=elapsed<700?'0':String(sitEase((elapsed-700)/200));
    if(elapsed>=900){
      canvas.style.transform='none';canvas.style.transformOrigin='0 0';transitionCover.style.opacity='1';
      entry.switched=true;entry.switchAt=time;entry.onEnter();
    }
    return;
  }
  const afterSwitch=time-entry.switchAt,cover=afterSwitch<80?1:1-sitEase((afterSwitch-80)/280);
  transitionCover.style.opacity=String(Math.max(0,Math.min(1,cover)));
  if(afterSwitch>=360){transitionCover.style.opacity='0';sittingEntry=null;}
}
function drawPiece(type:string,color:string,x:number,y:number){const form=B[type],px=(fill:string,dx:number,dy:number)=>form.forEach((row:string,j:number)=>{for(let i=0;i<8;i++)if(row[i]==='#')rect(fill,x+i+dx,y+j+dy,1,1);});for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1]])px(colors.shadow,a,b);px(color==='w'?colors.creamLight:colors.burgundyDeep,0,0);}
function drawBoard(y:number,time:number,chess:ChessGame,dialogs:Dialogs){
  const state=chess.view,elapsed=Math.max(0,time-state.since),open=quiet?1:sitEase((elapsed-100)/400),x=cx-48,y0=y+42,height=Math.max(1,Math.round(12*open));
  const sprite=sprites[dialogs.sprite];
  if(sprite?.complete){let width=sprite.naturalWidth,heightPx=sprite.naturalHeight,dx=0,dy=0;
    if(state.thinking&&!quiet){width-=1;heightPx-=1;dx=Math.round(Math.sin(time/150)*1);dy=1;}
    if(state.reactionUntil>time&&!quiet){const reaction=1-(state.reactionUntil-time)/320;if(reaction<.28){width+=2;heightPx-=1;dx=-2;dy=-1;}else if(reaction<.62){dx=1;dy=1;}}
    g.drawImage(sprite,Math.round(cx-width/2)+dx,Math.round(y+sprite.naturalHeight-heightPx)+dy,width,heightPx);
  }
  rect(colors.shadow,x-2,y0-2,100,height*8+8);rect(colors.burgundyDark,x,y0+height*8,96,4);
  const board=state.game.board(),active=!!moveAnimation&&!quiet&&time-moveAnimation.started<moveAnimation.duration,progress=active?motionProgress(time):1,move=moveAnimation?.move;
  boardTop=y0;
  let rookFrom='',rookTo='';
  if(active&&typeof move.flags==='string'&&(move.flags.includes('k')||move.flags.includes('q'))){const rank=move.from[1],kingSide=move.flags.includes('k');rookFrom=(kingSide?'h':'a')+rank;rookTo=(kingSide?'f':'d')+rank;}
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const square='abcdefgh'[i]+(8-j);let color:string=(i+j)%2?colors.burgundy:colors.creamSquare;
    if(state.lastMove&&(square===state.lastMove.from||square===state.lastMove.to))color=(i+j)%2?colors.burgundyMove:colors.creamMove;
    if(square===state.selected)color=colors.yellow;rect(color,x+i*12,y0+j*height,12,height);
  }
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const square='abcdefgh'[i]+(8-j),piece=board[j][i];if(!piece||dragVisual?.from===square)continue;
    if(active&&(square===move.to||square===rookTo))continue;
    let fall=0;
    if(!quiet){const fallStart=250+j*18+i*2,fallTime=Math.max(0,Math.min(1,(elapsed-fallStart)/285));if(elapsed<fallStart)continue;fall=Math.round((1-sitEase(fallTime))*8-Math.sin(Math.PI*fallTime)*1.5);}
    drawPiece(piece.type,piece.color,x+i*12+2,y0+j*height+2-fall);
  }
  if(active){
    const captureAt=captureSquare(move),captureColor=move.color==='w'?'b':'w';
    if(move.captured){if(progress<.68){const pos=squarePosition(captureAt,x,y0);drawPiece(move.captured,captureColor,pos.x+1,pos.y+1);}else drawCapturePixels(move,progress);}
    drawMovePiece(move.piece,move.color,move.from,move.to,progress,7);
    if(rookFrom){drawMovePiece('r',move.color,rookFrom,rookTo,progress,4);}
  }
  if(dragVisual){
    const from=squarePosition(dragVisual.from,x,y0),elapsed=dragVisual.releasedAt?time-dragVisual.releasedAt:0;
    if(dragVisual.releasedAt&&elapsed>=130)dragVisual=null;
    else if(dragVisual.releasedAt){const t=quiet?1:eased(Math.max(0,Math.min(1,elapsed/130))),start={x:dragVisual.x-dragVisual.offsetX,y:dragVisual.y-dragVisual.offsetY};rect(colors.shadow,from.x+1,from.y+9,8,2);drawMoving(dragVisual.piece,dragVisual.color,start.x+(from.x-start.x)*t,start.y+(from.y-start.y)*t,10,10);}
    else {const pickup=quiet?1:Math.min(1,(time-dragVisual.started)/90),lift=quiet?0:Math.round(pickup*2),pieceX=dragVisual.x-dragVisual.offsetX,pieceY=dragVisual.y-dragVisual.offsetY-lift;g.globalAlpha=.22;rect(colors.shadow,from.x+1,from.y+9,8,2);g.globalAlpha=.42;rect(colors.shadow,pieceX+1,pieceY+10,8,2);g.globalAlpha=1;drawMoving(dragVisual.piece,dragVisual.color,pieceX,pieceY,10+Math.round(pickup),10-Math.round(pickup));}
  }
  for(const square of state.destinations){const i=square.charCodeAt(0)-97,j=8-Number(square[1]);rect(colors.shadow,x+i*12+4,y0+j*12+4,4,4);rect(colors.yellow,x+i*12+5,y0+j*12+5,2,2);}
}

function makeIntroBoard(){
  const image=makeCanvas(96,42),context=image.getContext('2d')!;
  context.imageSmoothingEnabled=false;
  const polygon=(points:number[][],color:string)=>{context.fillStyle=color;context.beginPath();context.moveTo(Math.round(points[0][0]),Math.round(points[0][1]));for(const point of points.slice(1))context.lineTo(Math.round(point[0]),Math.round(point[1]));context.closePath();context.fill();};
  // Low frontal angle: show the board's depth as a shallow strip, with the
  // nearest rank of pieces hiding the ranks set behind it.
  const point=(file:number,row:number)=>{const depth=row/8,left=8-3*depth,width=80+6*depth;return[Math.round(left+width*file/8),Math.round(4+22*depth)];};
  const farLeft=point(0,0),farRight=point(8,0),nearLeft=point(0,8),nearRight=point(8,8),edge=(p:number[])=>[p[0],p[1]+7];
  polygon([farLeft,nearLeft,edge(nearLeft),edge(farLeft)],colors.burgundyDark);
  polygon([nearLeft,nearRight,edge(nearRight),edge(nearLeft)],colors.burgundy);
  polygon([farRight,nearRight,edge(nearRight),edge(farRight)],colors.burgundyDeep);
  for(let y=30;y<36;y+=2)polygon([[4,y],[92,y],[92,y+1],[4,y+1]],y%4?colors.burgundyDark:colors.burgundyDeep);
  for(let row=0;row<8;row++)for(let file=0;file<8;file++){
    const p=point(file,row),a=point(file+1,row),b=point(file,row+1),c=point(file+1,row+1);
    polygon([p,a,c,b],(file+row)%2?colors.burgundy:colors.creamSquare);
  }
  context.strokeStyle=colors.burgundyDeep;context.lineWidth=1;context.beginPath();context.moveTo(farLeft[0],farLeft[1]);context.lineTo(farRight[0],farRight[1]);context.lineTo(nearRight[0],nearRight[1]);context.lineTo(nearLeft[0],nearLeft[1]);context.closePath();context.stroke();
  const backRank=['r','n','b','q','k','b','n','r'];
  const figures=backRank.map((type,file)=>({file,row:7,type}));
  for(const figure of figures){
    const center=point(figure.file+.5,figure.row+.35),pattern=B[figure.type] as string[],width=10,height=13,baseX=Math.round(center[0]-width/2),topY=Math.round(center[1]-height+2),fill=colors.creamLight,shade=colors.creamMove,mask=Array.from({length:height},(_,row)=>Array.from({length:width},(_,col)=>pattern[Math.min(7,Math.floor(row*8/height))][Math.min(7,Math.floor(col*8/width))]==='#'));
    context.fillStyle=colors.shadow;
    for(let row=0;row<height;row++)for(let col=0;col<width;col++)if(mask[row][col])for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(!mask[row+dy]?.[col+dx])context.fillRect(baseX+col+dx,topY+row+dy,1,1);
    for(let row=0;row<height;row++)for(let col=0;col<width;col++)if(mask[row][col])context.fillRect(baseX+col+1,topY+row+1,1,1);
    for(let row=0;row<height;row++)for(let col=0;col<width;col++)if(mask[row][col]){context.fillStyle=col>=8?shade:fill;context.fillRect(baseX+col,topY+row,1,1);}
  }
  return image;
}
const introBoard=makeIntroBoard();
export function paint(time:number,chess:ChessGame,dialogs:Dialogs){
  updateEntryTransition(time);
  const currentMove=chess.view.lastMove;
  if(currentMove!==observedMove){observedMove=currentMove;moveAnimation=currentMove&&!quiet?{move:currentMove,started:time,duration:pendingDropOrigin?130:MOVE_DURATION,dropOrigin:pendingDropOrigin??undefined}:null;pendingDropOrigin=null;}
  if(moveAnimation&&time-moveAnimation.started>=MOVE_DURATION)moveAnimation=null;
  const motion=quiet?0:time,offset=(motion/300|0)%96;for(let x=-offset;x<W;x+=96)for(let y=-offset;y<H;y+=96)g.drawImage(background,x,y);
  const step=motion/190|0;floating.forEach((item,i)=>{const shift=quiet?0:((step+i)%4<2?0:1),size=item.s*16;g.globalAlpha=item.s>1?.32:.16;g.drawImage(pieces[(item.p+((step+i*3)%12<6?0:1))%pieces.length],Math.round(item.x)+shift,Math.round(item.y+Math.sin(motion/1100+i)*3)-shift,size,size);});
  g.globalAlpha=1;const y=top0+Math.round(Math.sin(motion/1100)),x=cx-28;if(chess.playing){drawBoard(y,time,chess,dialogs);return;}
  const walking=!!sittingEntry&&!sittingEntry.switched,walkElapsed=walking?time-sittingEntry!.started:0,walkProgress=walking?sitEase(walkElapsed/700):0,walkingStep=walking?Math.floor(walkElapsed/128):0,bob=walking?[0,-1,0,1][walkingStep%4]:0,travel=walking?-10+Math.round(walkProgress*10):0;
  g.globalAlpha=.35;rect(colors.spriteShadow,cx-20,y+70+travel,40,2);rect(colors.spriteShadow,cx-13,y+69+travel,26,4);g.globalAlpha=1;
  const sprite=sprites[dialogs.sprite];if(sprite?.complete){const scale=walking ? .72+.28*walkProgress : 1,width=Math.max(1,Math.round(sprite.naturalWidth*scale)),height=Math.max(1,Math.round(sprite.naturalHeight*scale)),sway=walking?(walkingStep%2?1:-1):0;g.drawImage(sprite,Math.round(cx-width/2)+sway,Math.round(y+travel+bob+sprite.naturalHeight-height),width,height);}
  const phase=motion%4000,hop=walking||quiet||phase>=360?0:[0,1,2,2,1,0][Math.floor(phase/60)],boardX=cx-INTRO_BOARD_WIDTH/2,boardY=y+INTRO_BOARD_TOP;g.save();g.translate(0,-hop);
  if(hover){for(let pad=4;pad>=1;pad--){g.globalAlpha=(5-pad)*.035;g.strokeStyle=colors.yellow;g.lineWidth=1;g.strokeRect(boardX-pad,boardY-pad,INTRO_BOARD_WIDTH+pad*2,INTRO_BOARD_HEIGHT+pad*2);}}
  g.globalAlpha=.4;rect(colors.shadow,boardX+2,boardY+INTRO_BOARD_HEIGHT-1,INTRO_BOARD_WIDTH-4,3);g.globalAlpha=1;g.drawImage(introBoard,boardX,boardY,INTRO_BOARD_WIDTH,INTRO_BOARD_HEIGHT);g.restore();
  for(let i=0;i<10;i++){const q=(motion/45+i*29)%24;g.globalAlpha=1-q/24;rect(i%2?colors.burgundy:colors.cream,x+3+(i*17)%52,y+60+Math.round(q),i%3?1:2,i%3?1:2);}g.globalAlpha=1;
}
export function getScale(){return {k,cx,top:top0};}
export function setHover(value:boolean){hover=value;}
