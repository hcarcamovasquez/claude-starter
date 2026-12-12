# Pieza: `build-piece`

Decidida y construida el 2026-12-02.

## Qué hace

Guía a la persona para crear una pieza propia (skill, skill que corre aparte, script o hook) en su
proyecto o en su base personal: entender la necesidad con un ejemplo real, elegir
el tipo de pieza, revisar lo que ya existe, elegir el nivel, consultar el formato
vigente, escribirla, probarla y registrarla.

## Decisiones

- **No guarda el formato de cada pieza:** lo consulta en la documentación oficial
  cada vez, porque cambia.
- Las reglas se crean con `rules` y las notas con `improve`; esta skill deriva.
- No propone subagentes (2026-12-11): un trabajo que llenaría la conversación es
  una skill con `context: fork`, con solo las herramientas que necesita y el modelo
  más barato que sirva; lo que no necesita criterio va en un script.
- Un hook se muestra completo y con su riesgo antes de crearlo, porque ejecuta
  código en el equipo de la persona.
- Una pieza no está lista hasta que se probó con un caso real.

## Dato de la documentación oficial

Consultado el 2026-12-02 en https://code.claude.com/docs/en/skills y
https://code.claude.com/docs/en/sub-agents

- Un subagente del proyecto o personal con el mismo nombre que uno de un plugin
  tiene prioridad sobre él.
- Una skill de un plugin lleva su prefijo y no choca con una propia: no se
  reemplaza por nombre. Entre una personal y una del proyecto con el mismo nombre,
  gana la personal.
- Las skills y los subagentes nuevos se detectan sin reiniciar la conversación.

Con esto se corrigió `improve`, que decía que cualquier pieza propia reemplazaba a
la del plugin.

## Primera prueba real

2026-12-02. Pedido: "quiero que cada vez que te pida una pantalla nueva sigas los
mismos pasos".

- Buscó sola el ejemplo real en el proyecto (la última pantalla hecha), sacó de ahí
  los pasos, recomendó una skill explicando por qué no una regla ni un hook, y
  pidió confirmar los pasos antes de escribir.
- Falla menor, que no es de esta skill: en una pregunta simple de confirmación
  agregó un "riesgo" a cada opción, incluso "Riesgo: ninguno". Venía de la regla
  general del aviso de inicio. Corregido: el riesgo de cada opción se exige solo
  cuando se elige entre caminos con consecuencias distintas.

## Sin probar

- Los pasos siguientes: escribir la pieza, probarla y registrarla.
- Crear una skill que corre aparte o un hook.
