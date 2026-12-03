# Lo mínimo de accesibilidad

Un diseño que parte de las personas no deja a nadie fuera. Estas son las medidas
básicas, tomadas de las pautas de accesibilidad web del W3C, WCAG 2.2, nivel AA
(https://www.w3.org/WAI/WCAG22/Understanding/, consultadas el 2026-12-02). No
reemplazan a las pautas completas: antes de afirmar que un sitio cumple, consulta
la fuente.

| Qué | Medida | Pauta |
|-----|--------|-------|
| Contraste del texto | 4.5 a 1 entre el texto y su fondo | 1.4.3 |
| Contraste del texto grande | 3 a 1. Es grande desde 24 px, o desde 18.5 px si va en negrita | 1.4.3 |
| Contraste de lo que no es texto | 3 a 1 para los bordes de un campo, los iconos que informan y los estados de un control | 1.4.11 |
| Tamaño de lo que se toca | 24 por 24 px como mínimo, o con espacio suficiente alrededor | 2.5.8 |
| Agrandar el texto | Hasta el 200 %, sin que se pierda contenido ni función | 1.4.4 |
| Uso del color | El color no puede ser la única forma de dar una información | 1.4.1 |
| Foco visible | Al moverse con el teclado, se ve dónde se está | 2.4.7 |

Notas:

- El contraste no se redondea: 4.49 a 1 no cumple.
- El contraste de los colores de la paleta lo revisa el programa `style-check.mjs`.
  Lo demás se revisa mirando el sitio.
- Las excepciones (logotipos, elementos inactivos, adornos) están en cada pauta.
