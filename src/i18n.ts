export type Language='en'|'es';

const text={
  en:{
    sit:'Sit down and play',
    wantToPlay:'Wanna play?',
    checkmate:'Checkmate. Good game!',
    draw:'It’s a draw. Good game!',
    playerWon:'You got me! Well played.',
    menuOpen:'Open menu',
    menuClose:'Close menu',
    muteAudio:'Mute music and sounds',
    enableAudio:'Enable music and sounds',
    contact:'Contact me',
    hire:'Hire me',
    github:'GitHub',
    language:'es',
    switchLanguage:'Switch to Spanish',
    languageChanged:'Language changed.',
    mainMenu:'Main menu',
    endMenu:'End of game options',
    anotherGame:'Another game',
    contactEnd:'Contact me',
    openHistory:'Open message history',
    historyTitle:'Message history',
    achievements:'Achievements',
    messageBook:'Message book',
    close:'Close',
    canvas:'A pixel art character floating in a void above a folded chessboard',
  },
  es:{
    sit:'Sentarse a jugar',
    wantToPlay:'¿Jugamos?',
    checkmate:'Jaque mate. ¡Buena partida!',
    draw:'Tablas. ¡Buena partida!',
    playerWon:'¡Me has ganado! Bien jugado.',
    menuOpen:'Abrir menú',
    menuClose:'Cerrar menú',
    muteAudio:'Silenciar música y sonidos',
    enableAudio:'Activar música y sonidos',
    contact:'Contáctame',
    hire:'Contrátame',
    github:'GitHub',
    language:'gb',
    switchLanguage:'Cambiar a inglés',
    languageChanged:'Idioma cambiado.',
    mainMenu:'Menú principal',
    endMenu:'Opciones al terminar la partida',
    anotherGame:'Otra partida',
    contactEnd:'Escríbeme',
    openHistory:'Abrir historial de mensajes',
    historyTitle:'Historial de mensajes',
    achievements:'Logros',
    messageBook:'Libro de mensajes',
    close:'Cerrar',
    canvas:'Personaje en pixel art flotando ante un tablero de ajedrez plegado',
  },
} as const;

export type TextKey=keyof typeof text.en;
let language:Language='en';
export const translate=(locale:Language,key:TextKey)=>text[locale][key] as string;
export const t=(key:TextKey)=>translate(language,key);
export const getLanguage=()=>language;
export function toggleLanguage(){language=language==='en'?'es':'en';document.documentElement.lang=language;return language;}
