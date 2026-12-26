import { DIALOGUE_POOL, OPENING_DIALOGUES, type MessageRef } from './dialogs';

const STORAGE_KEY='portfolio-message-book-v1';
export const MESSAGE_GROUPS={
  essentials:OPENING_DIALOGUES.map(item=>item.id),
  important:DIALOGUE_POOL.filter(item=>item.tier==='important').map(item=>item.id),
  medium:DIALOGUE_POOL.filter(item=>item.tier==='medium').map(item=>item.id),
  secondary:DIALOGUE_POOL.filter(item=>item.tier==='secondary').map(item=>item.id),
  easterEgg:DIALOGUE_POOL.filter(item=>item.tier==='easterEgg').map(item=>item.id),
} as const;
export type MessageGroup=keyof typeof MESSAGE_GROUPS;
const ALL_IDS=Object.values(MESSAGE_GROUPS).flat();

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
  get count(){return this.discovered.size;}
  groupComplete(group:MessageGroup){const ids=MESSAGE_GROUPS[group];return ids.length>0&&ids.every(id=>this.discovered.has(id));}

  private read(){
    try{
      const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)??'[]');
      return new Set<string>(Array.isArray(saved)?saved.filter((id):id is string=>typeof id==='string'&&ALL_IDS.includes(id)):[]);
    }catch{return new Set<string>();}
  }

  private save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify([...this.discovered]));}catch{}}
}
