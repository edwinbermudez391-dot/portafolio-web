# Portafolio Dev · 3D Immersive

Sitio portafolio profesional con fondo 3D interactivo (Three.js), glassmorphism y acentos neón.

## Stack
- HTML5 + Tailwind CSS (CDN)
- Three.js vía importmap (ES Modules, sin bundler)
- JavaScript vanilla (ES2022+)

## Estructura
```
portafo/
├── index.html      # Estructura + secciones
├── styles.css      # Glass, neon, animaciones
└── main.js         # Escena Three.js + lifecycle
```

## Ejecutar
No requiere build. Servir con cualquier servidor estático:

```bash
# Opción 1: Python
python -m http.server 8080

# Opción 2: PHP (XAMPP ya está corriendo)
# Abrir http://localhost/portafo/

# Opción 3: Node
npx serve .
```

## Características
- **Hero 3D**: 1200 partículas distribuidas en esfera + icosaedro central flotante. Reaccionan al mouse.
- **Glassmorphism**: backdrop-filter en nav, cards, formulario.
- **Responsive**: Mobile-first, grid adaptable.
- **Performance**: `pixelRatio` capado a 2, pausa con `visibilitychange`, low-power preference.
- **Cleanup**: `resize`, `requestAnimationFrame`, geometrías y materiales disposed en `beforeunload` y al fallar init.

## Personalizar
- Colores neón: variables CSS en `styles.css` (`--neon-cyan`, `--neon-violet`, `--neon-pink`).
- Cantidad de partículas: constante `PARTICLE_COUNT` en `main.js`.
- Textos: directamente en `index.html`.
