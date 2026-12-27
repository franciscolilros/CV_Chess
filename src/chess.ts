import { Chess } from 'chess.js';
import { DialoguePool, type MessageRef } from './dialogs';

export type Move = any;
export type MoveQuality = 'brilliant' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';
export type MoveEvaluation = { quality: MoveQuality; cpLoss: number; beforeCp: number; afterCp: number };
export type GameSummary = { result: 'win' | 'loss' | 'draw'; totalMoves: number; history: string[]; counts: Record<MoveQuality, number> };

const emptyCounts=():Record<MoveQuality,number>=>({brilliant:0,good:0,inaccuracy:0,mistake:0,blunder:0});

const EASTER_EGG_MATE_LINE=['d4','f5','e4','fxe4','Nc3','Nf6','Bg5','Nc6','Bxf6','gxf6','Qh5#'];
function isEasterEggMate(history:string[]){
  return history.length===EASTER_EGG_MATE_LINE.length&&EASTER_EGG_MATE_LINE.every((move,i)=>history[i]===move);
}

export class ChessGame {
  game: any = null;
  selected: string | null = null;
  destinations: string[] = [];
  lastMove: Move = null;
  since = 0;
  animationDuration = 250;
  thinking = false;
  reactionUntil = 0;
  lastEvaluation: MoveEvaluation | null = null;
  onSelect:()=>void = () => {};
  onMove:(move:Move)=>void = () => {};
  onMoveEvaluation:(evaluation:MoveEvaluation)=>void = () => {};
  onEasterEgg:()=>void = () => {};
  private animationLockUntil = 0;
  private dialoguePool=new DialoguePool();
  private botRequestId=0;
  private activeBotRequestId=0;
  private pendingResetEval=false;
  private gameNumber=0;
  private saidBlunderThisGame=false;
  private saidMistakeThisGame=false;
  private moveCounts:Record<MoveQuality,number>=emptyCounts();
  private pendingQualityMessage:MessageRef|null=null;
  private pendingSay:(message:MessageRef)=>void=()=>{};
  private botWorker=new Worker(new URL('./bot.worker.ts',import.meta.url),{type:'module'});

  constructor(){
    this.botWorker.onmessage=event=>{
      const {id,move,evaluation}=event.data;
      if(id!==this.activeBotRequestId||!this.game||this.game.turn()!=='b')return;
      this.activeBotRequestId=0;
      if(evaluation){
        this.lastEvaluation=evaluation;
        this.moveCounts[evaluation.quality as MoveQuality]++;
        this.pendingQualityMessage=this.pickQualityMessage(evaluation);
        this.onMoveEvaluation(evaluation);
      }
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
  get view() { return { game:this.game, selected:this.selected, destinations:this.destinations, lastMove:this.lastMove, since:this.since, thinking:this.thinking, reactionUntil:this.reactionUntil }; }

  private pickQualityMessage(evaluation:MoveEvaluation):MessageRef|null{
    if(evaluation.quality==='brilliant')return{kind:'ui',key:'moveBrilliant'};
    if(evaluation.quality==='blunder'&&!this.saidBlunderThisGame){this.saidBlunderThisGame=true;return{kind:'ui',key:'moveBlunder'};}
    if(evaluation.quality==='mistake'&&!this.saidMistakeThisGame&&this.gameNumber%2===1){this.saidMistakeThisGame=true;return{kind:'ui',key:'moveMistake'};}
    return null;
  }

  getSummary():GameSummary|null{
    if(!this.game)return null;
    const history=this.game.history() as string[];
    const result:GameSummary['result']=this.game.in_checkmate()?(this.game.turn()==='b'?'win':'loss'):'draw';
    return{result,totalMoves:Math.ceil(history.length/2),history,counts:{...this.moveCounts}};
  }

  loadSampleSummary():GameSummary{
    const sample=['e4','e5','Nf3','Nc6','Bc4','Bc5','c3','Nf6','d4','exd4','cxd4','Bb4+','Nc3','Nxe4','O-O','Bxc3','d5','Bf6','Re1','Ne7','Rxe4','d6','Bg5','Bxg5','Nxg5','O-O','Qh5','h6','Rae1'];
    return{result:'win',totalMoves:Math.ceil(sample.length/2),history:sample,counts:{brilliant:2,good:8,inaccuracy:2,mistake:1,blunder:0}};
  }

  start(now: number):MessageRef { this.botRequestId++;this.activeBotRequestId=0;this.game = new Chess(); this.since = now; this.selected = null; this.destinations = []; this.lastMove = null; this.lastEvaluation = null; this.pendingResetEval = true; this.gameNumber++; this.saidBlunderThisGame = false; this.saidMistakeThisGame = false; this.moveCounts = emptyCounts(); this.pendingQualityMessage = null; this.animationLockUntil = 0; this.thinking = false; this.reactionUntil = 0; this.dialoguePool.reset(); return this.dialoguePool.next(); }
  private respond(say: (message:MessageRef)=>void) {
    if(!this.game||this.game.turn()!=='b')return;
    this.pendingSay=say;
    this.activeBotRequestId=++this.botRequestId;
    const resetEval=this.pendingResetEval;this.pendingResetEval=false;
    this.botWorker.postMessage({id:this.activeBotRequestId,fen:this.game.fen(),history:this.game.history(),resetEval,budgetMs:900,maxDepth:6});
  }
  private finishBotMove(move:Move,say:(message:MessageRef)=>void){
    const qualityMessage=this.pendingQualityMessage;this.pendingQualityMessage=null;
    let chosen:Move=null;
    if(this.game&&this.game.turn()==='b'){
      try{if(move)chosen=this.game.move(move);}catch{}
      if(!chosen){const fallback=this.game.moves({verbose:true})[0];if(fallback)chosen=this.game.move(fallback);}
    }
    if(chosen){this.lastMove=chosen;this.onMove(chosen);}
    this.thinking=false;
    if(chosen?.captured)this.reactionUntil=performance.now()+320;
    this.animationLockUntil=performance.now()+this.animationDuration;
    if (this.game.in_checkmate()) say({kind:'ui',key:'checkmate'});
    else if (this.game.game_over()) say({kind:'ui',key:'draw'});
    else say(qualityMessage??this.dialoguePool.next());
  }
  click(event: MouseEvent, k: number, cx: number, top: number, now: number, say: (message:MessageRef)=>void) {
    if(now<this.animationLockUntil)return;
    if (!this.game || this.game.turn()!=='w' || this.game.game_over()) return;
    const i=Math.floor(event.clientX/k)-(cx-48), j=Math.floor(event.clientY/k)-(top+Math.round(Math.sin(now/800)*2)+42);
    if(i<0||j<0||i>=96||j>=96)return;
    const square='abcdefgh'[i/12|0]+(8-(j/12|0));
    if(this.selected&&this.destinations.includes(square)){
      this.lastMove=this.game.move({from:this.selected,to:square,promotion:'q'});this.selected=null;this.destinations=[];this.onMove(this.lastMove);
      this.animationLockUntil=now+this.animationDuration;
      if(this.game.game_over()){
        this.thinking=false;
        if(this.game.in_checkmate()&&isEasterEggMate(this.game.history())){
          this.onEasterEgg();
          say({kind:'dialogue',id:'easter_egg_mate'});
          window.setTimeout(()=>say({kind:'ui',key:'easterEggMateStory'}),3200);
        }
        else say({kind:'ui',key:this.game.in_checkmate()?'playerWon':'draw'});
      }else{this.thinking=true;window.setTimeout(()=>this.respond(say),500);}
      return;
    }
    const piece=this.game.get(square);this.selected=piece&&piece.color==='w'?square:null;
    this.destinations=this.selected?this.game.moves({square,verbose:true}).map((move:Move)=>move.to):[];
    if(this.selected)this.onSelect();
  }
}
