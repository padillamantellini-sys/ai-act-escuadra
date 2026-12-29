# AI Act: Escuadra

Juego web personal para estudiar el Reglamento (UE) 2024/1689 (AI Act). Uso privado de estudio.
**No es asesoramiento jurídico.** Las preguntas son material de repaso y pueden contener errores; el estado normativo
(p. ej. Omnibus digital de IA) debe contrastarse con EUR-Lex/BOE/AESIA. Marcar dudas como `[VERIFICAR]`.

## Estructura
- `src/` — `template.html`, `style.css`, `estudio.js` (menú, repaso espaciado, simulacro, expedientes), `motor.js` (combate y sonido), `dibujo.js` (gráficos).
- `data/` — preguntas y fichas por capas. **Las preguntas solo se AÑADEN al final**: el progreso guardado depende de su orden. Para corregir una, usa `FIX6` en `06_consolidado.js`. `08_expedientes.js` son los seis casos de pymes.
- `assets/img/` — imágenes (jpg y webp).
- `build.py` — genera `dist/index.html` y copia `dist/img/`.
- `tests/` — bot que juega los nueve niveles.

Contenido contrastado el 29 dic 2026 con el texto consolidado 02024R1689-20260727 (EUR-Lex).

## Uso
```
python3 build.py
open dist/index.html
```
Regla: tras cualquier cambio, ejecutar `build.py` y subir también `dist/`.

## Pendiente
Ver Issues (validación con guías AESIA, parche móvil en juegos antiguos, nuevas preguntas, `[VERIFICAR]`).
