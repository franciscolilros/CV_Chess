import { DIALOGUE_POOL, OPENING_DIALOGUES, type MessageRef } from './dialogs';

const STORAGE_KEY='portfolio-message-book-v1';
const ALL_IDS=[...OPENING_DIALOGUES.map(item=>item.id),...DIALOGUE_POOL.map(item=>item.id)];

export class MessageBook {
  private discovered:Set<string>;

  constructor(){this.discovered=this.read();}

  record(messages:readonly MessageRef[]){
    let changed=false;
    for(const message of messages){
      if(message.kind==='dialogue'&&ALL_IDS.includes(message.id)&&!this.discovered.has(message.id)){
        this.discovered.add(message.id);changed=true;
      }
    }
    if(changed)this.save();
    return changed;
  }

  has(id:string){return this.discovered.has(id);}
  get complete(){return ALL_IDS.every(id=>this.discovered.has(id));}

  private read(){
    try{
      const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)??'[]');
      return new Set<string>(Array.isArray(saved)?saved.filter((id):id is string=>typeof id==='string'&&ALL_IDS.includes(id)):[]);
    }catch{return new Set<string>();}
  }

  private save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify([...this.discovered]));}catch{}}
}
