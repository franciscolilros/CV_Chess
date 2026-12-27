export const colors = {
  background: '#0a0e1a',
  cloud: '#172544',
  cream: '#f8ecc4',
  creamLight: '#fff4d0',
  creamSquare: '#f0dfae',
  creamMove: '#d8c998',
  burgundy: '#9c5257',
  burgundyDark: '#6d343f',
  burgundyDeep: '#5e2a3c',
  burgundyMove: '#b66b78',
  shadow: '#120a12',
  text: '#2a1520',
  yellow: '#ffd24a',
  spriteGreen: '#43a777',
  spriteBlue: '#4d87c8',
  spriteTeal: '#4ba9a4',
  spriteViolet: '#a46ab8',
  spriteRed: '#d66060',
  spriteGold: '#e8b94f',
  crtClear: 'rgba(0,0,0,0)',
  crtLine: 'rgba(0,0,0,0.27)',
  vignette: 'rgba(0,0,0,0.73)',
  transitionBlack: '#000000',
  spriteShadow: 'rgba(0,0,0,0.35)',
  shadowLine: 'rgba(0,0,0,0.25)',
} as const;

export function applyColors() {
  const root = document.documentElement;
  for (const [name, value] of Object.entries(colors)) {
    root.style.setProperty(`--${name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`, value);
  }
}
