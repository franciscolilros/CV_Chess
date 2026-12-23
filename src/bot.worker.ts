import { Chess } from 'chess.js';

type SearchMove={from:string;to:string;promotion?:string;piece:string;captured?:string;flags?:string};
type Request={id:number;fen:string;budgetMs:number;maxDepth:number};
type Entry={depth:number;score:number;bound:'exact'|'lower'|'upper';move?:SearchMove};

const VALUE:Record<string,number>={p:100,n:320,b:335,r:500,q:900,k:0};
const MATE=100000,INFINITY=1_000_000;
const STOP={searchStopped:true};

function evaluate(game:any){
  const board=game.board();let score=0,whiteBishops=0,blackBishops=0;
  for(let row=0;row<8;row++)for(let file=0;file<8;file++){
    const piece=board[row][file];if(!piece)continue;
    const sign=piece.color==='w'?1:-1,advance=piece.color==='w'?6-row:row-1,center=3.5-Math.abs(file-3.5)+3.5-Math.abs(row-3.5);
    let positional=0;
    if(piece.type==='p')positional=advance*8+center*2;
    else if(piece.type==='n')positional=center*7;
    else if(piece.type==='b'){positional=center*4;if(piece.color==='w')whiteBishops++;else blackBishops++;}
    else if(piece.type==='r')positional=advance>0?advance*1.5:0;
    else if(piece.type==='q')positional=center*1.5;
    else if(piece.type==='k'&&(file===2||file===6)&&row===(piece.color==='w'?7:0))positional=28;
    score+=sign*(VALUE[piece.type]+positional);
  }
  if(whiteBishops>=2)score+=28;if(blackBishops>=2)score-=28;
  return game.turn()==='w'?score:-score;
}

function orderScore(move:SearchMove,preferred?:SearchMove){
  let score=0;
  if(preferred&&move.from===preferred.from&&move.to===preferred.to&&move.promotion===preferred.promotion)score+=20_000;
  if(move.captured)score+=10_000+VALUE[move.captured]*10-VALUE[move.piece];
  if(move.promotion)score+=8_000+VALUE[move.promotion];
  if(move.flags?.includes('k')||move.flags?.includes('q'))score+=40;
  return score;
}

function search(game:any,depth:number,alpha:number,beta:number,ply:number,deadline:number,nodes:{count:number},table:Map<string,Entry>):number{
  nodes.count++;if((nodes.count&63)===0&&performance.now()>deadline)throw STOP;
  if(game.in_checkmate())return -MATE+ply;
  if(game.in_draw())return 0;
  if(depth<=0)return evaluate(game);
  const key=game.fen(),originalAlpha=alpha,entry=table.get(key);
  if(entry&&entry.depth>=depth){
    if(entry.bound==='exact')return entry.score;
    if(entry.bound==='lower')alpha=Math.max(alpha,entry.score);else beta=Math.min(beta,entry.score);
    if(alpha>=beta)return entry.score;
  }
  const moves=game.moves({verbose:true}) as SearchMove[];
  moves.sort((a,b)=>orderScore(b,entry?.move)-orderScore(a,entry?.move));
  let best=-INFINITY,bestMove:SearchMove|undefined;
  for(const move of moves){
    game.move(move);const score=-search(game,depth-1,-beta,-alpha,ply+1,deadline,nodes,table);game.undo();
    if(score>best){best=score;bestMove=move;}
    alpha=Math.max(alpha,best);if(alpha>=beta)break;
  }
  const bound:Entry['bound']=best<=originalAlpha?'upper':best>=beta?'lower':'exact';
  table.set(key,{depth,score:best,bound,move:bestMove});
  if(table.size>50000)table.clear();
  return best;
}

function choose(game:any,budgetMs:number,maxDepth:number){
  const root=game.moves({verbose:true}) as SearchMove[];if(!root.length)return null;
  let best=root[0],deadline=performance.now()+budgetMs;const table=new Map<string,Entry>(),nodes={count:0};
  for(let depth=1;depth<=maxDepth;depth++){
    let depthBest:SearchMove|undefined,alpha=-INFINITY,complete=true;
    const moves=[...root].sort((a,b)=>orderScore(b,best)-orderScore(a,best));
    try{
      for(const move of moves){
        game.move(move);const score=-search(game,depth-1,-INFINITY,-alpha,1,deadline,nodes,table);game.undo();
        if(score>alpha){alpha=score;depthBest=move;}
      }
    }catch(error){if(error!==STOP)throw error;complete=false;}
    if(!complete)break;
    if(depthBest)best=depthBest;
    if(Math.abs(alpha)>MATE-100)break;
  }
  return{from:best.from,to:best.to,promotion:best.promotion};
}

self.onmessage=(event:MessageEvent<Request>)=>{
  const request=event.data;
  try{
    const game=new Chess(request.fen),move=choose(game,request.budgetMs,request.maxDepth);
    self.postMessage({id:request.id,move});
  }catch{
    self.postMessage({id:request.id,move:null});
  }
};
