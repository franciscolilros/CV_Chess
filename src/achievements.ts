export type AchievementId='win'|'loss'|'draw'|'messages';

const STORAGE_KEY='portfolio-achievements-v1';

export class Achievements {
  private unlockedIds:Set<AchievementId>;

  constructor(){this.unlockedIds=this.read();}

  has(id:AchievementId){return this.unlockedIds.has(id);}

  unlock(id:AchievementId){
    if(this.unlockedIds.has(id))return false;
    this.unlockedIds.add(id);
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify([...this.unlockedIds]));}catch{}
    return true;
  }

  private read(){
    try{
      const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)??'[]');
      return new Set<AchievementId>(Array.isArray(saved)?saved.filter((id):id is AchievementId=>id==='win'||id==='loss'||id==='draw'||id==='messages'):[]);
    }catch{return new Set<AchievementId>();}
  }
}
