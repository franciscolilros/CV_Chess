import './style.css';
import { ChessGame } from './chess';
import { Dialogs } from './dialogs';
import { getScale, measure, paint, setHover } from './scene';

const chess=new ChessGame(),dialogs=new Dialogs();
const box=document.getElementById('caja') as HTMLButtonElement;
const canvas=document.getElementById('c') as HTMLCanvasElement;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function sit(){chess.start(performance.now());box.hidden=true;measure(chess);dialogs.say('Tú llevas blancas. Cada jugada, te cuento algo.');}
function loop(time:number){requestAnimationFrame(loop);if(time-lastFrame<33)return;lastFrame=time;paint(time,chess,dialogs);}
let lastFrame=0;
box.onpointerenter=box.onfocus=()=>setHover(true);box.onpointerleave=box.onblur=()=>setHover(false);box.onclick=()=>sit();
canvas.onclick=event=>chess.click(event,getScale().k,getScale().cx,getScale().top,reducedMotion?0:performance.now(),text=>dialogs.say(text));
(document.getElementById('cv') as HTMLButtonElement).onclick=()=>dialogs.say('Aquí se abrirá mi CV en PDF cuando lo añadamos.');
window.addEventListener('resize',()=>measure(chess));measure(chess);dialogs.startBlink();requestAnimationFrame(loop);dialogs.say('¿Echamos una? Pulsa el tablero.');
