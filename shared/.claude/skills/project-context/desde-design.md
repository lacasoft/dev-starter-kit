# Del diseño al proyecto: design.md → CLAUDE.project.md + ADRs

Referencia de la skill `project-context` cuando parte de un `design.md` del
[system-design-kit](https://github.com/lacasoft/system-design-kit). El objetivo es que nadie
reescriba requisitos ni decisiones: el diseño se **traslada**, resumido y con la fuente a la vista.

## Cómo reconocer el documento
- Front matter con `title`, `language` (`es` o `en`), `status` y `updated`. Un diseño cerrado
  (`status: cerrado` o `closed`) lleva además `version` y `closed`.
- Una marca `<!-- section:<id> -->` bajo cada título. Guíate por las marcas, no por los títulos
  (pueden estar en inglés o retocados). Ids: `requirements`, `out-of-scope`, `scale`,
  `api-data-model`, `architecture`, `decisions`, `failures`, `ai-review`.
- Una sección que solo tiene `_⏳ Pendiente_` / `_⏳ Pending_` está vacía: no hay nada que trasladar.
- Si el proyecto se instaló con `--design`, la carpeta del diseño ya es legible (está en
  `permissions.additionalDirectories` de `.claude/settings.local.json`). Si no, Claude Code pedirá
  permiso para leerla (o arranca con `claude --add-dir <carpeta del diseño>`). En Pi Agent no hace
  falta: la ruta se lee directo (`/skill:project-context ../<carpeta del diseño>/design.md`).
- **Diseño en borrador** (`status: borrador` o `draft`): se importa igual, pero cada supuesto,
  pendiente ("por validar", "TBD") y hallazgo sin decidir va a **Pendiente de confirmar**, y la
  línea de origen dice "borrador". Sugiere a la persona cerrarlo con `/design-close` en el
  proyecto de diseño y reimportar.

## Mapeo a CLAUDE.project.md

| De design.md | A CLAUDE.project.md | Cómo |
|---|---|---|
| título + `requirements` (funcionales) | **Visión del producto** | 2-4 líneas: qué es, para quién, los casos de uso principales |
| `out-of-scope` | **Visión del producto** → línea "Fuera de alcance (v1)" | Lista corta. Es lo que más evita que el agente construya de más |
| `api-data-model` (entidades, términos) | **Modelo / dominio** | Glosario de entidades y su clave de acceso |
| `api-data-model` (*Contextos y propiedad*, si existe) | **Modelo / dominio** → "Contextos y propiedad" | La tabla tal cual: contexto, reglas, dueño de los datos, contratos. Si el repo todavía no tiene estructura, en **Estructura del repositorio** sugiere un módulo por contexto, sin imponerlo |
| `api-data-model` (endpoints, eventos) | **Arquitectura** → "Contratos" | Solo los de los casos de uso principales, con idempotencia y paginación si el diseño las fija |
| `architecture` | **Arquitectura** | Componentes y flujo principal, síncrono y asíncrono; enlaza el diagrama del diseño en vez de copiarlo |
| `architecture` (*Ficha de responsabilidades*, si existe) | **Arquitectura** → "Responsabilidades y límites" | La tabla tal cual: componente, responsable de, no le toca, estado del que es dueño y ejecución. Son los límites que el código respeta: ahí se ve dónde va cada regla |
| `architecture` y `api-data-model` (dueños) | **Reglas de negocio (invariantes)** | Las de límite, en una línea cada una: qué componente decide qué, y que ningún contexto escribe los datos de otro |
| `architecture` y `api-data-model` (límites) | **Testing** → "Restricciones de arquitectura" | Una línea por límite, marcada "intención: sin automatizar". La skill `architecture-tests` las convierte en reglas que fallan solas y cambia la marca. No digas que un límite está garantizado porque el diseño lo nombra |
| `failures` | **Arquitectura** → "Fallas previstas" y **Testing** | Una línea por escenario (escenario → mitigación). En *Testing*, los que merecen test de regresión |
| `failures` (*Flujos críticos*, si existen) | **Testing** → "Tests de recuperación" | Uno por cada paso con efecto **desconocido** o con recuperación (duplicado, timeout, concurrencia, reinicio): qué se simula y qué evidencia de cierre se comprueba. No los escribas ahora: quedan como lista para la skill `tdd` |
| `requirements` (no funcionales) + `scale` | **Atributos de calidad** | Los umbrales con número (latencia, disponibilidad, consistencia) y el orden de magnitud de carga |
| `requirements` (seguridad, privacidad) | **Seguridad y compliance** | Si el diseño fija el nivel ASVS, úsalo; si no, propónlo y márcalo como pendiente |
| `decisions` | **Decisiones de arquitectura** | Un ADR por decisión (abajo) y aquí solo la línea con el enlace |
| `decisions` (tecnologías elegidas) | **Stack tecnológico** | Como "decidido en el diseño"; versiones y herramientas reales salen del repo |
| `architecture` / `decisions` (terceros, nube, región) | **Integraciones externas** y **Despliegue** | Lo que el diseño fije; lo demás, del repo |
| supuestos `(supuesto)` sin confirmar | **Pendiente de confirmar** | Cada supuesto que condiciona la implementación |
| supuestos `(supuesto aceptado)` | **Pendiente de confirmar** → "Riesgos aceptados en el diseño" | La persona los aceptó al cerrar: no se vuelven a preguntar, pero el código no los da por hechos |
| `ai-review` | — | No se traslada: los hallazgos aceptados ya deberían estar en `decisions` o `failures`. Si hay alguno aceptado que no lo esté, señálalo |

Al principio del archivo, una línea con la fuente:

```markdown
> Diseño de origen: `<ruta>/design.md` (v1.0, cerrado, actualizado AAAA-MM-DD). Decisiones en `docs/adr/`.
```

Versión y estado salen del front matter (`version`, `status`); si el diseño no tiene versión,
omítela. Sirve para la próxima importación (el aviso de inicio de sesión compara versión y fecha
para saber si hay que reimportar) y para que cualquiera sepa de dónde salió el contenido.

## ADRs desde las decisiones
Por cada decisión de `decisions` que condicione el código (elegir almacenamiento, un patrón de
integración, un límite entre servicios, una política), crea un ADR con la plantilla y la
numeración de la skill `adr`:

| ADR | De dónde sale |
|---|---|
| Título | La decisión, en positivo ("Usar cola SQS para la analítica de clics") |
| Contexto | El requisito o la escala que la motiva, citando la sección del diseño |
| Decisión | Lo elegido, tal como lo dice el diseño |
| Alternativas consideradas | La alternativa descartada y por qué |
| Consecuencias | El tradeoff: lo que se gana y lo que se paga; las fallas asociadas de `failures` |
| Estado | Las decisiones las tomó la persona al diseñar: **pregunta una vez** si las marcas `Aceptado`. Sin respuesta, `Propuesto` |

- Una decisión **tachada** en el diseño (`~~…~~`) no genera ADR propio: si la nueva la sustituye,
  la nueva lo dice en su contexto.
- No crees ADRs para detalles locales que el diseño menciona de pasada; esos van como línea en
  *Arquitectura*.

## Reimportar (el diseño cambió)
- Compara la `version` y el `updated` del diseño con los de la línea "Diseño de origen". Si no
  cambiaron, no hay nada que hacer. Si el proyecto se instaló con `--design`, el aviso de inicio
  de sesión ya lo comprobó y lo dice.
- Actualiza solo lo que vino del diseño; lo que el equipo escribió después en `CLAUDE.project.md`
  se respeta (regla general de la skill).
- Un ADR `Aceptado` no se edita: si la decisión cambió, crea uno nuevo que lo **reemplace**
  y marca el anterior `Reemplazado por ADR-NNNN`, como indica la skill `adr`.

## Idioma
`CLAUDE.project.md` y los ADRs siguen el idioma del proyecto (el de su `CLAUDE.project.md` si ya
existe; si no, español). Si el diseño está en otro idioma, traduce el contenido sin cambiar el
significado ni los nombres propios de componentes.
