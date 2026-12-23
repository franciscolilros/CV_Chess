import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chess.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const gamesDir=path.join(root,'games');
const output=path.join(root,'src','opening-book.json');
const player='franciscolilros';
const maxBlackMoves=4;
const minimumPositionCount=2;
const book=new Map();
let blackGames=0;

function parseHeaders(block){
  const headers={};
  for(const line of block.split(/\r?\n/)){
    if(!line.startsWith('['))break;
    const match=line.match(/^\[(\w+) "(.*)"\]$/);
    if(match)headers[match[1]]=match[2];
  }
  return headers;
}

for(const name of fs.readdirSync(gamesDir).filter(file=>file.toLowerCase().endsWith('.pgn')).sort()){
  const text=fs.readFileSync(path.join(gamesDir,name),'utf8');
  const blocks=text.split('[Event ').slice(1).map(block=>'[Event '+block);
  for(const block of blocks){
    if(parseHeaders(block).Black!==player)continue;
    blackGames++;
    const parsed=new Chess();
    try{parsed.load_pgn(block);}catch{continue;}
    const position=new Chess();
    let blackMoves=0;
    for(const san of parsed.history()){
      if(position.turn()==='b'){
        if(blackMoves>=maxBlackMoves)break;
        const key=position.fen().split(' ').slice(0,4).join(' ');
        const move=position.move(san);
        if(!move)break;
        const uci=move.from+move.to+(move.promotion??'');
        let choices=book.get(key);
        if(!choices)book.set(key,choices=new Map());
        choices.set(uci,(choices.get(uci)||0)+1);
        blackMoves++;
      }else if(!position.move(san))break;
    }
  }
}

const result={};
for(const [key,choices] of book){
  const total=[...choices.values()].reduce((sum,count)=>sum+count,0);
  if(total>=minimumPositionCount)result[key]=[...choices].map(([uci,count])=>({uci,count}));
}
fs.writeFileSync(output,JSON.stringify(result));
console.log(`Built ${Object.keys(result).length} repeated opening positions from ${blackGames} games with ${player} playing Black.`);
