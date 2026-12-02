---
name: modern-web-guidance
description: Úsalo PRIMERO al escribir o cambiar HTML, CSS o JS del cliente (diálogos, popovers, tablas, formularios, autocompletado, validación, modo oscuro, animaciones, accesibilidad, Core Web Vitals, imágenes, sanitización, passkeys, fechas y zonas horarias en el navegador). Consulta las guías de Google Chrome sobre la plataforma web actual. No es para backend, infraestructura ni tooling.
---

# Modern Web Guidance: la plataforma web actual antes que la memoria

Las APIs de la web cambian más rápido que lo que el modelo recuerda: un `<dialog>` nativo, `popover`, *container queries* o `content-visibility` resuelven hoy lo que antes pedía una librería. Esta skill consulta el catálogo de guías de Google Chrome (paquete npm `modern-web-guidance`, Apache-2.0) antes de escribir la solución.

## Cómo correr la herramienta

Siempre con la versión fijada y la telemetría apagada. Sin `DISABLE_TELEMETRY=1`, la herramienta envía a Google las consultas que generas, y esas consultas pueden describir el proyecto.

1. Si el proyecto tiene `node_modules/modern-web-guidance`, úsala sin descargar nada:
   ```sh
   DISABLE_TELEMETRY=1 npx --no-install modern-web-guidance search "<consulta>"
   ```
2. Si no está y el proyecto tiene `package.json`, propón instalarla una vez como dependencia de desarrollo, con la checklist de §6.1 de `CLAUDE.md` (en la raíz del proyecto). Después usa el paso 1:
   ```sh
   npm install --save-dev --save-exact modern-web-guidance@1.0.2
   ```
3. Si no hay `package.json` o la persona no quiere instalarla, córrela sin instalar. El hook pide confirmación en cada llamada:
   ```sh
   DISABLE_TELEMETRY=1 npx -y modern-web-guidance@1.0.2 search "<consulta>"
   ```

Nunca uses `@latest`, `update` ni `install` de la herramienta: cambian la versión o las skills del proyecto sin pasar por la revisión.

## Proceso

1. **Busca** con una consulta de 2 a 5 palabras en inglés que nombre una sola capacidad de la plataforma, sin framework ni nombres del proyecto. Ejemplos: `"confirmation modal dialog"`, `"responsive data table"`, `"phone number input"`. Si el pedido no nombra el control ("confirmar antes de borrar", "elegir una fecha"), busca el control que implica (`"confirm dialog"`, `"date picker input"`). Una tarea con varias capacidades lleva varias búsquedas.
2. **Elige** por la descripción de cada resultado. Si nada sirve, reformula una vez con el sustantivo del componente (`dialog`, `popover`, `table`, `form`). Si sigue sin haber guía, sigue sin ella.
3. **Recupera** las guías que aplican, más la guía general de la disciplina (`html`, `css`, `js`, `forms`, `accessibility`, `performance` o `security`) cuando corresponda:
   ```sh
   DISABLE_TELEMETRY=1 npx --no-install modern-web-guidance retrieve "<id>,<id>"
   ```
   Si la salida se guarda en un archivo temporal por su tamaño, léelo completo.
4. **Adapta** al framework del proyecto sin perder la capacidad moderna: IDs únicos por instancia (`useId()` o equivalente), `showModal()` por referencia, `window` protegido en SSR y polyfills con `import()` dinámico en el cliente.
5. **Verifica** contra la guía antes de terminar y menciona en una línea que te basaste en Modern Web Guidance.

## Soporte de navegadores

Las guías dan por seguras las funciones *Baseline Widely available*. Para las demás, aplica el respaldo (*fallback*) que indica la guía, salvo que `CLAUDE.project.md` defina otra política de navegadores. Si el proyecto apunta a un entorno restringido (Electron, Tauri, navegadores viejos), propón escribir esa política en `CLAUDE.project.md`.

## Modernizar un proyecto existente

Solo si la persona pide una auditoría general sin un componente concreto:

```sh
DISABLE_TELEMETRY=1 npx --no-install modern-web-guidance legacy-scan <ruta> --json
```

Revisa cada hallazgo contra sus criterios `keepWhen`/`dropWhen`, descarta los falsos positivos (respaldos, código de terceros) y reporta antes de editar. El escaneo cubre una parte del catálogo, no todo.

> Basada en `modern-web-guidance` de github.com/GoogleChrome/modern-web-guidance (Apache-2.0), reescrita en español con versión fijada y telemetría apagada. Coordina con `frontend-developer`, `ui-designer` y `performance-profiling`.
