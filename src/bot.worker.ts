import openingBook from './opening-book.json';

type Request={id:number;fen:string};
type BookChoice={uci:string;count:number};
type Book=Record<string,BookChoice[]>;

const book=openingBook as Book;
const engine=new Worker('/engine/stockfish-19-lite-single.js');
let ready=false;
let active:Request|null=null;

function fromUci(uci:string){
  return{from:uci.slice(0,2),to:uci.slice(2,4),...(uci.length>4?{promotion:uci[4]}:{})};
}

function chooseBookMove(fen:string){
  const key=fen.split(' ').slice(0,4).join(' '),choices=book[key];
  if(!choices?.length)return null;
  const total=choices.reduce((sum,choice)=>sum+choice.count,0);
  let roll=Math.random()*total;
  for(const choice of choices){roll-=choice.count;if(roll<0)return fromUci(choice.uci);}
  return fromUci(choices[choices.length-1].uci);
}

function search(request:Request){
  if(!ready)return;
  engine.postMessage(`position fen ${request.fen}`);
  engine.postMessage('go movetime 900');
}

engine.onmessage=(event:MessageEvent<string>)=>{
  const line=String(event.data).trim();
  if(line==='uciok'){
    engine.postMessage('setoption name UCI_LimitStrength value true');
    engine.postMessage('setoption name UCI_Elo value 1700');
    engine.postMessage('isready');
  }else if(line==='readyok'){
    ready=true;
    if(active)search(active);
  }else if(line.startsWith('bestmove ')&&active){
    const request=active;active=null;
    const uci=line.split(/\s+/)[1];
    self.postMessage({id:request.id,move:uci&&uci!=='(none)'?fromUci(uci):null});
  }
};

engine.postMessage('uci');
self.onmessage=(event:MessageEvent<Request>)=>{
  const request=event.data,bookMove=chooseBookMove(request.fen);
  if(bookMove){active=null;self.postMessage({id:request.id,move:bookMove});return;}
  active=request;
  search(request);
};
