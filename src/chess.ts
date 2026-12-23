import { Chess } from 'chess.js';

const DATOS = ['Estudio un doble grado.','Estoy en ARUS.','Me va la programación competitiva, sobre todo con Python.','En ajedrez ando por los 1700.','Esta web la estoy montando yo, con ayuda de IA.'];
const V: Record<string, number> = { p:1,n:3,b:3.1,r:5,q:9,k:0 };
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

  get playing() { return !!this.game; }
  get finished() { return !!this.game && this.game.game_over(); }
  get discovered() { return Math.min(DATOS.length, this.turns); }
  get view() { return { game:this.game, selected:this.selected, destinations:this.destinations, lastMove:this.lastMove, since:this.since, thinking:this.thinking, reactionUntil:this.reactionUntil }; }

  start(now: number) { this.game = new Chess(); this.since = now; this.selected = null; this.destinations = []; this.lastMove = null; this.animationLockUntil = 0; this.thinking = false; this.reactionUntil = 0; this.turns = 0; }
  private value() { return this.game.board().flat().reduce((a: number,o: any) => o ? a+(o.color==='b'?1:-1)*V[o.type] : a,0); }
  private search(depth: number, alpha: number, beta: number, max: boolean): number {
    if (this.game.in_checkmate()) return max ? -99-depth : 99+depth;
    if (this.game.in_draw()) return 0;
    if (!depth) return this.value();
    let best = max ? -1e9 : 1e9;
    for (const move of this.game.moves()) {
      this.game.move(move); const value = this.search(depth-1,alpha,beta,!max); this.game.undo();
      if (max) { best=Math.max(best,value); alpha=Math.max(alpha,value); }
      else { best=Math.min(best,value); beta=Math.min(beta,value); }
      if (beta<=alpha) break;
    }
    return best;
  }
  private respond(say: (text: string)=>void) {
    let top=-1e9, chosen: Move;
    for (const move of this.game.moves({verbose:true})) {
      this.game.move(move); const value=this.search(1,-1e9,1e9,false)+Math.random()*.3; this.game.undo();
      if(value>top){top=value;chosen=move;}
    }
    if(chosen){this.game.move(chosen);this.lastMove=chosen;this.onMove(chosen);}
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
