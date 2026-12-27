import openingBook from './opening-book.json';

type BotDifficulty='relax'|'club'|'serious';
type MoveQuality='brilliant'|'good'|'inaccuracy'|'mistake'|'blunder';
type MoveEvaluation={quality:MoveQuality;cpLoss:number;beforeCp:number;afterCp:number};
type Request={id:number;fen:string;history?:string[];resetEval?:boolean;difficulty?:BotDifficulty};
type BookChoice={uci:string;count:number};
type Book=Record<string,BookChoice[]>;

const DIFFICULTY_CONFIG:Record<BotDifficulty,{elo:number;movetime:number}>={
  relax:{elo:1150,movetime:400},
  club:{elo:1500,movetime:700},
  serious:{elo:1850,movetime:950},
};
const EASTER_EGG_LINE=['d4','f5','e4','fxe4','Nc3','Nf6','Bg5','Nc6','Bxf6','gxf6'];
const book=openingBook as Book;
const engine=new Worker('/engine/stockfish-19-lite-single.js');
let ready=false;
let active:Request|null=null;
let currentDifficulty:BotDifficulty='club';
let appliedDifficulty:BotDifficulty='club';
let lastWhiteCp=25;
let latestScoreCp:number|null=null;

function fromUci(uci:string){
  return{from:uci.slice(0,2),to:uci.slice(2,4),...(uci.length>4?{promotion:uci[4]}:{})};
}

function chooseForcedEasterEggMove(history?:string[]):string|null{
  if(!history||history.length%2!==1||history.length>=EASTER_EGG_LINE.length)return null;
  for(let i=0;i<history.length;i++)if(history[i]!==EASTER_EGG_LINE[i])return null;
  return EASTER_EGG_LINE[history.length];
}

function chooseBookMove(fen:string){
  const key=fen.split(' ').slice(0,4).join(' '),choices=book[key];
  if(!choices?.length)return null;
  const total=choices.reduce((sum,choice)=>sum+choice.count,0);
  let roll=Math.random()*total;
  for(const choice of choices){roll-=choice.count;if(roll<0)return fromUci(choice.uci);}
  return fromUci(choices[choices.length-1].uci);
}

function parseScoreCp(line:string):number|null{
  const mate=line.match(/\bscore mate (-?\d+)/);
  if(mate){const n=Number(mate[1]);return n===0?0:Math.sign(n)*(10000-Math.min(Math.abs(n),90)*100);}
  const cp=line.match(/\bscore cp (-?\d+)/);
  return cp?Number(cp[1]):null;
}

function classifyMove(beforeCp:number,afterCp:number):MoveEvaluation{
  const cpLoss=Math.round(beforeCp-afterCp);
  let quality:MoveQuality;
  if(cpLoss<=-120&&beforeCp<500)quality='brilliant';
  else if(cpLoss<=45)quality='good';
  else if(cpLoss<=110)quality='inaccuracy';
  else if(cpLoss<=240)quality='mistake';
  else quality='blunder';
  return{quality,cpLoss,beforeCp:Math.round(beforeCp),afterCp:Math.round(afterCp)};
}

function search(request:Request){
  if(!ready)return;
  const target=request.difficulty??currentDifficulty;
  const config=DIFFICULTY_CONFIG[target];
  if(appliedDifficulty!==target){
    engine.postMessage(`setoption name UCI_Elo value ${config.elo}`);
    appliedDifficulty=target;
  }
  latestScoreCp=null;
  engine.postMessage(`position fen ${request.fen}`);
  engine.postMessage(`go movetime ${config.movetime}`);
}

engine.onmessage=(event:MessageEvent<string>)=>{
  const line=String(event.data).trim();
  if(line==='uciok'){
    engine.postMessage('setoption name UCI_LimitStrength value true');
    engine.postMessage(`setoption name UCI_Elo value ${DIFFICULTY_CONFIG[currentDifficulty].elo}`);
    appliedDifficulty=currentDifficulty;
    engine.postMessage('isready');
  }else if(line==='readyok'){
    ready=true;
    self.postMessage({type:'ready'});
    if(active)search(active);
  }else if(line.startsWith('info ')&&active){
    const score=parseScoreCp(line);
    if(score!==null)latestScoreCp=score;
  }else if(line.startsWith('bestmove ')&&active){
    const request=active;active=null;
    const uci=line.split(/\s+/)[1];
    let evaluation:MoveEvaluation|null=null;
    if(latestScoreCp!==null){
      // Stockfish reports from side-to-move (Black here), so negate for White's perspective.
      const afterWhiteCp=-latestScoreCp;
      evaluation=classifyMove(lastWhiteCp,afterWhiteCp);
      lastWhiteCp=afterWhiteCp;
    }
    self.postMessage({type:'move',id:request.id,move:uci&&uci!=='(none)'?fromUci(uci):null,evaluation});
  }
};

engine.postMessage('uci');
self.onmessage=(event:MessageEvent<Request>)=>{
  const request=event.data;
  if(request.difficulty)currentDifficulty=request.difficulty;
  if(request.resetEval)lastWhiteCp=25;
  const forcedMove=chooseForcedEasterEggMove(request.history);
  if(forcedMove){active=null;self.postMessage({type:'move',id:request.id,move:forcedMove,evaluation:null});return;}
  const bookMove=chooseBookMove(request.fen);
  if(bookMove){active=null;self.postMessage({type:'move',id:request.id,move:bookMove,evaluation:null});return;}
  active=request;
  search(request);
};
