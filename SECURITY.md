# Seguridad

Este proyecto pone protecciones entre un asistente y el equipo de una persona. Un
fallo aquí importa: por ejemplo, una protección que se puede saltar, un secreto
que se alcanza a leer o un comando que pasa sin preguntar cuando debería.

## Cómo avisar de un problema de seguridad

**No abras una incidencia pública.** Usa el aviso privado de GitHub:
[Informar de una vulnerabilidad](https://github.com/hcarcamovasquez/claude-starter/security/advisories/new).

Incluye:

- Qué protección falla y qué permite hacer.
- Los pasos para reproducirlo, lo más cortos posible.
- La versión de Claude Code y tu sistema.

No incluyas contraseñas, claves ni datos reales.

## Qué esperar

Es un proyecto mantenido por una persona en su tiempo libre. Se responde lo antes
posible, sin plazo garantizado. Si el problema se confirma, se corrige, se publica
la corrección y se reconoce a quien avisó, si quiere.

## Versiones

Solo se corrige la última versión publicada en la rama `main`. Para tenerla:

```
claude plugin marketplace update claude-starter
claude plugin update starter@claude-starter
```

## Lo que el arnés no promete

Las protecciones reducen errores; no son una barrera a prueba de todo. Un asistente
o una persona decididos a saltarlas pueden encontrar la forma. No reemplazan los
permisos de Claude Code, los respaldos ni revisar lo que se publica.
