import { Chess } from 'chess.js';

const DATOS = ['Estudio un doble grado.','Estoy en ARUS.','Me va la programación competitiva, sobre todo con Python.','En ajedrez ando por los 1700.','Esta web la estoy montando yo, con ayuda de IA.'];
export type Move = any;

export class ChessGame {
  game: any = null;
  selected: string | null = null;
  destinations: string[] = [];
  lastMove: Move = null;
  since = 0;
  animationDuration = 250;
  thinking = false;
  reactionUntil = 0;
  onSelect:()=>void = () => {};
  onMove:(move:Move)=>void = () => {};
  private animationLockUntil = 0;
  private turns = 0;
  private botRequestId=0;
  private activeBotRequestId=0;
  private pendingSay:(text:string)=>void=()=>{};
  private botWorker=new Worker(new URL('./bot.worker.ts',import.meta.url),{type:'module'});

  constructor(){
    this.botWorker.onmessage=event=>{
      const {id,move}=event.data;
      if(id!==this.activeBotRequestId||!this.game||this.game.turn()!=='b')return;
      this.activeBotRequestId=0;
      this.finishBotMove(move,this.pendingSay);
    };
    this.botWorker.onerror=()=>{
      if(!this.activeBotRequestId||!this.game||this.game.turn()!=='b')return;
      this.activeBotRequestId=0;
      const fallback=this.game.moves({verbose:true})[0];
      this.finishBotMove(fallback,this.pendingSay);
    };
  }

  get playing() { return !!this.game; }
  get finished() { return !!this.game && this.game.game_over(); }
  get discovered() { return Math.min(DATOS.length, this.turns); }
  get view() { return { game:this.game, selected:this.selected, destinations:this.destinations, lastMove:this.lastMove, since:this.since, thinking:this.thinking, reactionUntil:this.reactionUntil }; }

  start(now: number) { this.botRequestId++;this.activeBotRequestId=0;this.game = new Chess(); this.since = now; this.selected = null; this.destinations = []; this.lastMove = null; this.animationLockUntil = 0; this.thinking = false; this.reactionUntil = 0; this.turns = 0; }
  private respond(say: (text: string)=>void) {
    if(!this.game||this.game.turn()!=='b')return;
    this.pendingSay=say;
    this.activeBotRequestId=++this.botRequestId;
    this.botWorker.postMessage({id:this.activeBotRequestId,fen:this.game.fen(),budgetMs:900,maxDepth:6});
  }
  private finishBotMove(move:Move,say:(text:string)=>void){
    let chosen:Move=null;
    if(this.game&&this.game.turn()==='b'){
      try{if(move)chosen=this.game.move(move);}catch{}
      if(!chosen){const fallback=this.game.moves({verbose:true})[0];if(fallback)chosen=this.game.move(fallback);}
    }
    if(chosen){this.lastMove=chosen;this.onMove(chosen);}
    this.thinking=false;
    if(chosen?.captured)this.reactionUntil=performance.now()+320;
    this.animationLockUntil=performance.now()+this.animationDuration;
    if (this.game.in_checkmate()) say('Jaque mate. ¡Buena partida!');
    else if (this.game.game_over()) say('Tablas. ¡Buena partida!');
    else say(DATOS[this.turns++%DATOS.length]);
  }
  click(event: MouseEvent, k: number, cx: number, top: number, now: number, say: (text:string)=>void) {
    if(now<this.animationLockUntil)return;
    if (!this.game || this.game.turn()!=='w' || this.game.game_over()) return;
    const i=Math.floor(event.clientX/k)-(cx-48), j=Math.floor(event.clientY/k)-(top+Math.round(Math.sin(now/800)*2)+42);
    if(i<0||j<0||i>=96||j>=96)return;
    const square='abcdefgh'[i/12|0]+(8-(j/12|0));
    if(this.selected&&this.destinations.includes(square)){
      this.lastMove=this.game.move({from:this.selected,to:square,promotion:'q'});this.selected=null;this.destinations=[];this.onMove(this.lastMove);
      this.animationLockUntil=now+this.animationDuration;
      if(this.game.game_over()){this.thinking=false;say(this.game.in_checkmate()?'¡Me has ganado! Bien jugado.':'Tablas. ¡Buena partida!');}else{this.thinking=true;window.setTimeout(()=>this.respond(say),500);}
      return;
    }
    const piece=this.game.get(square);this.selected=piece&&piece.color==='w'?square:null;
    this.destinations=this.selected?this.game.moves({square,verbose:true}).map((move:Move)=>move.to):[];
    if(this.selected)this.onSelect();
  }
}
