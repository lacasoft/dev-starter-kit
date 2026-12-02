---
name: clean-code
description: Úsalo al escribir o refactorizar código y al revisar un diff por legibilidad (nombres, funciones largas, duplicación, complejidad, comentarios que repiten el código, código muerto) o cuando alguien pida "limpiar", "refactorizar" o "hacerlo más legible". No cambia el comportamiento.
---

# Clean code: legible hoy, fácil de cambiar mañana

Aplica *Naming y clean code* y *Calidad* de `CLAUDE.md` (en la raíz del proyecto) con método. Un refactor no cambia el comportamiento: si cambia, es otra tarea.

## Proceso

1. **Asegura la red**: antes de tocar nada, confirma que hay tests que cubren el código. Si no los hay, escríbelos primero (skill `tdd`) o limita el cambio a renombrados seguros.
2. **Detecta**, en este orden:
   - Nombres que no dicen qué hacen (`data`, `tmp`, `handle2`, abreviaturas), o que mienten.
   - Funciones largas, con varios niveles de abstracción o complejidad cognitiva > 15.
   - Más de 3 o 4 parámetros, o banderas booleanas que eligen entre dos comportamientos.
   - Duplicación real: la misma regla en dos lugares, no dos líneas que se parecen.
   - Efectos secundarios ocultos en algo que parece una consulta.
   - Comentarios que repiten el código, código comentado y código muerto.
   - Errores tragados en silencio.
3. **Cambia en pasos chicos**: un tipo de cambio por paso (renombrar, extraer función, mover), con los tests en verde entre pasos.
4. **Verifica**: tests, lint y tipos en verde en este turno. Compara el comportamiento antes y después donde no haya tests.

## Reglas

- **DRY con criterio**: unifica cuando es la misma regla de negocio. Dos fragmentos parecidos que cambian por motivos distintos se quedan separados.
- **YAGNI**: no agregues abstracciones, parámetros ni extensiones "por si acaso".
- **Boy-scout**: deja más limpio lo que tocas, sin reescribir lo que no tocas. Un refactor grande va en su propio commit o PR.
- No mezcles refactor y cambio de comportamiento en el mismo commit.

## Salida

Lista de cambios con su motivo, por archivo, y la evidencia de que el comportamiento no cambió. Lo que detectaste fuera del alcance va como sugerencia, sin aplicarlo.

> Coordina con `reviewer` (lo revisa en el diff) y `tdd` (la red de tests).
