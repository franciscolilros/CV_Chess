export type Language='en'|'es';

const text={
  en:{
    sit:'Sit down and play',
    wantToPlay:'Want to play? Tap the board.',
    gameStart:'You are White. I’ll tell you something with every move.',
    data1:'I’m studying for two degrees.',
    data2:'I’m part of ARUS.',
    data3:'I enjoy competitive programming, especially Python.',
    data4:'I’m around 1700 in chess.',
    data5:'I’m building this site myself, with help from AI.',
    checkmate:'Checkmate. Good game!',
    draw:'It’s a draw. Good game!',
    playerWon:'You got me! Well played.',
    progress:(count:number)=>`${count} of 5 discoveries`,
    menuOpen:'Open menu',
    menuClose:'Close menu',
    muteAudio:'Mute music and sounds',
    enableAudio:'Enable music and sounds',
    contact:'Contact me',
    hire:'Hire me',
    github:'GitHub',
    language:'Español',
    switchLanguage:'Switch to Spanish',
    languageChanged:'Language changed.',
    mainMenu:'Main menu',
    endMenu:'End of game options',
    anotherGame:'Another game',
    contactEnd:'Contact me',
    canvas:'A pixel art character floating in a void above a folded chessboard',
  },
  es:{
    sit:'Sentarse a jugar',
    wantToPlay:'¿Echamos una? Pulsa el tablero.',
    gameStart:'Tú llevas blancas. Cada jugada, te cuento algo.',
    data1:'Estudio un doble grado.',
    data2:'Estoy en ARUS.',
    data3:'Me va la programación competitiva, sobre todo con Python.',
    data4:'En ajedrez ando por los 1700.',
    data5:'Esta web la estoy montando yo, con ayuda de IA.',
    checkmate:'Jaque mate. ¡Buena partida!',
    draw:'Tablas. ¡Buena partida!',
    playerWon:'¡Me has ganado! Bien jugado.',
    progress:(count:number)=>`${count} de 5 datos descubiertos`,
    menuOpen:'Abrir menú',
    menuClose:'Cerrar menú',
    muteAudio:'Silenciar música y sonidos',
    enableAudio:'Activar música y sonidos',
    contact:'Contáctame',
    hire:'Contrátame',
    github:'GitHub',
    language:'English',
    switchLanguage:'Cambiar a inglés',
    languageChanged:'Idioma cambiado.',
    mainMenu:'Menú principal',
    endMenu:'Opciones al terminar la partida',
    anotherGame:'Otra partida',
    contactEnd:'Escríbeme',
    canvas:'Personaje en pixel art flotando ante un tablero de ajedrez plegado',
  },
} as const;

export type TextKey=Exclude<keyof typeof text.en,'progress'>;
let language:Language='en';
export const t=(key:TextKey)=>text[language][key] as string;
export const progressLabel=(count:number)=>text[language].progress(count);
export const getLanguage=()=>language;
export function toggleLanguage(){language=language==='en'?'es':'en';document.documentElement.lang=language;return language;}
