# Resumen de continuidad

Portfolio interactivo en Vite + TypeScript + canvas, con ajedrez pixel art. Usa `chess.js` y Stockfish; conserva el estilo actual (vacío oscuro, CRT suave, píxeles nítidos). No añadir librerías de animación ni sonido adicional. Preferencia del usuario: cambios acotados, revisar visualmente, compilar y, cuando confirme que le gustan, hacer commit.

## Estructura y funcionalidades

- `src/scene.ts`: render del fondo, personaje, portada, tablero y animaciones.
- `src/chess.ts`, `src/dialogs.ts`, `src/main.ts`: ajedrez, diálogos e interacción.
- `src/colors.ts`: paleta central.
- Sprites PNG en `public/sprites`; la mesa de portada selecciona una de `mesa_1.png` a `mesa_5.png` al cargar y evita repetir la última con `localStorage`.
- Audio de música y efectos Web Audio, con control agrupado en el menú superior. La web está en inglés por defecto y tiene traducción al español con banderas gráficas.
- `tareas.md` lleva pendientes de pulir la transición y calibrar el nivel del bot; no afirmar 1700 Elo sin medirlo.

## Preferencias de diseño

- Mantener pixel art minimalista flotando en vacío, fondo discreto, colores actuales, canvas sin suavizado y movimiento reducido con `prefers-reduced-motion`.
- No tocar personaje, mesa, bocadillo, menú o vista de juego cuando la petición se limite a uno de ellos.
- La portada tiene una mesa pequeña y el usuario prefiere que no domine la pantalla.

## Estado reciente

- Último commit: `56a7ded Fix intro table and game entrance`.
- Cambios actuales sin commit en `src/scene.ts`: zoom de entrada sin vibración, transición a negro antes de cambiar a la partida, tablero de partida con posición vertical fija y mesa de portada fija durante la caminata.
- Incidencia que se está resolviendo: el personaje se encogía al iniciar la caminata por una escala de 72 % que luego subía. Se quitó esa escala: ahora conserva su tamaño original mientras el zoom de cámara da el acercamiento.
- Última compilación antes de este ajuste: `npm run build` correcta. Volver a compilar tras el ajuste actual.
- Elementos ajenos a estos cambios que estaban sin seguimiento: `games/`, `referencia/` y `public/sprites/vista_previa_mesas.png`. No modificar `referencia/`.

## Próximos pasos

1. Ejecutar `npm run build` y, si es posible, comprobar visualmente que el personaje ya no se encoge al pulsar la mesa.
2. Dejar que el usuario revise la animación; solo hacer commit cuando indique que le gusta.
3. Seguir con las tareas que confirme el usuario; la calibración real del bot sigue pendiente.
