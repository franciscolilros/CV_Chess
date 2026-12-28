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
  {id:'intro_degree',en:'Hello, I’m Francisco. I study Mathematics and Computer Science as a double degree, and I’m passionate about algorithms.',es:'Buenas, soy Francisco. Estudio matemáticas e informática, un doble grado, y soy un apasionado de la algoritmia.'},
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
  {id:'hint_nf3_bg5',tier:'secondary',en:'What if you play Nc3 Bg5 after that?',es:'¿Y si después juegas Cc3 Ag5?'},
  {id:'hint_bxf6',tier:'secondary',en:'And what if you finish with bishop takes f6?',es:'¿Y si acabas con alfil por f6?'},
  {id:'music_ten_minutes',tier:'medium',en:'Did you know I made this music in under 10 minutes? Do you like it?',es:'¿Sabéis que esta música la diseñé en menos de 10 minutos? ¿Te gusta?'},
  {id:'vibe_coding_future',tier:'medium',en:'Vibe coding isn’t a problem, it’s the future.',es:'Vibecodear no es un problema, es el futuro.'},
  {id:'miss_renato',tier:'secondary',en:'Renato, I miss you.',es:'Renato, te echo de menos.'},
  {id:'love_topology',tier:'secondary',en:'I love topology, I’ll never forget it.',es:'Me encanta la topología, nunca la olvidaré.'},
  {id:'jane_street_first',tier:'secondary',en:'I’ve already solved my first Jane Street puzzle—check my GitHub to see how many more I’ve done.',es:'Ya he resuelto mi primer puzzle de Jane Street, puedes ver en mi GitHub cuántos más llevo.'},
  {id:'python_cpp',tier:'secondary',en:'I love Python, but the world forces me to learn C++.',es:'Me encanta Python, pero el mundo me fuerza a aprender C++.'},
  {id:'goal_quant',tier:'secondary',en:'My current goal is to become a Quant. Are you into probability too?',es:'Actualmente tengo como objetivo ser Quant. ¿A ti también te interesa la probabilidad?'},
  {id:'chess_complexity',tier:'medium',en:'Every move changes the whole tree. That’s why chess and algorithms click so well together.',es:'Cada jugada cambia todo el árbol. Por eso el ajedrez y la algoritmia encajan tan bien.'},
  {id:'fencing_chess',tier:'medium',en:'Fencing is basically fast chess with a sword: tempo, distance, and anticipation.',es:'La esgrima es básicamente ajedrez rápido con espada: tempo, distancia y anticipación.'},
  {id:'debate_logic',tier:'medium',en:'Debate taught me that a clean argument beats a loud one every single time.',es:'El debate me enseñó que un argumento limpio gana siempre a uno ruidoso.'},
  {id:'pixel_art_crt',tier:'medium',en:'If you’re wondering, the scanlines and pixel art are pure CSS and Canvas. No heavy frameworks.',es:'Por si te lo preguntas, las líneas CRT y el pixel art son CSS y Canvas puros. Sin librerías pesadas.'},
  {id:'stockfish_worker',tier:'medium',en:'The engine runs right inside your browser using a Web Worker. Your CPU does the thinking.',es:'El motor corre directamente en tu navegador con un Web Worker. Piensa tu propia CPU.'},
  {id:'check_projects',tier:'medium',en:'If you’re short on time, open the top-right menu for my Projects and CV.',es:'Si vas con prisa, abre el menú de arriba a la derecha para ver mis Proyectos y el CV.'},
  {id:'coffee_or_endgame',tier:'secondary',en:'Nothing hits harder than solving a hard proof right before midnight.',es:'Nada sienta mejor que sacar una demostración difícil justo antes de medianoche.'},
  {id:'clean_code',tier:'secondary',en:'Simple code that works beats clever code nobody can read.',es:'El código simple que funciona gana al código ingenioso que nadie entiende.'},
  {id:'prob_paradox',tier:'secondary',en:'Still not over how counterintuitive the Monty Hall problem feels the first time.',es:'Todavía me flipa lo poco intuitivo que resulta el problema de Monty Hall la primera vez.'},
  {id:'opening_trap',tier:'secondary',en:'Careful with the center—if you get greedy in the opening, I notice.',es:'Cuidado con el centro: si te pasas de ambicioso en la apertura, lo noto.'},
  {id:'endgame_truth',tier:'secondary',en:'Amateurs love tactics; endgames are where truth actually lives.',es:'A todos nos gustan las tácticas, pero en los finales es donde vive la verdad.'},
  {id:'half_marathon_mind',tier:'secondary',en:'A half-marathon and a long classical game ask for the same thing: patience.',es:'Una media maratón y una partida larga piden lo mismo: paciencia.'},
  {id:'no_draw_boring',tier:'secondary',en:'I’d rather lose an interesting game than draw a completely dead one.',es:'Prefiero perder una partida interesante que hacer tablas en una totalmente muerta.'},
  {id:'konami_hint',tier:'secondary',en:'Old-school gamers always try up, up, down, down... just saying.',es:'Los jugadores clásicos siempre prueban arriba, arriba, abajo, abajo... yo solo lo digo.'},
  {id:'poke_hint',tier:'secondary',en:'If you poke me on the title screen enough times, I might actually react.',es:'Si me tocas suficientes veces en la portada, igual hasta reacciono.'},
  {id:'big_o',tier:'secondary',en:'If your move takes O(n!) to calculate, maybe play something simpler.',es:'Si tu jugada tarda O(n!) en calcularse, quizá mejor jugar algo más simple.'},
  {id:'git_commit',tier:'secondary',en:'Remember to commit often. Unlike in chess, you can roll back a bad move in Git.',es:'Acuérdate de hacer commit a menudo. A diferencia del ajedrez, en Git sí puedes deshacer.'},
  {id:'easter_egg_mate',tier:'easterEgg',en:'How embarrassing... Congrats, kid.',es:'Que vergüenza... Enhorabuena chaval.'},
  {id:'easter_egg_konami',tier:'easterEgg',en:'↑↑↓↓←→←→BA! Respect. A true classic gamer.',es:'¡↑↑↓↓←→←→BA! Mis respetos. Un verdadero clásico.'},
  {id:'easter_egg_poke',tier:'easterEgg',en:'Hey! Stop poking me and just sit down and play!',es:'¡Oye! Deja de pincharme y siéntate a jugar.'},
  {id:'project_accessibility',tier:'important',en:'Keyboard controls and reduced-motion support matter, even in a tiny portfolio game.',es:'Los controles de teclado y respetar el movimiento reducido también importan en un juego pequeño de portfolio.'},
  {id:'project_local_first',tier:'important',en:'Your games and discoveries stay in this browser. There’s no account to create.',es:'Tus partidas y descubrimientos se quedan en este navegador. No hace falta crear una cuenta.'},
  {id:'project_i18n',tier:'medium',en:'The interface and message history can switch between English and Spanish.',es:'La interfaz y el historial de mensajes se pueden cambiar entre inglés y español.'},
  {id:'project_engine',tier:'medium',en:'Stockfish runs in a worker, keeping engine calculations away from the interface thread.',es:'Stockfish corre en un worker y mantiene sus cálculos fuera del hilo de la interfaz.'},
  {id:'project_stats',tier:'medium',en:'Achievements and game records persist locally between visits.',es:'Los logros y el historial de partidas se guardan localmente entre visitas.'},
  {id:'learning_iterations',tier:'secondary',en:'Small iterations make it easier to keep a playful project coherent as it grows.',es:'Las iteraciones pequeñas ayudan a que un proyecto lúdico mantenga coherencia al crecer.'},
  {id:'learning_edge_cases',tier:'secondary',en:'Chess is full of edge cases: promotion, en passant, draws, and checkmate all need care.',es:'El ajedrez está lleno de casos límite: promoción, al paso, tablas y jaque mate requieren cuidado.'},
  {id:'math_probability',tier:'secondary',en:'Probability is fun because intuition can be confidently wrong.',es:'La probabilidad es divertida porque la intuición puede equivocarse con mucha seguridad.'},
  {id:'math_algorithms',tier:'secondary',en:'I enjoy problems where a mathematical idea turns into a practical algorithm.',es:'Me gustan los problemas donde una idea matemática se convierte en un algoritmo práctico.'},
  {id:'role_interests',tier:'important',en:'I’m especially interested in quantitative work, algorithms, and data-heavy problems.',es:'Me interesan especialmente el trabajo cuantitativo, los algoritmos y los problemas con muchos datos.'},
  {id:'role_learning',tier:'secondary',en:'I’m looking for a team where I can learn fast and take on meaningful technical problems.',es:'Busco un equipo donde aprender rápido y enfrentarme a problemas técnicos con sentido.'},
  {id:'role_math_cs',tier:'medium',en:'The mix of mathematics and computer science is what keeps me curious about new challenges.',es:'La mezcla de matemáticas e informática es lo que mantiene mi curiosidad por nuevos retos.'},
  {id:'role_collaboration',tier:'secondary',en:'Debate and team activities taught me to explain an idea clearly and listen to other views.',es:'El debate y las actividades en equipo me enseñaron a explicar ideas con claridad y escuchar otros puntos de vista.'},
  {id:'konami_who',tier:'secondary',en:'Konami, who are they? Honestly, I love their games.',es:'Konami, ¿quiénes son esos? La verdad que sus juegos me encantan.'},
  {id:'stop_poking',tier:'secondary',en:'Better play and stop bothering me so much; I’m not giving you anything.',es:'Mejor juega y no me molestes tanto que no te voy a dar nada.'},
  {id:'quant_probability',tier:'important',en:'Quantitative work appeals to me because it puts probability, code, and careful decisions together.',es:'El trabajo cuantitativo me atrae porque junta probabilidad, código y decisiones cuidadosas.'},
  {id:'problem_decomposition',tier:'secondary',en:'When a problem feels too large, I like breaking it into smaller questions I can answer.',es:'Cuando un problema parece enorme, me gusta dividirlo en preguntas más pequeñas que pueda resolver.'},
  {id:'chess_candidates',tier:'secondary',en:'Before choosing a chess move, I try to compare a few candidate moves and their consequences.',es:'Antes de elegir una jugada, intento comparar varias candidatas y sus consecuencias.'},
  {id:'math_computing_bridge',tier:'medium',en:'Mathematics helps me ask precise questions; computing lets me test ideas at scale.',es:'Las matemáticas ayudan a plantear preguntas precisas; la informática permite probar ideas a escala.'},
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
