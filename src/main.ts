import './style.css';
import { applyColors } from './colors';
import { AudioController } from './audio';
import { ChessGame } from './chess';
import { Dialogs } from './dialogs';
import { beginSitting, getScale, isEnteringGame, measure, paint, positionProgress, setHover } from './scene';

const audio=new AudioController(),chess=new ChessGame(),dialogs=new Dialogs(()=>audio.speech());
applyColors();
const box=document.getElementById('caja') as HTMLButtonElement;
const canvas=document.getElementById('c') as HTMLCanvasElement;
const endActions=document.getElementById('fin-partida') as HTMLElement;
const emailLink=document.getElementById('escribeme') as HTMLAnchorElement;
const progress=document.getElementById('progreso') as HTMLDivElement;
const audioButton=document.getElementById('audio-toggle') as HTMLButtonElement;
const progressDots=Array.from(progress.children) as HTMLSpanElement[];
const EMAIL=''; // Rellena aquí la dirección de contacto.
emailLink.href=`mailto:${EMAIL}`;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
chess.animationDuration=reducedMotion?0:250;
chess.onSelect=()=>audio.select();
chess.onMove=move=>{if(move.captured)audio.capture();else audio.move();if(chess.game?.in_check())audio.check();if(chess.finished)audio.finish();};
function sit(){audio.activate();audio.sit();box.hidden=true;endActions.hidden=true;const enter=()=>{chess.start(performance.now());measure(chess);dialogs.say('Tú llevas blancas. Cada jugada, te cuento algo.');};if(chess.playing)enter();else beginSitting(enter);}
function loop(time:number){requestAnimationFrame(loop);if(time-lastFrame<33)return;lastFrame=time;paint(time,chess,dialogs);const discovered=chess.discovered;progressDots.forEach((dot,index)=>dot.classList.toggle('descubierto',index<discovered));progress.setAttribute('aria-label',`${discovered} de 5 datos descubiertos`);if(chess.finished)endActions.hidden=false;}
let lastFrame=0;
box.onpointerenter=box.onfocus=()=>setHover(true);box.onpointerleave=box.onblur=()=>setHover(false);box.onclick=()=>sit();
canvas.onclick=event=>{audio.activate();const now=performance.now();if(isEnteringGame(now,chess))return;chess.click(event,getScale().k,getScale().cx,getScale().top,now,text=>dialogs.say(text));};
(document.getElementById('cv') as HTMLButtonElement).onclick=()=>{audio.activate();dialogs.say('Aquí se abrirá mi CV en PDF cuando lo añadamos.');};
(document.getElementById('otra-partida') as HTMLButtonElement).onclick=()=>sit();
audioButton.onclick=()=>{audio.activate();const muted=audio.toggleMuted();audioButton.setAttribute('aria-pressed',String(muted));audioButton.setAttribute('aria-label',muted?'Activar audio':'Silenciar audio');audioButton.title=muted?'Activar audio':'Silenciar audio';};
new ResizeObserver(positionProgress).observe(document.getElementById('globo')!);
window.addEventListener('resize',()=>measure(chess));measure(chess);dialogs.startBlink();requestAnimationFrame(loop);dialogs.say('¿Echamos una? Pulsa el tablero.');
