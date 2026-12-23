import './style.css';
import { applyColors } from './colors';
import { AudioController } from './audio';
import { ChessGame } from './chess';
import { Dialogs } from './dialogs';
import { getLanguage, progressLabel, t, toggleLanguage } from './i18n';
import { beginSitting, getScale, isEnteringGame, measure, paint, positionProgress, setDragVisual, setDropOrigin, setHover } from './scene';

const audio=new AudioController(),chess=new ChessGame(),dialogs=new Dialogs(()=>audio.speech());
applyColors();
const box=document.getElementById('caja') as HTMLButtonElement;
const canvas=document.getElementById('c') as HTMLCanvasElement;
const endActions=document.getElementById('fin-partida') as HTMLElement;
const emailLink=document.getElementById('escribeme') as HTMLAnchorElement;
const progress=document.getElementById('progreso') as HTMLDivElement;
const audioButton=document.getElementById('audio-toggle') as HTMLButtonElement;
const menuToggle=document.getElementById('menu-toggle') as HTMLButtonElement;
const menuPanel=document.getElementById('menu-panel') as HTMLElement;
const languageButton=document.getElementById('language-toggle') as HTMLButtonElement;
const languageIcon=document.getElementById('language-icon') as HTMLImageElement;
const contactLink=document.getElementById('contact-link') as HTMLAnchorElement;
const hireLink=document.getElementById('hire-link') as HTMLAnchorElement;
const githubLink=document.getElementById('github-link') as HTMLAnchorElement;
const progressDots=Array.from(progress.children) as HTMLSpanElement[];
const EMAIL='franciscolilros@gmail.com';
const LINKEDIN_URL='https://www.linkedin.com/in/franciscolillo/';
const GITHUB_URL='https://github.com/franciscolilros';
emailLink.href=contactLink.href=`mailto:${EMAIL}`;
hireLink.href=LINKEDIN_URL;
githubLink.href=GITHUB_URL;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
chess.animationDuration=reducedMotion?0:250;
function refreshLanguage(){
  document.documentElement.lang=getLanguage();
  box.setAttribute('aria-label',t('sit'));
  canvas.setAttribute('aria-label',t('canvas'));
  menuPanel.setAttribute('aria-label',t('mainMenu'));
  endActions.setAttribute('aria-label',t('endMenu'));
  menuToggle.setAttribute('aria-label',menuPanel.hidden?t('menuOpen'):t('menuClose'));
  const audioLabel=audio.isMuted?t('enableAudio'):t('muteAudio');
  audioButton.setAttribute('aria-label',audioLabel);audioButton.title=audioLabel;
  contactLink.textContent=t('contact');hireLink.textContent=t('hire');githubLink.textContent=t('github');
  languageIcon.src=`/flags/${t('language')}.svg`;languageButton.setAttribute('aria-label',t('switchLanguage'));languageButton.title=t('switchLanguage');
  (document.getElementById('otra-partida') as HTMLButtonElement).textContent=t('anotherGame');
  emailLink.textContent=t('contactEnd');
  progress.setAttribute('aria-label',progressLabel(chess.discovered));
}
refreshLanguage();
chess.onSelect=()=>audio.select();
chess.onMove=move=>{if(move.captured)audio.capture();else audio.move();if(chess.game?.in_check())audio.check();if(chess.finished)audio.finish();};
function sit(){audio.activate();audio.sit();box.hidden=true;endActions.hidden=true;const enter=()=>{chess.start(performance.now());measure(chess);dialogs.say(t('gameStart'));};if(chess.playing)enter();else beginSitting(enter);}
let shownDiscovered=-1;
function loop(time:number){requestAnimationFrame(loop);paint(time,chess,dialogs);const discovered=chess.discovered;if(discovered!==shownDiscovered){shownDiscovered=discovered;progressDots.forEach((dot,index)=>dot.classList.toggle('descubierto',index<discovered));progress.setAttribute('aria-label',progressLabel(discovered));}if(chess.finished&&!endActions.hidden)endActions.hidden=false;}
box.onpointerenter=box.onfocus=()=>setHover(true);box.onpointerleave=box.onblur=()=>setHover(false);box.onclick=()=>sit();
let dragCandidate:{pointerId:number;from:string;piece:any;down:PointerEvent;startX:number;startY:number;active:boolean;offsetX?:number;offsetY?:number}|null=null,suppressBoardClick=false;
const squareAt=(clientX:number,clientY:number,now:number)=>{const{k,cx,top}=getScale(),i=Math.floor(clientX/k)-(cx-48),j=Math.floor(clientY/k)-(top+Math.round(Math.sin(now/800)*2)+42);return i<0||j<0||i>=96||j>=96?null:'abcdefgh'[i/12|0]+(8-(j/12|0));};
const boardSay=(text:string)=>dialogs.say(text);
canvas.addEventListener('pointerdown',event=>{
  audio.activate();
  if(isEnteringGame(performance.now(),chess)||!chess.game||chess.game.turn()!=='w'||chess.finished)return;
  const square=squareAt(event.clientX,event.clientY,performance.now()),piece=square?chess.game.get(square):null;
  if(piece?.color==='w')dragCandidate={pointerId:event.pointerId,from:square!,piece,down:event,startX:event.clientX,startY:event.clientY,active:false};
});
canvas.addEventListener('pointermove',event=>{
  const candidate=dragCandidate;if(!candidate||candidate.pointerId!==event.pointerId)return;
  const samples=event.getCoalescedEvents?.(),point=samples?.[samples.length-1]??event,now=performance.now(),{k}=getScale();
  const dragThreshold=event.pointerType==='touch'?7:2;
  if(!candidate.active&&Math.hypot(point.clientX-candidate.startX,point.clientY-candidate.startY)>=dragThreshold){
    chess.click(candidate.down,getScale().k,getScale().cx,getScale().top,now,boardSay);
    if(chess.selected!==candidate.from){dragCandidate=null;return;}
    const scale=getScale(),pieceX=scale.cx-48+(candidate.from.charCodeAt(0)-97)*12+2,pieceY=scale.top+Math.round(Math.sin(now/800)*2)+42+(8-Number(candidate.from[1]))*12+2;
    candidate.active=true;suppressBoardClick=true;candidate.offsetX=Math.max(0,Math.min(10,candidate.startX/k-pieceX));candidate.offsetY=Math.max(0,Math.min(10,candidate.startY/k-pieceY));canvas.setPointerCapture(event.pointerId);
  }
  if(candidate.active){setDragVisual({from:candidate.from,piece:candidate.piece.type,color:candidate.piece.color,x:point.clientX/k,y:point.clientY/k,offsetX:candidate.offsetX!,offsetY:candidate.offsetY!,started:now});event.preventDefault();}
});
canvas.addEventListener('pointerup',event=>{
  const candidate=dragCandidate;if(!candidate||candidate.pointerId!==event.pointerId)return;
  dragCandidate=null;if(!candidate.active)return;
  const now=performance.now(),target=squareAt(event.clientX,event.clientY,now),valid=!!target&&chess.destinations.includes(target),{k}=getScale();
  if(valid){const previous=chess.lastMove;chess.click(event,getScale().k,getScale().cx,getScale().top,now,boardSay);if(chess.lastMove!==previous)setDropOrigin(event.clientX/k-candidate.offsetX!,event.clientY/k-candidate.offsetY!);setDragVisual(null);}
  else setDragVisual({from:candidate.from,piece:candidate.piece.type,color:candidate.piece.color,x:event.clientX/k,y:event.clientY/k,offsetX:candidate.offsetX!,offsetY:candidate.offsetY!,started:now,releasedAt:now});
  suppressBoardClick=true;window.setTimeout(()=>{suppressBoardClick=false;},0);
  if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
});
canvas.addEventListener('pointercancel',event=>{const candidate=dragCandidate;if(!candidate||candidate.pointerId!==event.pointerId)return;dragCandidate=null;if(candidate.active){const{k}=getScale(),now=performance.now();setDragVisual({from:candidate.from,piece:candidate.piece.type,color:candidate.piece.color,x:event.clientX/k,y:event.clientY/k,offsetX:candidate.offsetX!,offsetY:candidate.offsetY!,started:now,releasedAt:now});suppressBoardClick=true;}});
canvas.onclick=event=>{if(suppressBoardClick){suppressBoardClick=false;return;}audio.activate();const now=performance.now();if(isEnteringGame(now,chess))return;chess.click(event,getScale().k,getScale().cx,getScale().top,now,text=>dialogs.say(text));};
(document.getElementById('otra-partida') as HTMLButtonElement).onclick=()=>sit();
const closeMenu=()=>{menuPanel.hidden=true;menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label',t('menuOpen'));};
menuToggle.onclick=()=>{audio.activate();const open=menuPanel.hidden;menuPanel.hidden=!open;menuToggle.setAttribute('aria-expanded',String(open));refreshLanguage();};
audioButton.onclick=()=>{audio.activate();const muted=audio.toggleMuted();audioButton.setAttribute('aria-pressed',String(muted));refreshLanguage();};
languageButton.onclick=()=>{toggleLanguage();refreshLanguage();dialogs.say(t('languageChanged'));};
for(const link of[contactLink,hireLink,githubLink])link.onclick=()=>closeMenu();
document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeMenu();refreshLanguage();menuToggle.focus();}});
document.addEventListener('click',event=>{if(!menuPanel.contains(event.target as Node)&&event.target!==menuToggle&&!menuToggle.contains(event.target as Node))closeMenu();});
new ResizeObserver(positionProgress).observe(document.getElementById('globo')!);
window.addEventListener('resize',()=>measure(chess));measure(chess);dialogs.startBlink();requestAnimationFrame(loop);dialogs.say(t('wantToPlay'));
