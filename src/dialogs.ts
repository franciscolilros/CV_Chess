import { getLanguage, translate, type Language, type TextKey } from './i18n';

export type DialogueTier='important'|'medium'|'secondary'|'easterEgg';
export type Dialogue={id:string;tier:DialogueTier;en:string;es:string;weight?:number};
export type OpeningDialogue={id:string;en:string;es:string};
export type MessageRef={kind:'ui';key:TextKey}|{kind:'dialogue';id:string};

export const DIALOGUE_TIER_WEIGHTS:Record<DialogueTier,number>={
  important:8,
  medium:4,
  secondary:1,
  easterEgg:.2,
};

export const OPENING_DIALOGUES:OpeningDialogue[]=[
  {id:'intro_degree',en:'Hello, I’m Curro. I study Mathematics and Computer Science as a double degree, and I’m passionate about algorithms.',es:'Buenas, soy Curro. Estudio matemáticas e informática, un doble grado, y soy un apasionado de la algoritmia.'},
  {id:'intro_computers_debate',en:'I’ve devoted my life to computers, but that’s not all I do. I’m also a national debate champion and have competed in mathematics contests.',es:'He dedicado mi vida a los ordenadores, pero no es lo único que hago. También he sido campeón nacional de debate y he participado en concursos de matemáticas.'},
  {id:'intro_sport',en:'Sport is my passion too. I’ve run half-marathons and practised fencing all my life. I’ve even become a Spanish champion.',es:'Y el deporte también es mi pasión. He corrido medias maratones y he hecho esgrima toda mi vida. He llegado a ser campeón de España.'},
  {id:'intro_chess',en:'I’ve been passionate about chess all my life. I currently play at La Casa del Ajedrez club.',es:'Desde toda mi vida me ha apasionado el ajedrez. Ahora mismo estoy en el club La Casa del Ajedrez.'},
];

export const DIALOGUE_POOL:Dialogue[]=[
  {id:'programming',tier:'important',en:'I love programming and take part in competitive programming contests and hackathons.',es:'Me gusta mucho la programación y participo en concursos de programación competitiva y en hackatones.'},
  {id:'selectivity',tier:'important',en:'I scored 13.925 in the university entrance exams, one of the highest scores in my city.',es:'Saqué un 13,925 en Selectividad, una de las notas más altas de mi ciudad.'},
  {id:'debate',tier:'important',en:'I am a national school debate champion, and I still debate at the Dicentis club.',es:'Soy campeón nacional de debate escolar y actualmente sigo debatiendo en el club Dicentis.'},
  {id:'chess',tier:'important',en:'I play club chess and currently have a rating of around 1600 Elo.',es:'Soy jugador de club de ajedrez y actualmente tengo más o menos 1600 de Elo.'},
  {id:'sevilla_betis',tier:'medium',en:'I’m from Seville, and yes, I support Real Betis Balompié.',es:'Soy de Sevilla y sí, soy del Real Betis Balompié.'},
  {id:'feria',tier:'medium',en:'Yes, I enjoy the Feria too.',es:'Sí, me gusta la Feria también.'},
  {id:'semana_santa',tier:'medium',en:'Yes, I enjoy Holy Week too.',es:'Sí, me gusta la Semana Santa también.'},
  {id:'football',tier:'medium',en:'I’m quite into football. Are you too?',es:'Me gusta bastante el fútbol. ¿A ti también?'},
  {id:'running_strava',tier:'medium',en:'I like going for a run. Are you on Strava?',es:'Me gusta salir a correr. ¿Tienes Strava?'},
  {id:'video_games',tier:'medium',en:'I like video games; they’re one of my hobbies.',es:'Me gustan los videojuegos, son uno de mis hobbies.'},
  {id:'work_abroad',tier:'medium',en:'I might like to work abroad someday, but I’m not sure yet. I still have a lot of time to figure it out.',es:'Igual algún día me gustaría trabajar fuera, pero aún no lo sé; me queda mucho.'},
  {id:'data_ai',tier:'important',en:'I really like data analysis and artificial intelligence.',es:'Me gustan mucho el análisis de datos y las inteligencias artificiales.'},
  {id:'physics_math',tier:'important',en:'I also really liked physics and mathematics, but I chose computer science.',es:'También me gustaban mucho la física y las matemáticas, pero me decanté por la informática.'},
  {id:'math_exquisite',tier:'important',en:'Mathematics is exquisite, don’t you think?',es:'Las matemáticas son exquisitas, ¿no crees?'},
  {id:'ai_future',tier:'important',en:'AI is going to change our lives completely. I love living in this era.',es:'La IA va a cambiar nuestra vida por completo. Cómo me gusta esta época.'},
  {id:'jane_street_puzzles',tier:'important',en:'I’m addicted to puzzles, especially Jane Street’s. You should check them out.',es:'Soy un adicto a los puzles, especialmente a los de Jane Street. Deberías echarle un ojo.'},
  {id:'going_out',tier:'important',en:'As much as I enjoy working, I like going out too. I’m human after all, you know?',es:'Por mucho que trabaje, también me gusta salir. Soy una persona al final, ¿sabes?'},
  {id:'two_afternoons',tier:'important',en:'Did you know this project was made in two afternoons?',es:'¿Sabías que este proyecto fue hecho en dos tardes?'},
  {id:'leetcode',tier:'important',en:'You can see all the LeetCode problems I’ve solved on my GitHub profile. There are quite a few, huh?',es:'En mi perfil de GitHub puedes ver todos los problemas de LeetCode que he resuelto. Son bastantes, ¿eh?'},
  {id:'competitive_programming_github',tier:'important',en:'You can find all the competitive programming I’ve done on my GitHub. I keep it all there.',es:'Puedes encontrar en mi GitHub toda la programación competitiva que he hecho. La guardo toda ahí.'},
  {id:'caos',tier:'important',en:'I’m a member of CAOS, the University of Seville’s algorithms club.',es:'Soy miembro del club de algoritmia de la Universidad de Sevilla, el CAOS.'},
  {id:'algebraic_structures',tier:'important',en:'Abstract algebra is my nightmare and my passion. Every mathematician has to suffer through it.',es:'Estructura algebraica es mi pesadilla y mi pasión. Todo matemático debe sufrirla.'},
  {id:'hint_d4_e4',tier:'secondary',en:'Try d4 e4 and see what happens.',es:'Prueba con d4 e4 a ver qué pasa.'},
  {id:'hint_nf3_bg5',tier:'secondary',en:'What if you play Nf3 Bg5 after that?',es:'¿Y si después juegas Cf3 Ag5?'},
  {id:'hint_bxf6',tier:'secondary',en:'And what if you finish with bishop takes f6?',es:'¿Y si acabas con alfil por f6?'},
  {id:'music_ten_minutes',tier:'medium',en:'Did you know I made this music in under 10 minutes? Do you like it?',es:'¿Sabéis que esta música la diseñé en menos de 10 minutos? ¿Te gusta?'},
  {id:'vibe_coding_future',tier:'medium',en:'Vibe coding isn’t a problem, it’s the future.',es:'Vibecodear no es un problema, es el futuro.'},
  {id:'miss_renato',tier:'secondary',en:'Renato, I miss you.',es:'Renato, te echo de menos.'},
  {id:'love_topology',tier:'secondary',en:'I love topology, I’ll never forget it.',es:'Me encanta la topología, nunca la olvidaré.'},
  {id:'jane_street_first',tier:'secondary',en:'I’ve already solved my first Jane Street puzzle—check my GitHub to see how many more I’ve done.',es:'Ya he resuelto mi primer puzzle de Jane Street, puedes ver en mi GitHub cuántos más llevo.'},
  {id:'python_cpp',tier:'secondary',en:'I love Python, but the world forces me to learn C++.',es:'Me encanta Python, pero el mundo me fuerza a aprender C++.'},
  {id:'goal_quant',tier:'secondary',en:'My current goal is to become a Quant. Are you into probability too?',es:'Actualmente tengo como objetivo ser Quant. ¿A ti también te interesa la probabilidad?'},
  {id:'easter_egg_mate',tier:'easterEgg',en:'How embarrassing... Congrats, kid.',es:'Que vergüenza... Enhorabuena chaval.'},
];

export function localizeMessage(message:MessageRef,language:Language=getLanguage()):string{
  if(message.kind==='ui')return translate(language,message.key);
  const dialogue=OPENING_DIALOGUES.find(item=>item.id===message.id)??DIALOGUE_POOL.find(item=>item.id===message.id);
  return dialogue?language==='es'?dialogue.es:dialogue.en:message.id;
}

export class DialoguePool {
  private openingIndex=0;
  private lastId='';

  reset(){this.openingIndex=0;this.lastId='';}

  next():MessageRef{
    if(this.openingIndex<OPENING_DIALOGUES.length){const dialogue=OPENING_DIALOGUES[this.openingIndex++];return{kind:'dialogue',id:dialogue.id};}
    const pool=DIALOGUE_POOL.filter(item=>item.tier!=='easterEgg');
    const candidates=pool.filter(item=>item.id!==this.lastId),dialogue=this.weighted(candidates.length?candidates:pool);
    this.lastId=dialogue.id;
    return{kind:'dialogue',id:dialogue.id};
  }

  private weighted(candidates:Dialogue[]):Dialogue{
    const total=candidates.reduce((sum,item)=>sum+(item.weight??DIALOGUE_TIER_WEIGHTS[item.tier]),0);
    let choice=Math.random()*total;
    for(const item of candidates){choice-=item.weight??DIALOGUE_TIER_WEIGHTS[item.tier];if(choice<0)return item;}
    return candidates[candidates.length-1];
  }
}

export class Dialogs {
  private readonly element = document.getElementById('globo') as HTMLDivElement;
  private readonly history:MessageRef[]=[];
  private currentMessage:MessageRef|null=null;
  private timer = 0;
  private frame = 0;
  private quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private typing = false;
  private blinkTimer = 0;
  private blinkEndTimer = 0;
  onHistoryChange:(messages:readonly MessageRef[])=>void=()=>{};

  constructor(private readonly onTextBeat:()=>void = () => {}) {}

  say(message:MessageRef, remember=true) {
    this.currentMessage=message;
    if(remember){this.history.push(message);this.onHistoryChange(this.history);}
    this.present(localizeMessage(message));
  }

  refreshLanguage(){
    this.onHistoryChange(this.history);
    if(this.currentMessage)this.present(localizeMessage(this.currentMessage));
  }

  private present(text:string){
    clearInterval(this.timer);
    this.typing = false;
    this.frame = 0;
    let i = 0;
    if (this.quiet) { this.element.textContent = text; return; }
    this.element.classList.remove('bubble-pop');
    void this.element.offsetWidth;
    this.element.classList.add('bubble-pop');
    window.setTimeout(() => this.element.classList.remove('bubble-pop'), 280);
    this.typing = true;
    this.timer = window.setInterval(() => {
      this.element.textContent = text.slice(0, ++i);
      if(i%4===1)this.onTextBeat();
      this.frame = (i % 4 < 2 && i < text.length) ? 1 : 0;
      if (i >= text.length) { clearInterval(this.timer); this.timer = 0; this.typing = false; this.frame = 0; }
    }, 45);
  }

  get messages():readonly MessageRef[]{return this.history;}
  get sprite() { return this.frame; }
  startBlink() {
    if(this.quiet)return;
    const schedule = () => {
      this.blinkTimer = window.setTimeout(() => {
        if (!this.typing && !this.quiet) {
          this.frame = 2;
          clearTimeout(this.blinkEndTimer);
          this.blinkEndTimer = window.setTimeout(() => { if (this.frame === 2) this.frame = 0; }, 130);
        }
        schedule();
      }, 2200 + Math.random() * 4000);
    };
    clearTimeout(this.blinkTimer);
    schedule();
  }
}
