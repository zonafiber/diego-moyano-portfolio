# Diego Moyano — Portfolio

Portfolio de una sola página con estética negra y fuego naranja: diseño gráfico y redes de fibra óptica (ZonaFiber).

## Secciones
1. **Inicio**: foto con anillo de fuego, brasas animadas y contadores.
2. **Sobre mí**: portada tipo póster de película; el botón "Ver más" abre una intro con herramientas volando en 3D.
3. **Mi galería en llamas**: carrusel 3D arrastrable y filas infinitas.
4. **Proyectos**: carrusel que cambia de color, deslizable con el dedo.
5. **Servicios**: interfaz tipo plataforma de streaming; cada servicio abre su portada y galería.
6. **Contacto**.

## Cómo verlo en tu compu
Es HTML, CSS y JavaScript sin compilación. Desde esta carpeta:

```bash
npx http-server . -p 5173 -c-1
```

y abre http://localhost:5173

## Archivos
- `index.html`: estructura y textos.
- `styles.css`: estilos (paleta en `:root`: `--bg #080605`, `--accent #ff4a12`, `--accent-2 #ff9a3c`).
- `main.js`: animaciones (GSAP + ScrollTrigger + Lenis desde CDN). Los proyectos están en `SPOT_SLIDES` y los servicios en `SERVICES`.
- `assets/`: imágenes. `foto.webp` es la foto del inicio. Faltan `sobre-mi.jpg` (retrato horizontal) e `intro.png` (foto PNG sin fondo para la intro).

## Pendiente
- Email real en Contacto.
- Links de Instagram y Facebook.
- Trabajos reales en la galería, proyectos y servicios.
