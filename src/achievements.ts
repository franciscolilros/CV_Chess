export type AchievementId='win'|'loss'|'draw'|'messages'|'messages20'|'messages40'|'groupEssentials'|'groupImportant'|'groupMedium'|'groupSecondary'|'groupEasterEgg'|'easterEggKidMate'|'easterEggQuickMate'|'easterEggKonami'|'easterEggPoke';
const ACHIEVEMENT_IDS:AchievementId[]=['win','loss','draw','messages','messages20','messages40','groupEssentials','groupImportant','groupMedium','groupSecondary','groupEasterEgg','easterEggKidMate','easterEggQuickMate','easterEggKonami','easterEggPoke'];

const STORAGE_KEY='portfolio-achievements-v1';

export class Achievements {
  private unlockedIds:Set<AchievementId>;

  constructor(){this.unlockedIds=this.read();}

  has(id:AchievementId){return this.unlockedIds.has(id);}
  get count(){return this.unlockedIds.size;}
  get total(){return ACHIEVEMENT_IDS.length;}

  unlock(id:AchievementId){
    if(this.unlockedIds.has(id))return false;
    this.unlockedIds.add(id);
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify([...this.unlockedIds]));}catch{}
    return true;
  }

  private read(){
    try{
      const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)??'[]');
      return new Set<AchievementId>(Array.isArray(saved)?saved.filter((id):id is AchievementId=>ACHIEVEMENT_IDS.includes(id)):[]);
    }catch{return new Set<AchievementId>();}
  }
}
