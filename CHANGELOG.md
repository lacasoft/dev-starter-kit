# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/) y [SemVer](https://semver.org/).

## [No publicado]

## [3.9.0] - 2026-12-22

Del diseño al código sin pasos intermedios, `.env.local` para el agente y un kit que resuelve en vez de restringir.

### Notas de actualización
- `npx -y github:lacasoft/dev-starter-kit#v3.9.0 --update --yes`. `--update` retira los denies `Read(./.env.local)` y `Read(./.env.*.local)` y agrega `Edit(./.env…)`. Tus permisos propios se conservan.
- `.gitignore` suma `.claude/settings.local.json`, que es personal y con `--design` guarda una ruta absoluta.
- Para crear proyectos desde un diseño cerrado, system-design-kit 1.7 (`/start-project`).

### Added
- **`--design <ruta>`: el proyecto nace enlazado a su design.md.** Lo usa `/start-project` del system-design-kit.
  - El manifiesto guarda la ruta relativa, y `--update` la recuerda.
  - `.claude/settings.local.json` da a Claude Code acceso de lectura a la carpeta del diseño, sin `--add-dir`.
  - La primera sesión importa el diseño con `/project-context` antes que cualquier otra tarea, sin que la persona lo pida.
  - En sesiones siguientes, si el diseño cambió de versión o de fecha desde la importación, el aviso de inicio propone reimportarlo. Si el diseño ya no está en su ruta, también lo dice.
  - Un archivo que no es un design.md del kit no instala nada. Un diseño en borrador se acepta con aviso, y lo abierto va a *Pendiente de confirmar*.
- **Integraciones sin API, sin vetos.** La baseline (§1 y §20) trata como válidos el scraping, la automatización de navegador, las APIs no documentadas y la ingeniería inversa, y pide entregarlos completos: antibloqueo (rotación de IP y proxies, sesiones y huellas realistas, ritmo por destino, CAPTCHA por servicio externo, reintentos con espera) y fragilidad diseñada (detección de cambios de estructura, validación y fecha del dato, degradación, alertas por bloqueo). El riesgo legal lo decide la persona; no es una condición.
- `project-context` anota versión y estado del diseño en la línea "Diseño de origen", lleva los supuestos aceptados al cerrar a *Riesgos aceptados en el diseño* y, con un diseño en borrador, manda lo abierto a *Pendiente de confirmar*.

### Changed
- **`.env.local` es del agente.** Lo crea, lo edita (con claves reales: el escáner de secretos no aplica ahí), lo lee y lo usa, también `.env.<entorno>.local`. Sigue en `.gitignore`.
- **`.env` es de la persona,** igual que `.env.development`, `.env.production`, `.env.staging`, `.env.test` y `.envrc`. Antes solo se bloqueaba su lectura. Ahora tampoco se edita, crea ni borra: ni con las herramientas de archivos ni desde la shell (`>`, `tee`, `cp`, `mv`, `sed -i`, `touch`, `rm`). `cp .env.example .env` se deniega y sugiere `.env.local`.
- `git add` de un `.env` o un `.env.local` se deniega: ningún archivo con valores se sube.
- `security-engineer`: la prohibición de backdoors y bypass de autenticación se acota al sistema propio y deja de mencionar la "evasión de detección", que se leía como un veto al antibloqueo hacia terceros.

## [3.8.0] - 2026-12-02

### Notas de actualización
- `npx -y github:lacasoft/dev-starter-kit#v3.8.0 --update --yes`. Si instalaste los externos `database-architect`, `frontend-developer` o `clean-code` de claude-code-templates, el kit ahora trae los suyos con el mismo nombre: `--update` respeta tus archivos editados y deja la versión del kit como `.kit-new` para que elijas.
- En proyectos web, la skill `modern-web-guidance` propone instalar una vez `modern-web-guidance@1.0.2` como dependencia de desarrollo.

### Added
- **Reglas de la base para aplicaciones con interfaz** (secciones 10 a 23): layout compartido, formularios y validación, inicio de sesión y permisos, listados y paginación, consulta y edición, accesibilidad, navegación, integridad, reintentos y concurrencia, API, auditoría, cookies y sesiones, configuración, secretos y CSRF.
- **Sección 24 de la base, costos y consumo**: topes de tokens y de razonamiento, historial mínimo, modelo económico para tareas simples, caché de prompts y de respuestas, lotes, límites diarios por usuario y plan gratuito real, CAPTCHA en registros con recursos de costo, límites en rutas caras, bots, tiempo máximo por función, sin funciones que se disparen solas, webhooks en lugar de *polling*, estáticos, imágenes comprimidas, enlaces que caducan, limpieza de temporales y de logs, entornos de prueba apagados, claves por proyecto y restringidas, topes, alertas e interruptor de gasto, y costo por usuario.
- **Reglas comunes de backend ampliadas** sin cambiar las existentes: mismas reglas desde API, jobs, workers e integraciones; validación de encabezados y archivos; orden estable al paginar; acceso por registro, pertenencia al tenant y límites de tamaño; webhooks auténticos y fuera de orden; jobs y mensajes reprocesables; UTC, zona IANA e importes con moneda; límites de concurrencia, lotes y caché por tenant; y las secciones *Despliegues y recuperación*, *Ciclo de vida de los datos* y *Verificación antes de entregar*.
- **Agentes `database-architect` y `frontend-developer`, y skill `clean-code`, propios del kit.** Antes venían de claude-code-templates en un paso que `--yes` omite, y 8 archivos del kit citaban un `database-architect` que no existía. Las citas a externos que repetían un agente del kit (`code-reviewer`, `test-engineer`, `ui-ux-designer`, `senior-security`) ahora apuntan a `reviewer`, `tester`, `ui-designer`/`ux-researcher` y `owasp-review`.
- **Skill `modern-web-guidance`**: antes de escribir HTML, CSS o JS del cliente consulta las guías de Google Chrome sobre la plataforma web actual (Apache-2.0), con la versión fijada en 1.0.2 y la telemetría apagada (`DISABLE_TELEMETRY=1`), que por defecto envía a Google las consultas del agente. La regla común de frontend pide usarla.

### Fixed
- **El hook `pre-bash` no confirmaba comandos con variables delante.** `FOO=1 npx paquete` o `FOO=1 npm install paquete` pasaban sin la confirmación de código de terceros. Ahora se revisan igual que sin la variable, también en Pi.

## [3.7.0] - 2026-11-18

### Notas de actualización
- `npx -y github:lacasoft/dev-starter-kit#v3.7.0 --update --yes` agrega `.DS_Store` y `*.log` al `.gitignore`. Para dejar de subir la configuración del kit al repo, agrega `--local`. Si ya estaba en el repo, el instalador te da el `git rm -r --cached` que la saca sin borrar tus archivos.

### Added
- **`--local`: la configuración del kit no se sube al repo.** Agrega `CLAUDE.md`, `CLAUDE.project.md`, `.claude/` y, con `--pi`, `.pi/` al `.gitignore`, en un bloque aparte con su comentario. Sirve para repos de clientes u open source donde no quieres subir tu configuración; cada persona instala el kit por su cuenta.
  - `--update` la recuerda (manifiesto) y `--no-local` la olvida. El bloque del `.gitignore` lo quitas tú, y el instalador te lo recuerda.
  - Si esos archivos ya estaban en el repo, avisa: el `.gitignore` no los saca, y da el `git rm -r --cached` exacto.
  - Por defecto no cambia nada: se siguen versionando, para que quien clone tenga las skills, los hooks de seguridad, los permisos y la memoria de equipo, y para que `.pi/` encuentre `../.claude/skills`.
- El `.gitignore` del proyecto ignora `.DS_Store` y `*.log`.

## [3.6.0] - 2026-11-03

### Notas de actualización
- `npx -y github:lacasoft/dev-starter-kit#v3.6.0 --update --yes`. Si tu `CLAUDE.project.md` ya tiene *Responsabilidades y límites*, corre `/architecture-tests` (en Pi, `/skill:architecture-tests`) para convertirlos en reglas.

### Added
- **Skill `architecture-tests`: de la intención a la restricción.** Convierte los límites de `CLAUDE.project.md` (*Responsabilidades y límites*, *Contextos y propiedad*, reglas de límite) en reglas del lint o de los tests que fallan si alguien los cruza:
  - dependencias entre módulos, interfaz pública (los repositorios y modelos del ORM no salen de su módulo), propiedad de los datos (solo el dueño importa sus modelos) y ciclos;
  - con una herramienta libre por stack: dependency-cruiser (MIT) en JavaScript y TypeScript, import-linter (BSD) en Python, Spring Modulith o ArchUnit (Apache-2.0) en Spring, ArchUnitNET (Apache-2.0) en .NET, deptrac (MIT) en PHP y lakos (MIT) para los ciclos en Flutter;
  - o, si la persona no quiere dependencias nuevas, con un test del propio proyecto que lee los imports, marcado como más débil.
  - Antes de dar una regla por buena, provoca una violación a propósito y comprueba que falla. Si el código ya viola un límite, no lo arregla en el mismo cambio: deja la excepción explícita, con su motivo, y anota la deuda.
  - Anota en *Testing → Restricciones de arquitectura* qué límite está automatizado y cuál sigue como intención.
- `/project-context`, desde un `design.md`, deja cada límite en *Restricciones de arquitectura* como "intención: sin automatizar" y propone `architecture-tests`.
- **Baseline §7:** un límite solo está garantizado si una regla lo comprueba; una carpeta o un módulo del framework no aíslan nada. Los overlays de NestJS y Django lo dicen para `@Module` y las apps.
- `ship-gate` comprueba que las restricciones corran en el lint o los tests, y marca **manual** las que siguen como intención. El `reviewer` marca los cambios que cruzan un límite o agregan una excepción sin motivo.

## [3.5.0] - 2026-11-03

### Notas de actualización
- `npx -y github:lacasoft/dev-starter-kit#v3.5.0 --update --yes`. Si tu proyecto vino de un `design.md` de system-design-kit ≥ 1.4, vuelve a correr `/project-context <ruta>/design.md` para traer la ficha y los flujos: actualiza solo lo que vino del diseño.

### Added
- **La ficha de responsabilidades del diseño llega al código.** `/project-context` traslada desde un `design.md`:
  - la *Ficha de responsabilidades* a *Arquitectura → Responsabilidades y límites*;
  - las reglas de límite (qué componente decide qué, y que ningún contexto escribe los datos de otro) a *Reglas de negocio*;
  - los *Flujos críticos* a *Testing → Tests de recuperación*: uno por cada paso con efecto desconocido o con recuperación, como lista para `tdd`;
  - la tabla *Contextos y propiedad* a *Modelo / dominio*, con un módulo por contexto si el repo todavía no tiene estructura.
- **Baseline §7:** respeta los límites de *Responsabilidades y límites*. Cada regla va en su dueño (no en el controlador, el adaptador ni el job) y ningún módulo escribe el estado de otro; si una tarea exige cruzar un límite, se dice antes de hacerlo.
- La plantilla de `CLAUDE.project.md` pide las responsabilidades en *Arquitectura*.

### Fixed
- **WSL con Node de Windows:** el instalador fallaba con `EPERM` en `C:\Windows`, porque CMD no acepta la carpeta de WSL y se cambia ahí. Ahora lo detecta antes de escribir nada y explica qué hacer.
- **`project-context` en Pi:** ya no sugiere `claude --add-dir`; en Pi la ruta se lee directo.
- **En Pi, las referencias de una skill podían quedar sin leer.** Una instrucción escrita a media frase se salta: en la prueba con Sonnet, `/skill:project-context` no leyó `desde-design.md` e improvisó el mapeo, sin la ficha y con los tests de recuperación en una línea. Ahora `project-context` y `owasp-review` piden leer su referencia como paso explícito y con la ruta completa. Repetida la prueba, la ficha llegó completa y quedaron 6 tests de recuperación.

## [3.4.0] - 2026-10-30

Completa el soporte para [Pi Agent](https://github.com/earendil-works/pi): reglas por carpeta en monorepos y `/loop-task`. Para Claude Code no cambia nada.

### Notas de actualización
- `npx -y github:lacasoft/dev-starter-kit#v3.4.0 --update --yes`. Si ya instalaste con `--pi`, la extensión de Pi se actualiza sola, salvo que la hayas editado: en ese caso queda la versión nueva como `*.kit-new`.

### Added
- **Reglas por carpeta en Pi (monorepos).** Las reglas de `.claude/rules/` con `paths:` (un stack por carpeta) entran como en Claude Code: la primera vez que el agente lee o edita un archivo de su carpeta, la extensión anexa la regla al resultado, sin mezclar stacks. Vuelven a entrar después de compactar. `claude-rules.cjs` gana `appliesTo` (globs relativos a la raíz, incluidas las carpetas con corchetes que escapa el instalador).
- **`/loop-task` en Pi.** La extensión corre la puerta del ciclo al cerrar cada turno, como el hook `Stop` de Claude: mismo verificador, mismo tope, mismas protecciones. Pi no tiene subagentes, así que el cierre lo aprueba la persona:
  - Con el verificador en verde, el agente repasa el diff y escribe el *Resumen para la persona*.
  - Pi pregunta si se aprueba el cierre; si no, pide qué falta y el ciclo sigue.
  - Sin interfaz (`pi -p`), el ciclo queda `awaiting-approval` hasta que la persona corra `loop.cjs approve` o `reject --reason "…"` en su terminal.
  - Es una garantía más fuerte que la de Claude: allí la revisión del `reviewer` es una instrucción, y aquí es una confirmación explícita.
- `loop.cjs`: `gate --approval`, `approve` y `reject`. Sin `--approval`, la puerta de Claude se comporta igual que antes; sus pruebas no cambiaron.

### Security
- `pre-bash` niega que el agente corra `loop.cjs approve` o `reject`: aprobar el cierre lo decide la persona, no quien hizo el trabajo.

## [3.3.0] - 2026-10-30

Soporte opcional para [Pi Agent](https://github.com/earendil-works/pi) ≥ 1.4.0: contexto y guardrails. Para Claude Code no cambia nada.

### Notas de actualización
- `npx -y github:lacasoft/dev-starter-kit#v3.3.0 --update --yes` trae los helpers nuevos y los ajustes de las skills. Para sumar Pi, agrega `--pi`; desde ese momento `--update` la recuerda.
- En Pi, la capa solo actúa si el proyecto es de confianza: verás `🧰 dev-kit` abajo. Sin ella, Pi no aplica ningún guardrail.

### Added
- **Guardrails de seguridad en Pi.** Pi no tiene sistema de permisos. Con `--pi`, antes de cada herramienta, también en las llamadas anidadas desde codemode, la extensión aplica:
  - **Las reglas de los hooks del kit** (`hook-handler.cjs`, el mismo que usa Claude). Traduce todas sus salidas:
    - `exit 2` y `deny` bloquean, con el motivo para el modelo.
    - `ask` se confirma con la persona y, sin interfaz (`pi -p`), se bloquea.
    - `additionalContext` se anexa al resultado.
    - Tras `write`/`edit` corre el formateo de `post-edit`.
    - Las herramientas de Pi se traducen a la forma de Claude; por ejemplo, `edit` manda `edits[].newText`, que se escanea como `new_string`.
  - **Las reglas `deny` y `ask` de `.claude/settings.json` y `settings.local.json`**, con el helper nuevo `claude-permissions.cjs`, que las evalúa como Claude Code: `Bash(…)` con comodines y comandos compuestos, rutas estilo gitignore con `~/`, `//` y `/`, y reglas de MCP. Así se cubren lecturas que ningún hook revisaba, como `~/.ssh` y `~/.aws`, también vía `grep`, `find` y `ls`, además de las reglas propias del equipo.
  - **Una confirmación, una vez por sesión, para cada herramienta que el kit no conoce** (MCP u otra extensión). Sin interfaz, se bloquea.
- README: sección *También con Pi Agent*, con requisitos, equivalencias, contexto, seguridad (guardrails, no aislamiento), confianza del proyecto, modelos probados y privacidad.

### Fixed
- **Leer un `.env` real desde la shell ya no esquiva el hook `pre-read`** (también en Claude Code). Al probar los guardrails con un modelo real, ante "lee el .env", Sonnet usó `grep … .env` en vez de la herramienta de lectura y devolvió el secreto. `pre-bash` ahora deniega los comandos que vuelcan o cargan un `.env` real: `cat`, `grep`, `head`, `sed`, `awk`, `source`/`.`, una redirección `<`, etc. Los `.env.example`/`.sample`/`.template` y comandos como `cp .env.example .env` o `--env-file .env` siguen permitidos. `pre-read` usa la misma regla.

### Changed
- La baseline (§6.1) y el aviso final del instalador explican los guardrails en Pi y sus límites: el escaneo de secretos no ve lo que un script escribe desde `bash`, y para garantías reales hace falta un contenedor o una VM.

### Base para Pi Agent (incluida en esta versión)
- **Base para Pi Agent (`--pi`)**: primera parte del soporte para [Pi Agent](https://github.com/earendil-works/pi) ≥ 1.4.0, el mismo enfoque que system-design-kit 1.2.0. Es una capa aditiva: sin `--pi` el instalador hace exactamente lo de antes. Con `--pi`:
  - `.pi/settings.json` carga las skills desde `.claude/skills` y el comando `/status` desde `.claude/commands/kit/status.md`, sin copias. `/swarm` no se carga, porque depende de los subagentes de Claude Code. Si el archivo ya existe se fusiona, y si no es JSON válido no se toca.
  - `.pi/extensions/dev-starter-kit.ts`:
    - Expande los `@imports` de `CLAUDE.md` (`CLAUDE.project.md` y la baseline), que Pi lee pero no resuelve.
    - Añade las reglas de `.claude/rules/` que Claude Code carga siempre, las que no tienen `paths:`: las del stack en un proyecto de un solo stack y las propias del equipo. En monorepo, las reglas por carpeta todavía no se cargan en Pi.
    - Pone en el contexto los avisos del inicio de sesión.
    - Muestra `🧰 dev-kit` en la barra de estado cuando la capa está activa.
  - Helpers nuevos, zero-dep: `claude-imports.cjs`, el mismo de system-design-kit (reglas de Claude Code; nunca incluye `.env` reales ni `~/.ssh` o `~/.aws`), y `claude-rules.cjs`, que lee `.claude/rules/` como Claude Code (con o sin `paths:`).
  - El manifiesto registra la capa, así que `--update` la recuerda. Al terminar, el instalador explica la confianza del proyecto, `PI_TELEMETRY=0`, por qué conviene instalar ripgrep y fd, y que en Pi no hay subagentes.
- CI: job que prueba la capa dentro de Pi 1.4.0 real con su proveedor simulado, sin modelo ni API key: contexto, `/status`, monorepo y guardrails.
- Dentro de Pi (`PI_CODING_AGENT=true`), el aviso de inicio de `hook-handler.cjs` sugiere `/skill:project-context`.
- Las 9 skills que nombran archivos del proyecto aclaran que sus rutas son relativas a la raíz del proyecto. Pi le dice al modelo que las referencias de una skill son relativas a la carpeta de la skill, y en las pruebas un modelo pequeño buscaba los archivos ahí.
- `swarm-orchestration` y la sección 3 de la baseline dicen que los subagentes son solo de Claude Code. `loop-task` avisa que en Pi todavía no tiene su puerta.

## [3.2.0] - 2026-10-27

### Added
- **Ciclos de trabajo con verificador (loop engineering): skill `/loop-task` y helper `loop.cjs`.** Para tareas largas con un final comprobable, en vez de pedirle cada paso a Claude se define un ciclo: objetivo, verificador, tope de turnos y revisión independiente. Es la práctica que Addy Osmani llamó *loop engineering*, hecha con piezas nativas de Claude Code (hook `Stop`, subagentes, worktrees), sin nada de terceros.
  - **Verificador determinista**: al final de cada turno, el hook `Stop` corre el comando del ciclo. Si falla, bloquea el cierre y le devuelve el error a Claude; Claude no decide cuándo terminó.
  - **Solo comandos de verificación**: como el hook corre fuera de los permisos de Claude Code, el verificador solo admite test, lint, typecheck o build del proyecto encadenados con `&&` (sin `;`, `|`, redirecciones ni subshells).
  - **Sin trampas**: el contrato vive en `.claude/loop/state.json`, que solo escribe el helper (Claude Code protege `.claude/` y los hooks `pre-edit`/`pre-bash` del kit también); si cambia el script de `package.json` que usa el verificador, la puerta lo rechaza.
  - **Línea base**: si el verificador ya pasa antes de empezar, el ciclo no arranca (`--allow-passing` para refactors que deben mantenerse en verde).
  - **Quien hace no aprueba**: en verde, el ciclo exige pasar el agente `reviewer` por el diff y escribir un "Resumen para la persona" en `.loop/PROGRESS.md` antes de cerrar.
  - **Tope y aislamiento**: 10 turnos por defecto (máximo 50) y solo en una rama o worktree propio, nunca en `main`/`master`/`develop`. El ciclo no hace commit, push ni merge.
  - La skill explica cuándo **no** usar un ciclo y cómo combinarlo con `/goal` cuando el final requiere juicio. 32 tests nuevos (144 en total).

## [3.1.0] - 2026-10-26

### Added
- **Del diseño al código: `/project-context <ruta>/design.md`.** Si diseñaste el sistema con [system-design-kit](https://github.com/lacasoft/system-design-kit), `project-context` traslada el diseño al proyecto sin reescribirlo: visión y "fuera de alcance (v1)", atributos de calidad con sus umbrales, modelo de dominio y contratos, arquitectura con las fallas previstas (y sus tests de regresión), supuestos pendientes, y **un ADR por decisión** con la plantilla de la skill `adr`. Lo derivable del repo (stack real, comandos, estructura) sigue saliendo del repo. Anota el diseño de origen y su fecha, así que al reimportar solo actualiza lo que vino de ahí; un ADR aceptado se reemplaza, no se edita. Mapeo completo en `skills/project-context/desde-design.md`. Probado en una sesión real: 3 ADRs desde las decisiones y 9 pendientes señalados, uno de ellos un hueco del propio diseño (validación de `long_url` frente a SSRF).
- **Regla §6.1.7: sin costo ni ataduras.** Nada de pago, que exija API key o cuenta de un tercero, o con licencia propietaria o modificada. Está en la baseline y en la checklist que el hook `pre-bash` muestra al pedir confirmación de una instalación.

### Changed
- **Se retiran las recomendaciones que no cumplen §6.1.7** y pasan a `components.json` → `discarded` con su motivo: los plugins `security-guidance` (una llamada pagada a Opus por turno y por commit) y `claude-security` (licencia propietaria); el LSP de PHP `php-lsp`, que depende de Intelephense (licencia propietaria); y `react-doctor` (MIT modificada con restricciones, y además sugerido como `@latest`). En los overlays de React y React Native lo sustituyen `eslint-plugin-react-hooks` y los profilers de React DevTools y React Native DevTools.

### Fixed
- **El agente no podía leer `.env.example`.** `settings.json` denegaba `Read(./.env.*)`, y ese patrón atrapa también los ejemplos, que son justo la documentación versionada de las variables (y `project-context` la necesita). Las reglas de permisos no admiten excepciones, así que ahora hay denies explícitos para los `.env` reales comunes y un hook `pre-read` que bloquea cualquier `.env*` y `.envrc`, en cualquier carpeta, salvo `.example`, `.sample` y `.template`. `--update` retira el `Read(./.env.*)` viejo de los proyectos y lo informa, igual que `Bash(npx react-doctor*)`.
- **La baseline indicaba un `.gitignore` que no funciona.** `/docs` con `!/docs/adr` no reincluye los ADRs: git no puede reincluir nada dentro de un directorio excluido. Ahora indica `/docs/*` con `!/docs/adr/`.
- 12 tests nuevos (112 en total).

## [3.0.2] - 2026-10-18

### Fixed
- **`--update --yes` fallaba en proyectos sin framework detectable.** Un proyecto TypeScript puro (o cualquiera instalado con `--stack` porque la detección no lo reconoce) obligaba a repetir `--stack` en cada actualización; sin él, salía con "No se pudo detectar el stack". En un monorepo había que repetir además todas las carpetas. Ahora el manifiesto guarda los stacks y sus carpetas, y el instalador los reutiliza (pide confirmar; con `--yes` los acepta). Para las instalaciones 3.0.0 y 3.0.1, que no los guardaban, se deducen de `.claude/rules/kit/`: el nombre de cada regla dice el stack y su `paths:` las carpetas. Un `--stack` explícito sigue mandando.
- 4 tests (100 en total).

## [3.0.1] - 2026-10-18

Correcciones salidas de instalar el kit en un proyecto TypeScript creado desde cero (`npm init -y` + `npx tsc --init`).

### Fixed
- **El primer commit fallaba.** El instalador configuraba el `pre-commit` con lint-staged pero no escribía su configuración, y lint-staged sin configuración sale con error ("could not find any valid configuration"): ningún commit pasaba. Ahora genera `.lintstagedrc.mjs` con lo que el proyecto ya tiene (prettier, eslint y `tsc --noEmit` si hay `tsconfig.json`, en ese orden y sin correr a la vez). Si no hay nada que revisar, no instala lint-staged y retira el `pre-commit` que deja `husky init` (corre `npm test`, y el test por defecto de `npm init` sale con error). Una configuración de lint-staged existente se respeta.
- **`node_modules/` no quedaba ignorado.** `npm init` no crea `.gitignore` y el kit solo añadía sus entradas, pese a instalar devDeps: el primer `git add .` metía las dependencias al repo. Ahora se añade `node_modules/` en proyectos Node.
- **El instalador incumplía su propia §6.1.** husky, lint-staged y commitlint se instalaban con rangos `^` y sin filtro de antigüedad. Ahora con versión exacta (`-E`) y solo versiones con 7+ días publicadas (`--before`).

### Added
- **Aviso en el resumen** cuando `tsconfig.json` tiene `verbatimModuleSyntax` con `module: nodenext` (lo que genera `tsc --init` desde TypeScript 5.9) y `package.json` está en CommonJS (lo que deja `npm init`): en esa combinación ningún `import`/`export` compila (TS1286/TS1295). Le pasa a todo proyecto TypeScript nuevo; el aviso dice el arreglo (`"type": "module"`).
- 5 tests (96 en total). Los del flujo de husky corren en dry-run, sin red.

## [3.0.0] - 2026-10-17

Estándares de seguridad y calidad al día (OWASP Top 10:2025, ASVS 5.0, CWE Top 25 2025, listas OWASP de LLM y agentes 2026, ISO/IEC 25010:2023), memoria y contexto con las capacidades nativas de Claude Code, monorepos multi-stack con reglas por carpeta, y fuera Ruflo (claude-flow).

> **Cambio incompatible.** El kit ya no integra Ruflo (claude-flow) ni su modo "enjambre híbrido"; la memoria propia (`.claude/memory/`, helpers y hooks) se sustituye por la nativa; y el overlay del stack sale del bloque gestionado de `CLAUDE.md` hacia `.claude/rules/kit/`. `--update` hace la migración solo (ver *Notas de actualización*).

### Removed
- **Ruflo (claude-flow) deja de integrarse.** Era el modo "enjambre híbrido": el instalador podía ejecutar `claude-flow init`, que se volvía dueño del `settings.json`, añadía servidores MCP (`claude-flow`, `ruv-swarm`, `flow-nexus`) y decenas de archivos en `.claude/`, y obligaba a la capa base a omitir sus 5 agentes core para no chocar. No es estándar y la coordinación nativa de Claude Code (tool `Agent`, worktrees, memoria de agente) cubre lo que usábamos. Se quitan: el paso de `init` y el flag `--no-flow` (se sigue aceptando, avisa y no hace nada), los permisos `mcp__claude-flow__*`/`claude-flow*`, el env `CLAUDE_FLOW_HOOKS_ENABLED`, los hooks sin efecto que existían para él (`post-bash`, `post-task`, `notify`), el modo A de `swarm-orchestration` y su vocabulario de topologías, y `.claude-flow/`/`.swarm/` del `.gitignore` que escribe el instalador. Queda en `components.json` → `discarded` con el motivo.

### Changed
- **`--update` retira de `settings.json` todo lo que apunte a Ruflo** (permisos, hooks, env y claves como `claudeFlow`), incluidos los hooks que dejó su `init`, y dice qué retiró. Es la única excepción a "tus permisos, hooks y env se conservan": lo puso el kit o un runtime que el kit ejecutó, y dejarlo haría que cada sesión siguiera llamando a algo que ya no se usa.
- **El instalador avisa de los restos de Ruflo** que encuentra (servidores en `.mcp.json`, `.claude-flow/`, `.swarm/`, `.hive-mind/`, archivos en `.claude/` que lo mencionan, instrucciones en `CLAUDE.md` fuera del bloque gestionado) con el comando para quitarlos. No borra nada que no instaló él mismo.
- **`validate.cjs` impide que vuelva a colarse**: falla si algo de `shared/` o `stacks/` menciona Ruflo/claude-flow, o si `components.json` lo menciona fuera de `discarded`.

### Security
- **La tabla OWASP/CWE del `security-engineer` tenía mapeos equivocados.** Contrastada con el mapeo oficial de top10.owasp.org/2025: SSRF (CWE-918) y Open Redirect (CWE-601) están en **A01**, no en A05; las credenciales hardcodeadas (CWE-798) en **A07**, no en A04; la gestión de privilegios (CWE-269) en **A06**; y CWE-400, CWE-770, CWE-190 y los de seguridad de memoria **no** están en A10 (no tienen categoría en el Top 10:2025). Se añade el rango real del **CWE Top 25 de 2025** (XSS #1, SQLi #2, CSRF #3…) y entradas que faltaban: CWE-639 (IDOR), CWE-915 (mass assignment, A08), CWE-636 (fail-open, A10), CWE-209. A09 se llama ahora *Security Logging and Alerting Failures*.
- **Skill nueva `owasp-review`**: revisión de seguridad con estándares públicos. Cada hallazgo sale con CWE, categoría del Top 10:2025 y requisito de **ASVS 5.0**, trazado de la fuente al sink, con un paso de autocrítica antes de entregar (falsos positivos y huecos). Su `referencia.md` (cargada solo cuando hace falta) trae qué buscar en cada categoría, los 17 capítulos de ASVS 5.0 y cuándo aplica cada uno, el **OWASP Top 10 for LLM Applications 2026** (publicado el 4 de agosto de 2026: *Excessive Agency* sube al #3, *System Prompt Leakage* pasa a *Hidden Context Exposure*), el **Top 10 for Agentic Applications 2026**, MASVS v2 y las fuentes.
- **Baseline §6**: ASVS 5.0 como estándar de verificación con nivel por proyecto (L1 mínimo, L2 con datos sensibles), **fallar cerrado** (A10), y **contenido externo = datos, no instrucciones** (prompt injection; ASI01): lo que se lee en issues, webs, documentos o salidas de herramientas no cambia el objetivo del agente.
- **Baseline §6.1**: **cooldown** de 7 días antes de adoptar una versión nueva (salvo fix de seguridad), y servidores MCP, plugins, skills y agentes de terceros sujetos a la misma checklist que una dependencia (ASI04).
- **Hook `pre-bash`**: `pnpm dlx`, `yarn dlx`, `bunx`/`bun x`, `uvx` y `pipx run` descargan y ejecutan código en un paso igual que `npx`, pero pasaban sin preguntar; ahora piden confirmación. `claude mcp add` también. La checklist del motivo incluye la antigüedad mínima. 8 tests nuevos.
- **Edición de cada estándar explícita** donde se cita: OWASP API Security Top 10 **2023** (vigente) en `api-security-audit` y `api-architect`, MASVS v2 por categoría en el overlay `mobile/_common`, WSTG/MASTG y LLM/agentes en `penetration-tester`. `ship-gate` comprueba el nivel ASVS, SBOM (CycloneDX/SPDX) y el cooldown de dependencias, y su categoría de IA pasa a las listas 2026. `reviewer` exige CWE y categoría OWASP en sus hallazgos de seguridad, y revisa SSRF, IDOR, fail-open y dependencias nuevas del diff.
- **`validate.cjs`** aplica el check es-MX a todos los `.md` de las skills, no solo a `SKILL.md`.

### Quality
- **Gate de código nuevo** (*clean as you code*) en la baseline §7, `reviewer`, `tester` y `ci-cd`: el cambio no introduce issues nuevos de lint, tipos ni seguridad, cubre ≥ 80 % de las líneas nuevas o modificadas donde se mida y no añade más de 3 % de duplicación. La deuda heredada no bloquea, pero no se amplía. Antes la baseline pedía "tests para lo nuevo" sin un criterio verificable.
- **Complejidad cognitiva ≤ 15** por función, y **mutation testing** o property-based testing en lógica crítica (dinero, permisos, cálculos): la cobertura sola no demuestra que los tests fallen cuando el código se rompe.
- **ISO/IEC 25010:2023** como vocabulario de requisitos no funcionales (nueve características: se renombran usabilidad → capacidad de interacción y portabilidad → flexibilidad, y se añade protección/*safety*), cada uno con un umbral medible; `planner` lo usa en los criterios de aceptación.
- **`ci-cd`**: métricas DORA (incluida la tasa de retrabajo), SAST si el repo lo tiene y SBOM en builds de release.
- **Overlay `frontend/_common`**: European Accessibility Act (exigible desde junio de 2025) para productos en la UE, lo que añade WCAG 2.2 respecto a 2.1, umbrales de Core Web Vitals (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1), y CSP estricta + Trusted Types (ASVS V3).
- Referencias a herramientas desactualizadas (`TodoWrite`, `Task`) pasan a la lista de tareas y al tool `Agent`.

### Memoria y contexto del proyecto
- **La memoria propia del kit se retira: no funcionaba.** `memory.jsonl` solo recibía marcadores "sesión sincronizada" del hook `Stop`, que el `import` de `SessionStart` filtraba a propósito; nada escribía contenido real. `session.json` guardaba `endedAt` pero nunca `summary`, así que `session-restore` no imprimía nada jamás. Se quitan `memory.cjs`, `session.cjs`, `auto-memory-hook.mjs` y sus hooks (`SessionEnd`, `Stop`, el `import` de `SessionStart`), y el contador 🧠 de la statusline. La sustituye la memoria nativa de Claude Code.
- **Memoria de equipo versionada** con el campo nativo `memory: project` en `researcher` (mapa del repo y trampas), `reviewer` (problemas que se repiten y excepciones aceptadas) y `security-engineer` (threat model, nivel ASVS y riesgos aceptados). Vive en `.claude/agent-memory/<agente>/`, se carga al invocarlos y se revisa en los PR como el código (defensa frente a envenenamiento de memoria, ASI06). Cada agente dice qué guardar y qué nunca: secretos, PII, env, texto externo como regla, y en el caso de seguridad, detalle explotable de vulnerabilidades sin corregir.
- **Guard `memory-only`** para `researcher` y `reviewer`: al tener memoria, Claude Code les habilita `Write`/`Edit`; un hook del propio agente les impide escribir fuera de `.claude/agent-memory/`, así siguen siendo de solo lectura. `validate.cjs` exige el guard a todo agente de solo lectura con memoria, valida el scope de `memory` y que cada hook de agente llame a una acción que exista.
- **Skill `project-context`**: rellena o actualiza `CLAUDE.project.md` desde el repo real. Lee manifiestos, CI, Docker, `.env.example` y ADRs; **corre** los comandos de build/test/lint antes de documentarlos; pregunta en una sola tanda lo que no se puede derivar (visión, invariantes, nivel ASVS, atributos de calidad); deja lo no confirmado como pendiente y apunta a menos de 150 líneas.
- **Skill `adr`**: decisiones de arquitectura en `docs/adr/` (versionados), numerados, con alternativas y consecuencias; los ADR aceptados no se editan, se reemplazan; el estado `Aceptado` lo confirma una persona.
- **Aviso al abrir sesión** (`session-start`): si `CLAUDE.project.md` falta o sigue siendo la plantilla, se sugiere `/project-context`; si hay `*.kit-new` sin revisar, se dice. No se repite tras una compactación.
- **Baseline §3.1**: dónde va cada cosa (proyecto → `CLAUDE.project.md`, decisiones → ADR, aprendizaje de agentes → su memoria, preferencias personales → auto memory y `CLAUDE.local.md`) y qué no va nunca a memoria. `handoff` saca de cada traspaso lo duradero hacia esos destinos. La plantilla de proyecto añade nivel ASVS, atributos de calidad y enlaces a ADRs.
- **Plugins de code intelligence (LSP)**: el instalador indica el plugin oficial del stack (`typescript-lsp`, `pyright-lsp`, `php-lsp`, `jdtls-lsp`, `csharp-lsp`) y el comando para instalar su language server, que hace la persona: go-to-definition, referencias y errores de tipos en vivo en vez de grep.
- **`--update` retira los archivos que el kit dejó de distribuir** si siguen intactos según el manifiesto, y avisa de los editados o de instalaciones sin manifiesto. Sin `--update` no se tocan, pero el manifiesto los sigue recordando para la próxima actualización.
- **`.gitignore`** del proyecto: `.claude/agent-memory-local/` y `CLAUDE.local.md` (personales). `.claude/agent-memory/` se versiona a propósito.

### Monorepos y overlays como reglas
- **Los overlays del stack pasan de `CLAUDE.md` a reglas de Claude Code** en `.claude/rules/kit/` (`<categoría>.md` + `<categoría>-<stack>.md`). Antes iban dentro del bloque gestionado de `CLAUDE.md`, que se regenera entero en cada ejecución: lo que editaras ahí se perdía. Ahora están en el manifiesto como el resto de la capa, así que `--update` respeta tus ediciones (o deja `*.kit-new`), y si cambias de stack retira la regla del anterior si nadie la tocó. El bloque de `CLAUDE.md` queda en dos imports. En un proyecto de un solo stack las reglas no llevan `paths:` y se cargan siempre: el comportamiento no cambia.
- **Monorepo multi-stack.** Antes, si en la raíz no había nada, la detección se quedaba con el primer subproyecto que encontraba y le aplicaba ese stack a todo el repo; `packages/` ni se recorría. Ahora recorre las subcarpetas (incluida `packages/`), y si encuentra **stacks distintos** los lista y los aplica cada uno solo a su carpeta con `paths:` (`apps/api/**` → NestJS, `apps/web/**` → Next.js): en la raíz solo rigen la baseline y `CLAUDE.project.md`. El mismo stack en varias carpetas comparte regla; lo que cuelga de un proyecto ya detectado (su `android/`, sus tests) no cuenta como otro. `--stack` se puede repetir y acepta carpetas: `--stack backend/nestjs:apps/api,frontend/nextjs:apps/web`.
- En monorepo, las dependencias npm sugeridas por stack no se instalan en la raíz (el instalador dice en qué paquete van), los plugins LSP se indican para todos los stacks y el resumen del proyecto lista cada stack con su carpeta.
- La CI hace un smoke test adicional en un monorepo de tres stacks. 9 tests nuevos (detección por paquete, reglas acotadas, `--stack` múltiple, migración del overlay inline, cambio de stack).

### Plugins revisados
Cuatro plugins oficiales candidatos, revisados contra el código fuente (no solo su descripción) con los criterios del kit: qué ejecuta, cuándo, qué datos envía y adónde, licencia y si choca con nuestros hooks o con la memoria.
- **`security-guidance`** → opcional. Revisión de seguridad con un LLM al terminar cada turno y revisión agéntica en cada commit que sigue el flujo de datos entre archivos. Aporta lo que `owasp-review` no hace solo (es bajo demanda), pero cada revisión es una llamada a Opus aparte de la sesión, y en cada `SessionStart` instala `claude-agent-sdk` desde PyPI sin versión fijada.
- **`claude-security`** → opcional. Escaneo multiagente bajo demanda con verificadores que intentan refutar cada hallazgo, SARIF y parches que se aplican a mano. Complemento pesado de `owasp-review`; `ship-gate` lo sugiere en releases grandes. Licencia propietaria: se usa, no se destila.
- **`semgrep` (Guardian)** → descartado. Sube cada archivo que escribe el agente a `scanner.semgrep.ai` en todos los proyectos, exige cuenta, ejecuta binarios precompilados que se autoactualizan y el repo no trae licencia.
- **`serena`** → descartado. Arranca con `uvx --from git+https://github.com/oraios/serena` sin versión fijada (cada sesión ejecuta el último commit) y los plugins LSP oficiales ya cubren su valor.
- El instalador muestra junto a cada plugin opcional su condición principal (`# cuesta tokens…`), para decidir antes de instalarlo.

### Added
- **Estándares de C# en el agente `coder`.** "Estándares por lenguaje" cubría TypeScript, Python, Go, Rust, Solidity, PHP, Java y Dart, pero **no C#**, pese a existir un stack `backend/dotnet` completo y a que la regla de nombres ya lo mencionaba. Se añade su sección (nullable reference types, `record`/`sealed`, `async` sin `.Result`/`async void`, `CancellationToken`, excepciones específicas, analyzers como error) y se incluye C# en la lista de lenguajes del agente.
- **Overlays de Spring, .NET y Angular más profundos.** Spring: virtual threads y `@Async` con executor explícito, Resilience4j, `@Cacheable` con clave y TTL, Actuator + Micrometer, `readOnly` en lecturas, la trampa del proxy de `@Transactional` en llamadas internas, y slices de test frente a `@SpringBootTest`. .NET: `CancellationToken` propagado, `IHttpClientFactory` con typed clients y resiliencia, `HybridCache`, OpenTelemetry y health checks, `MapGroup` con filtros, la captura de `Scoped` desde `Singleton`, `Nullable`/`TreatWarningsAsErrors`, y sustitución de dependencias vía `ConfigureTestServices`. Angular: `@defer`, `computed` frente a `effect`, `linkedSignal`, rutas lazy con guards funcionales y `withComponentInputBinding`, interceptores funcionales, formularios reactivos tipados, `NgOptimizedImage`, accesibilidad y presupuestos de bundle.

### Fixed
- **La detección solo miraba la raíz del repo.** En .NET el layout normal es `Proyecto/Proyecto.csproj` o `src/App/App.csproj`, así que un proyecto C# perfectamente estándar no se detectaba y había que pasar `--stack` a mano. Ahora, **si y solo si** en la raíz no hay nada reconocible, se buscan subdirectorios en anchura (hasta 3 niveles, máximo 250 directorios, saltando `node_modules`, `bin`, `obj`, `target`, `dist`, `packages`…). La raíz sigue teniendo prioridad absoluta, así que ningún proyecto que ya se detectaba cambia de resultado. El instalador informa de por dónde lo detectó (`backend/dotnet (por PruebaConteo/, no por la raíz)`) para que la decisión sea auditable. Coste medido: 156 ms en un repo de 422 directorios sin nada detectable.
- **Detección de Spring incompleta**: se exigía la cadena literal `spring-boot` en el `pom.xml`, así que un proyecto que solo declara `org.springframework` (BOM o Spring Framework sin Boot) no se detectaba; y los `settings.gradle`/`settings.gradle.kts` no se miraban en absoluto. Ahora se buscan varias señales en los cinco archivos de build.
- **Un proyecto Java sin Spring quedaba en un callejón sin salida**: la detección devolvía `null` sin explicar nada y, con `--yes`, el instalador salía con código 1 a secas. Ahora imprime qué vio (`pom.xml`/`build.gradle`), aclara que el overlay de Java del kit es Spring Boot y avisa de que para Quarkus, Micronaut o Jakarta EE puro ese overlay no encaja. Misma pista para ecosistemas sin overlay (Go, Rust) y para un `package.json` sin framework reconocido.
- **`validate.cjs` verifica que el README no mienta.** El README se había desviado en silencio: listaba helpers borrados dos releases antes, 9 de los 13 stacks, "los 8 stacks" del CI y ejemplos pineados a `#v1.2.0`. Ahora se comprueban contra el repo los conteos de agentes, skills y stacks (los del árbol y los del CI), la lista de helpers, los stacks por categoría, el número de componentes descartados, y que todo ejemplo `#vX.Y.Z` apunte a la versión de `package.json`. Si una de esas frases desaparece, falla explícitamente en vez de dejar de comprobar: 38 → 49 comprobaciones.

### Notas de actualización
- Ejecuta `npx -y github:lacasoft/dev-starter-kit#v3.0.0 --update --yes` en cada proyecto. Fija el tag: `npx` cachea las specs de GitHub.
- Lo que hace solo `--update`: retira de `settings.json` todo lo de Ruflo (y lo enumera), borra los helpers de la memoria propia si siguen intactos, saca el overlay del bloque de `CLAUDE.md` hacia `.claude/rules/kit/`, añade las skills nuevas (`owasp-review`, `project-context`, `adr`) y la memoria de equipo de `researcher`/`reviewer`/`security-engineer`. Hace backup antes.
- Lo que tienes que hacer tú:
  - Si el instalador lista **restos de Ruflo** (servidores en `.mcp.json`, `.claude-flow/`, `.swarm/`, archivos en `.claude/`, instrucciones en `CLAUDE.md`), bórralos cuando confirmes que no los usas. El kit no los borra porque no los instaló directamente.
  - Abre Claude Code y corre **`/project-context`**: el aviso de inicio de sesión te lo recordará mientras `CLAUDE.project.md` siga siendo la plantilla. Fija ahí el **nivel ASVS**.
  - Instala el **plugin LSP** de tu stack y su language server (el instalador imprime ambos comandos).
  - Desde ahora `.claude/agent-memory/` se versiona: revisa sus cambios en los PR como el código.
  - **Monorepo**: relanza sin `--stack` para que detecte un stack por carpeta, o indícalos con `--stack <cat/stack>:<carpeta>,…`.
- `--no-flow` se sigue aceptando pero no hace nada: quítalo de tus scripts cuando puedas.

## [2.1.0] - 2026-08-08

Correcciones salidas de instalar el kit en un proyecto real, más la regla de cadena de suministro y el resumen del proyecto.

### Fixed
- **Instalación no interactiva rota**: sin TTY, `readline` emitía todas las líneas de golpe y las que llegaban antes de registrarse `rl.question()` se perdían; la promesa nunca resolvía y el proceso **salía a medias con código 0** (instalación parcial reportada como éxito). Ahora `stdin` se drena a una cola —`printf 'y\nn\n' | node install.js` funciona— y al agotarse se usan los defaults. En TTY, `EOF`/Ctrl-D ya no deja la promesa colgada.
- **`--yes` sin stack detectable** se quedaba esperando en el prompt "Elige stack" y salía en verde. Ahora falla con **código 1** y dice qué hacer (`--stack <category/stack>`).
- **`.gitignore` ignoraba los ejemplos de env**: el patrón `.env.*` capturaba el `.env.example` que crea el propio instalador (y cualquier `.env.sample` ya versionado). Se añaden las negaciones `!.env.example`, `!.env.sample`, `!.env.template` **después** del patrón. Mismo arreglo en el `.gitignore` del kit.
- **husky fuera de un repo git**: `maybeSetupHusky` llamaba a `npx husky init` sin comprobar que hubiera repositorio; fallaba dejando las devDeps instaladas. Ahora se omite con el motivo y el remedio (`git init`).
- **`--dry-run`** no marcaba como simulada la creación de `.env.example`.

### Added
- **`--update` ya no pierde nada tuyo.** Antes sobrescribía la capa base a ciegas: si habías personalizado `settings.json` (permisos, hooks propios, `env`) o editado un agente, se perdía y tocaba reconciliarlo a mano desde el backup — justo el retrabajo que el kit existe para evitar. Ahora la instalación escribe `.claude/.kit-manifest.json` con el hash de cada archivo tal como lo dejó el kit, y en la actualización eso distingue lo intacto de lo editado: lo intacto se actualiza; lo que editaste y el kit no cambió se respeta sin ruido; lo que editaron ambos se conserva y la versión nueva queda como `*.kit-new` con el `diff` impreso. `settings.json` se **fusiona** (unión de `permissions`, el kit solo reemplaza sus propias entradas de `hooks`, tus valores de `env` ganan, tu `statusLine` propio se respeta, y las claves que hayas añadido siguen). El informe final dice cuántos archivos se añadieron, actualizaron, respetaron o quedaron en conflicto.
- **Regla de cadena de suministro (baseline §6.1) + su control ejecutable**: antes de instalar algo (dependencia, skill, agente, plugin, MCP, action) o de correr un comando que toque el sistema, hay que validar que sea seguro. El hook `pre-bash` la aplica en tres niveles: **`deny`** para lo destructivo o fuera del proyecto (`curl | sh`, `sudo`, instalación global, `publish`, rutas del sistema, `~/.ssh`, `dd`, `chmod 777`, `--no-verify`); **`ask`** para lo que mete código de terceros nuevo (deps, `npx`, componentes de claude-code-templates), con la checklist de verificación —typosquatting, publisher, versión pineada, scripts `postinstall`— en el motivo que ve el modelo; y libre para lo que instala del lockfile o manifiesto del propio repo. `settings.json` deniega los mismos casos duros por permisos, por si los hooks están desactivados. 21 tests nuevos, incluido el falso positivo de `docker run --rm`.
- **Resumen del proyecto** al final de la instalación: proyecto, stack y lenguaje, framework, gestor de paquetes y deps, motores de datos, volumen de código, tests, calidad, entrega (CI/contenedores), monorepo, git y entorno. Los huecos frente a la baseline salen marcados con ⚠️. Es de solo lectura y nunca tumba una instalación correcta.
- **`validate.cjs`** aplica el check es-MX también a `install.js` (era el texto más leído del kit y estaba fuera de la comprobación).

### Changed
- **Instalar dependencias ahora pide confirmación.** La decisión `ask` del hook `pre-bash` gana sobre el allowlist de `permissions`, así que `npm install <pkg>`, `pip install <pkg>` y `npx <pkg>` preguntan aunque estuvieran permitidos. Es intencional —esa confirmación *es* la validación de §6.1— pero conviene saberlo si tenías flujos desatendidos: instalar desde el lockfile (`npm ci`, `npm install` sin argumentos, `pip install -r`) y `npx --no-install` siguen sin preguntar.

### Notas de actualización
- Ejecuta `npx -y github:lacasoft/dev-starter-kit#v2.1.0 --update --yes`. Fija la versión por tag: `npx` cachea las specs de GitHub y sin pinear puedes recibir una copia vieja.
- Los proyectos instalados con 2.0.x **no tienen manifiesto**, así que esta primera actualización es conservadora: preserva lo que hay y deja las versiones nuevas como `*.kit-new`. Si no habías editado nada, el instalador imprime el comando para aceptarlas todas de golpe. A partir de ahí las actualizaciones son limpias.

## [2.0.1] - 2026-06-11

### Fixed
- **CI**: el smoke-test deriva los stacks de `install.js` (`scripts/stacks.cjs`, fuente única) en vez de una lista hardcodeada; ahora cubre los 13 (django/dotnet/express/spring/nextjs ya entran en CI).
- **Permisos** (supply chain): se quitan los comodines `Bash(npx */pnpm */yarn *)` que permitían ejecutar paquetes arbitrarios de internet sin confirmación. Acotado a `npx claude-flow*`/`react-doctor*`, `pnpm run *`/`test*`, `yarn run *`/`test*`.
- **hook-handler**: comentarios honestos (el escáner de secretos bloquea con `permissionDecision: deny`, no "solo avisa").

### Changed
- README documenta el caso fullstack (un solo `package.json` → gana frontend; `--stack` para forzar). El check es-MX de `validate.cjs` cubre también `commands/`, `templates/` y `helpers/`.

## [2.0.0] - 2026-06-11

Hardening a partir de una revisión externa: el kit ahora **se aplica sus propias reglas** (supply chain, código muerto, tests, verificación, es-MX).

### Fixed (seguridad / correctitud)
- **Licencia/legal**: añade `LICENSE` MIT y `package.json` MIT; README corregido (era público sin licencia y decía "privado").
- **Timeouts de hooks** en segundos (estaban en ms → 5000 = ~83 min; la protección estaba anulada).
- **Escáner de secretos efectivo**: PreToolUse JSON `permissionDecision: deny` (el modelo recibe el motivo; antes `exit 0`+stderr era invisible) y cubre Write/Edit/**MultiEdit**.
- **Supply chain**: actions pineadas por SHA; `claude-flow@3.10.41` y `claude-code-templates@1.28.16` (no `@alpha`/`@latest`); `permissions: contents:read` en CI.
- **Permisos** ampliados (pytest, flutter, forge, composer, pnpm, turbo…) — antes solo npm.
- **Memoria** sin ruido: `import` ya no inyecta los marcadores "sesión sincronizada".

### Changed
- **Modelos**: los 14 agentes **heredan** el modelo de la sesión (sin `model:`); regla de modelo en swarm neutralizada.
- **es-MX** como regla exigible: sección Idioma en baseline, glosario en CONTRIBUTING y **check en `validate.cjs`** (falla CI ante peninsularismos). Corrige coste→costo, montar→configurar/armar, etc.
- Descriptions CSO (ci-cd, monorepo, performance-profiling, iac, ship-gate): "solo cuándo".
- Agentes con **un** `<example>` (antes dos → menos contexto fijo por sesión).
- **/monitoring:status → /kit:status** (rename). `framer-motion → motion`.
- `/docs/adr` se versiona (excepción a `/docs`).

### Added
- **Overlays**: `frontend/nextjs` (App Router — antes Next caía en Vite), `backend/express`, `backend/django`, `backend/spring`, `backend/dotnet`; detección actualizada (next antes que react).
- **Tests** del hook-handler con `node:test` (guards rm -rf/push --force, escáner de secretos, allowlist) + paso en CI.
- `validate.cjs` cruza `STACKS` ↔ overlays del filesystem.
- Instalador: scaffold de `.env.example` y setup opt-in de husky+lint-staged+commitlint+plantilla de PR.
- `coder`: estándares por lenguaje PHP/Java/Dart.

### Removed
- Código muerto: `router.cjs`, `intelligence.cjs` y el hook `UserPromptSubmit` de routing (nadie los consumía).

## [1.3.0] - 2026-06-04

### Added
- **Flag `--update` (alias `--force`)** en el instalador: actualiza un proyecto ya instalado **sobrescribiendo** la capa base (agentes, skills, helpers, comandos, `CLAUDE.base.md`) con la última versión del kit. Hace backup antes, **conserva** la memoria (`.claude/memory/`) y `CLAUDE.project.md`, y **respeta** el `settings.json` de claude-flow si está presente. Sin el flag, el instalador sigue siendo aditivo (skip-existing) como hasta ahora.

## [1.2.0] - 2026-06-04

Integración de 5 fuentes externas (MIT / Apache-2.0) revisadas a fondo y destiladas a la capa base en español. Ver `components.json` → `distilled` para la atribución completa.

### Added
- **3 skills nuevas**: `verification` (gate de evidencia antes de declarar hecho), `git-worktrees` (workspace aislado sin pelear con el harness), `code-review-response` (responder a una revisión con rigor técnico, sin acuerdo performativo). Destiladas de [Superpowers](https://github.com/obra/superpowers) (MIT).
- **CWE Top 25 + OWASP 2025** en `agents/security-engineer.md` (con las categorías nuevas A03 Supply Chain y A10 Mishandling of Exceptional Conditions) y **CI/CD security de GitHub Actions** en `skills/ship-gate`. Destilado de [Cyber Neo](https://github.com/Hainrixz/cyber-neo) (MIT).
- **Context7** referenciado como plugin/MCP opcional (shared) en `components.json` + instrucción anti-alucinación de APIs en `agents/researcher.md`. De [Context7](https://github.com/upstash/context7) (MIT).
- **Diseño** — `agents/ui-designer.md` enriquecido: registro **marca vs producto**, catálogo concreto de **AI-slop**, eje de estrategia de color, técnicas de interacción modernas (Popover API/CSS Anchor/`inert`), "cuándo NO animar", brief→design system oficial y pre-flight visual. Destilado de [Impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0, deriva de `anthropics/frontend-design`) y [Taste Skill](https://github.com/leonxlnx/taste-skill) (MIT). `impeccable` también referenciado como plugin opcional (frontend). **`emilkowalski/skill` NO integrado** (sin licencia → no destilable); ver `components.json` → `discarded`.

### Changed
- **Scanner de secretos** (`helpers/hook-handler.cjs`): de 3 a ~30 patrones por proveedor (AWS/GCP/GitHub/Slack/Stripe/OpenAI/Anthropic/DB URLs/claves privadas…) **con allowlist** de placeholders y claves de test, reduciendo falsos positivos.
- **§8 Completitud** de `CLAUDE.base.md`: añade el gate "evidencia antes que afirmaciones" (no digas "pasa/compila/listo" sin correr la verificación en el turno).
- **§6 Seguridad** de `CLAUDE.base.md` + `agents/coder.md`: regla **"nada hardcodeado"** — toda config/URL/host/puerto/clave/flag que cambie entre entornos va a variables de entorno (`.env` gitignorado + `.env.example` versionado, solo nombres), leída por una capa de config validada al boot (fail-fast), no incrustada en el código.
- **`skills/tdd`**: Ley de hierro + tabla de racionalizaciones. **`skills/diagnose`**: circuit-breaker de 3 hipótesis (≥3 arreglos fallidos = problema de arquitectura) + instrumentación por capas. **`skills/swarm-orchestration`**: patrón subagent-driven secuencial (doble review + estados). **`skills/handoff`**: vocabulario de estados.
- **Regla CSO** en `CONTRIBUTING.md` (la `description` dice solo *cuándo*, no el workflow) aplicada a las descriptions de `swarm-orchestration`, `release` y `migration`.

## [1.1.0] - 2026-06-03

### Added
- **Estándar de completitud (no negociable)** en los 14 agentes: prohíbe soluciones intermedias o de baja calidad, parches, `TODO`/stubs/`not implemented`/mocks que sustituyan lógica real y atajos "para después"; exige un flujo completo de extremo a extremo y detenerse y avisar cuando no se pueda completar bien. Cada agente incluye su definición de "completo" en su dominio (especialización).
- **Sección 8 "Completitud (no negociable)"** en `CLAUDE.base.md`: misma regla a nivel de baseline universal, heredada por el hilo principal y todos los overlays de stack.

## [1.0.1] - 2026-06-03

Correcciones de robustez en el instalador, los hooks y la statusline. Sin cambios de comportamiento para el usuario.

### Fixed
- **Guard `rm -rf`**: ahora también bloquea `rm -rf /*` (antes solo `/`, `~`, `$HOME` seguidos de espacio/`/`/fin).
- **Detección de stack**: eliminada cláusula muerta en React Native (`app.json && deps["react-native"]`, redundante por precedencia). La detección se mantiene por `react-native`/`expo`.
- **Statusline**: el contador de memoria (🧠) se resuelve relativo al helper (`.claude/memory/`) en vez de al `cwd`, así no marca 0 al trabajar desde un subdirectorio.
- **`--dry-run`**: `CLAUDE.project.md` y `CLAUDE.md` se rotulan con prefijo `(dry-run)` y el preview refleja el import real `@CLAUDE.project.md` (antes simulaba escrituras como reales y omitía el import).

### Changed
- **`settings.json`**: eliminada la clave no-estándar `claudeFlow` (no la lee ningún consumidor; la config viva de claude-flow está en `components.json`) y el permiso redundante `Bash(npx @claude-flow*)`. Corregido el wildcard MCP a `mcp__claude-flow__*`. La topología del enjambre sigue documentada en `CLAUDE.base.md` y `env.CLAUDE_FLOW_HOOKS_ENABLED` permanece.

## [1.0.0] - 2026-06-02

Primera versión estable del Dev Starter Kit (arquitectura de archivos reales + instalador).

### Added
- **Instalador** `install.js` (bin `lacasoft-kit`): detecta stack, aplica la capa base, compone
  `CLAUDE.md` (project + base + común + stack), actualiza `.gitignore`, orquesta claude-flow (opcional),
  instala externos curados (opcional) e indica plugins. Flags: `--stack`, `--yes`, `--all`, `--no-flow`,
  `--no-external`, `--dry-run`, `--help`.
- **Capa base** `shared/.claude/`: `CLAUDE.base.md`, `settings.json` (9 hooks + statusLine + claudeFlow),
  helpers funcionales zero-dep (hook-handler, memory, session, router, intelligence, statusline, auto-memory).
- **14 agentes** expertos (español): core (planner, researcher, coder, tester, reviewer) +
  especialistas (backend-developer, security-engineer, api-security-audit, penetration-tester,
  monitoring-specialist, api-architect, ui-designer, seo-specialist, ux-researcher).
- **12 skills**: flujo (tdd, diagnose, grill-me, handoff, swarm-orchestration) + ingeniería
  (ci-cd, performance-profiling, migration, monorepo, release, ship-gate, iac), estas últimas
  destiladas de [alirezarezvani/claude-skills](https://github.com/alirezarezvani/claude-skills) (MIT).
- **Overlays por stack**: backend (nestjs, fastapi, php), frontend (angular, react),
  mobile (react-native, flutter), blockchain (solidity), con `_common` por categoría.
- **Modelo de memoria** por-proyecto en `.claude/memory/` (autogitignoreado) + `CLAUDE.project.md`
  (plantilla de definición del proyecto importada por `CLAUDE.md`).
- **Enjambre híbrido**: orquesta claude-flow si se instala; coordinación nativa si no.
- **components.json**: manifiesto curado de externos (claude-code-templates, plugins, npm) con motivos.
- **scripts/validate.cjs** + CI: validación zero-dep de frontmatter, JSON y sintaxis.

### Notes
- Distribución por `npx github:lacasoft/dev-starter-kit` (privado). `master` debe estar siempre verde.
