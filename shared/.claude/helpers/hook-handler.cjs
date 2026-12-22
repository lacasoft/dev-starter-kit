#!/usr/bin/env node
/**
 * Entry-point único de hooks. Claude Code pasa el payload del hook como JSON por STDIN.
 * Acciones (1ª arg): pre-bash, pre-edit, pre-read, post-edit, session-start, memory-only.
 * Una acción desconocida (p. ej. de un settings.json antiguo) no hace nada y sale con 0.
 *
 * Diseño: solo interviene en casos explícitos. Con exit 2, los destructivos clásicos
 * (rm -rf /, push --force a rama protegida). Con JSON permissionDecision "deny", los secretos
 * en ediciones y los comandos que violan la baseline §6.1 (curl|sh, sudo, install global,
 * publish, rutas del sistema, ~/.ssh, --no-verify). Con "ask", lo que mete código de terceros
 * nuevo (dependencias, npx, componentes de claude-code-templates): lo confirma la persona.
 * Nunca falla la sesión por un error interno (el resto sale con exit 0).
 */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const action = process.argv[2] || "";
// Raíz del proyecto: la que da Claude Code o, si no, la deducida de .claude/helpers/.
const ROOT = process.env.CLAUDE_PROJECT_DIR || path.resolve(__dirname, "..", "..");

function readPayload() {
  try {
    const raw = fs.readFileSync(0, "utf8");
    return raw.trim() ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

// Escaneo de secretos en contenido recién escrito. En pre-edit, un acierto BLOQUEA la
// herramienta con permissionDecision "deny" (el modelo recibe el motivo).
// Catálogo por proveedor + allowlist de falsos positivos, destilado de Cyber Neo
// (github.com/Hainrixz/cyber-neo, MIT). Pares [nombre, regex].
const SECRET_PATTERNS = [
  ["AWS Access Key", /\bAKIA[0-9A-Z]{16}\b/],
  ["AWS Secret Key", /aws_secret_access_key\s*[=:]\s*['"]?[A-Za-z0-9/+=]{40}['"]?/i],
  ["GCP API Key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["GCP Service Account", /"type"\s*:\s*"service_account"/],
  ["Azure Connection String", /AccountName=[^;]+;AccountKey=[A-Za-z0-9+/=]{88}/i],
  ["GitHub Token", /\bgh[posru]_[A-Za-z0-9_]{36,}\b/],
  ["GitHub Fine-Grained PAT", /\bgithub_pat_[A-Za-z0-9_]{22,}\b/],
  ["GitLab PAT", /\bglpat-[A-Za-z0-9_-]{20}\b/],
  ["Slack Token", /\bxox[baprs]-[A-Za-z0-9-]{10,}/],
  ["Slack Webhook", /https:\/\/hooks\.slack\.com\/services\/T[A-Z0-9]{8,}\/B[A-Z0-9]{8,}\/[A-Za-z0-9]{24}/],
  ["Stripe Secret Key", /\b[rs]k_live_[0-9a-zA-Z]{24,}\b/],
  ["SendGrid API Key", /\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}\b/],
  ["Twilio API Key", /\bSK[0-9a-fA-F]{32}\b/],
  ["Shopify Token", /\bshp(?:at|ss|ca|pa)_[a-fA-F0-9]{32}\b/],
  ["npm Token", /\bnpm_[A-Za-z0-9]{36}\b/],
  ["PyPI Token", /\bpypi-[A-Za-z0-9_-]{16,}/],
  ["OpenAI Key", /\bsk-(?:proj-)?[A-Za-z0-9]{20}T3BlbkFJ[A-Za-z0-9]{20,}/],
  ["OpenAI Project Key", /\bsk-proj-[A-Za-z0-9_-]{40,}/],
  ["Anthropic Key", /\bsk-ant-[A-Za-z0-9_-]{40,}/],
  ["Google OAuth Token", /\bya29\.[A-Za-z0-9_-]{20,}/],
  ["PostgreSQL URL", /postgres(?:ql)?:\/\/[^\s'"]+:[^\s'"]+@[^\s'"]+/],
  ["MySQL URL", /mysql:\/\/[^\s'"]+:[^\s'"]+@[^\s'"]+/],
  ["MongoDB URL", /mongodb(?:\+srv)?:\/\/[^\s'"]+:[^\s'"]+@[^\s'"]+/],
  ["Redis URL", /redis:\/\/[^\s'"]*:[^\s'"]+@[^\s'"]+/],
  ["Private Key", /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY(?: BLOCK)?-----/],
  ["JWT", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["Bearer Token", /authorization['"]?\s*[=:]\s*['"]?Bearer\s+[A-Za-z0-9_.-]{20,}/i],
  ["Hardcoded Password", /(?:password|passwd|pwd)\s*[=:]\s*['"][^'"]{8,}['"]/i],
  ["Hardcoded Secret", /(?:secret|secret[_-]?key)\s*[=:]\s*['"][^'"]{8,}['"]/i],
  ["Hardcoded API Key", /(?:api[_-]?key|apikey)\s*[=:]\s*['"][^'"]{8,}['"]/i],
  ["Hardcoded Token", /(?:access[_-]?token|auth[_-]?token)\s*[=:]\s*['"][^'"]{8,}['"]/i],
];

// Falsos positivos comunes: placeholders, claves de test, interpolaciones.
const SECRET_ALLOWLIST = [
  /(?:your|my|example|fake|dummy|placeholder|sample|changeme|redacted|insert|replace)[_-]/i,
  /x{3,}|<your|\$\{|\{\{/i,
  /\bsk_test_|\bpk_test_/,
  /example\.(?:com|org|net)/i,
];

function scanSecrets(text) {
  if (!text) return null;
  for (const line of String(text).split(/\r?\n/)) {
    if (line.length > 2000) continue; // saltar líneas minificadas/binarias
    if (SECRET_ALLOWLIST.some((rx) => rx.test(line))) continue; // placeholder/test → ignora
    for (const [name, re] of SECRET_PATTERNS) if (re.test(line)) return name;
  }
  return null;
}

function run(cmd, opts = {}) {
  try {
    execSync(cmd, { stdio: "ignore", timeout: 12000, ...opts });
    return true;
  } catch (_) {
    return false;
  }
}

// Salida JSON de PreToolUse: deny BLOQUEA y el modelo recibe el motivo;
// addContext inyecta una nota al modelo sin bloquear. (exit 0 + stderr es invisible al modelo.)
function denyPreTool(reason) {
  process.stdout.write(
    JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } })
  );
  process.exit(0);
}
function askPreTool(reason) {
  process.stdout.write(
    JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: reason } })
  );
  process.exit(0);
}
function addContext(text) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: text } }));
}

// --- Cadena de suministro y comandos peligrosos (baseline §6.1) ---
// "^|[;&|]" ancla al inicio de un comando real: evita que la bandera `--rm` de
// `docker run --rm` se confunda con el comando `rm`.
const C = "(?:^|[;&|]\\s*)(?:sudo\\s+)?";
const BASH_DENY = [
  [/\b(?:curl|wget)\b[^\n;]*\|\s*(?:sudo\s+)?(?:ba|z|k|da)?sh\b/i, "ejecuta código descargado de internet directamente en la shell"],
  [new RegExp(`${C}sudo\\b`), "eleva privilegios con sudo: un agente toca el proyecto, no el sistema"],
  [/\b(?:npm|pnpm|yarn|bun)\s+(?:install|add|i)\b[^\n;]*\s(?:-g|--global)\b/i, "instala en global: modifica el sistema, no el proyecto"],
  [/\b(?:npm|pnpm|yarn)\s+publish\b/i, "publica un paquete: acción externa e irreversible, la hace una persona"],
  [/\bpip3?\s+install\b[^\n;]*--break-system-packages\b/i, "rompe los paquetes de Python del sistema"],
  [new RegExp(`${C}mkfs(?:\\.|\\s)`, "i"), "formatea un dispositivo"],
  [/\bdd\b[^\n;]*\bof=\/dev\//i, "escribe directamente sobre un dispositivo de bloque"],
  [/>\s*\/dev\/(?:sd|nvme|hd)/i, "escribe directamente sobre un disco"],
  [/:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/, "es una fork bomb"],
  [new RegExp(`${C}chmod\\s+(?:-[a-zA-Z]+\\s+)*777\\b`), "abre permisos a todo el mundo (chmod 777)"],
  [new RegExp(`${C}(?:rm|mv|chown|chmod)\\s[^\\n;]*\\s/(?:etc|usr|bin|sbin|boot|lib|var|System)(?:/|\\s|$)`), "modifica rutas críticas del sistema"],
  [/\b(?:cat|cp|scp|tar|curl|base64)\b[^\n;]*(?:~|\$HOME)\/\.(?:ssh|aws|gnupg)\b/, "lee o copia credenciales del usuario (~/.ssh, ~/.aws, ~/.gnupg)"],
  [/\bgit\s+(?:commit|push)\b[^\n;]*--no-verify\b/, "salta los hooks de calidad y el escáner de secretos (--no-verify)"],
  [/^(?!\s*node\s+\.claude\/helpers\/loop\.cjs\b).*\.claude\/loop\/state\.json/, "toca el estado del ciclo (.claude/loop/state.json), que solo escribe loop.cjs: el verificador no se negocia; usa loop.cjs status o stop"],
  [/\bloop\.cjs\s+(?:approve|reject)\b/, "aprueba o rechaza el cierre del ciclo: lo decide la persona en su terminal, no el agente que hizo el trabajo"],
];

// Archivos de entorno, en tres grupos:
//  - de la persona (.env, .env.production, .envrc…): el agente no los lee, no los edita ni los crea;
//  - locales (.env.local, .env.development.local…): son del agente. Los crea, los edita, los lee y
//    los usa para correr y probar. Están en .gitignore y nunca se suben;
//  - ejemplos (.example, .sample, .template): documentan las variables sin valores, versionados.
const isLocalEnvFile = (p) => /^\.env(\.[\w-]+)?\.local$/.test(path.basename(p));
const isRealEnvFile = (p) => /^\.env(rc|\..+)?$/.test(path.basename(p)) && !/\.(example|sample|template)$/.test(p) && !isLocalEnvFile(p);
// Comandos que vuelcan o cargan el contenido de un archivo. Leer un .env real desde la shell
// esquivaría el hook pre-read: `grep DB_PASSWORD .env` devolvía el secreto al modelo.
const ENV_READERS = new Set(["cat", "tac", "nl", "less", "more", "head", "tail", "grep", "egrep", "fgrep", "rg", "ag", "awk", "gawk", "sed", "cut", "sort", "uniq", "strings", "xxd", "od", "hexdump", "base64", "bat", "batcat", "source", ".", "diff", "comm", "paste", "jq", "yq"]);
function readsRealEnv(cmd) {
  for (const segment of cmd.split(/&&|\|\||;|\||\n/)) {
    const words = segment.trim().split(/\s+/).filter(Boolean);
    while (words.length && /^[A-Za-z_]\w*=/.test(words[0])) words.shift(); // VAR=valor delante del comando
    if (words[0] === "sudo") words.shift();
    const reader = ENV_READERS.has(words[0]);
    for (let i = 1; i < words.length; i++) {
      const redir = words[i].startsWith("<") || words[i - 1] === "<";
      const file = words[i].replace(/^<+/, "").replace(/^['"]|['"]$/g, "");
      if (file && isRealEnvFile(file) && (reader || redir)) return file;
    }
  }
  return null;
}

// Escribir sobre un .env de la persona desde la shell (redirección, tee, cp/mv, sed -i, touch, rm)
// esquivaría el hook pre-edit. Las variables del agente van en .env.local.
const ENV_WRITERS = new Set(["cp", "mv", "install", "ln", "touch", "truncate", "rm", "tee"]);
function writesRealEnv(cmd) {
  for (const segment of cmd.split(/&&|\|\||;|\||\n/)) {
    for (const m of segment.matchAll(/(?:^|[^<>&\d])>{1,2}\s*([^\s;&|<>]+)/g)) {
      const file = m[1].replace(/^['"]|['"]$/g, "");
      if (isRealEnvFile(file)) return file;
    }
    const words = segment.trim().split(/\s+/).filter(Boolean);
    while (words.length && /^[A-Za-z_]\w*=/.test(words[0])) words.shift();
    if (words[0] === "sudo") words.shift();
    const args = words.slice(1).filter((w) => !w.startsWith("-")).map((w) => w.replace(/^['"]|['"]$/g, ""));
    const inPlace = ["sed", "perl"].includes(words[0]) && words.some((w) => /^-i/.test(w) || /^-\w*i/.test(w));
    if (ENV_WRITERS.has(words[0]) || inPlace) {
      // cp/mv/install/ln escriben en el último argumento; el resto, en cualquiera.
      const targets = ["cp", "mv", "install", "ln"].includes(words[0]) ? args.slice(-1) : args;
      const hit = targets.find(isRealEnvFile);
      if (hit) return hit;
    }
  }
  return null;
}
// Ningún archivo de entorno con valores se sube: ni el de la persona ni el local.
function addsEnvToGit(cmd) {
  for (const segment of cmd.split(/&&|\|\||;|\||\n/)) {
    const words = segment.trim().split(/\s+/).filter(Boolean);
    if (words[0] !== "git" || words[1] !== "add") continue;
    const hit = words.slice(2).find((w) => isRealEnvFile(w) || isLocalEnvFile(w));
    if (hit) return hit;
  }
  return null;
}

// Paquetes que un comando de instalación añadiría. null = no es una instalación;
// [] = instala desde el lockfile/manifiesto del propio repo (seguro, no se pregunta).
const INSTALL_RE = /(?:^|[;&|]\s*)(?:npm|pnpm|yarn|bun|pip3?|uv|composer|gem|cargo|go)\s+(?:install|add|require|get|i)\b([^\n;&|]*)/i;
function newPackages(cmd) {
  const m = cmd.match(INSTALL_RE);
  if (!m) return null;
  const tokens = m[1].trim().split(/\s+/);
  const pkgs = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!t) continue;
    if (t.startsWith("-")) {
      if (/^(-r|--requirement|-c|--constraint|-f|--find-links)$/.test(t)) i++; // la bandera consume su valor
      continue;
    }
    if (/\.(txt|json|toml|lock|cfg)$/i.test(t)) continue; // instala desde un manifiesto del repo
    pkgs.push(t);
  }
  return pkgs;
}

// CLAUDE.project.md "vacío": no existe, o quitando comentarios HTML, títulos y líneas en blanco
// quedan menos de 3 líneas (la plantilla recién creada no tiene ninguna: solo comentarios y títulos).
function projectDefinitionIsEmpty(file) {
  let txt;
  try {
    txt = fs.readFileSync(file, "utf8");
  } catch (_) {
    return true;
  }
  const contenido = txt
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  return contenido.length < 3;
}

// Diseño de origen que enlazó `install.js --design`: ruta en el manifiesto, estado en su front matter.
// `newer` dice qué cambió respecto de la línea "Diseño de origen" de CLAUDE.project.md.
function linkedDesign() {
  let rel;
  try {
    rel = JSON.parse(fs.readFileSync(path.join(ROOT, ".claude", ".kit-manifest.json"), "utf8")).design;
  } catch (_) {
    return null;
  }
  if (!rel) return null;
  const abs = path.resolve(ROOT, rel);
  let txt;
  try {
    txt = fs.readFileSync(abs, "utf8");
  } catch (_) {
    return { rel, abs, missing: true };
  }
  const fm = (k) => ((txt.match(/^---\n([\s\S]*?)\n---/) || [])[1] || "").match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, "m"))?.[1] || "";
  const closed = /^(cerrado|closed|vigente|aprobado|approved|final)$/i.test(fm("status"));
  const version = fm("version");
  const updated = fm("updated");
  const estado = closed ? `cerrado${version ? ` v${version}` : ""}` : fm("status") || "sin estado";
  let newer = null;
  try {
    const origen = (fs.readFileSync(path.join(ROOT, "CLAUDE.project.md"), "utf8").match(/Diseño de origen:[^\n]*/) || [])[0] || "";
    const fecha = (origen.match(/(\d{4}-\d{2}-\d{2})/) || [])[1];
    const ver = (origen.match(/\bv(\d+\.\d+)/) || [])[1];
    if (version && ver && version !== ver) newer = `v${ver} → v${version}`;
    else if (updated && fecha && updated > fecha) newer = `${fecha} → ${updated}`;
  } catch (_) {}
  return { rel, abs, closed, estado, newer };
}

// *.kit-new pendientes bajo .claude/ (acotado: esto corre al abrir cada sesión).
function findKitNew(dir, out = [], budget = { n: 500 }) {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (_) {
    return out;
  }
  for (const e of entries) {
    if (budget.n-- <= 0 || out.length >= 20) break;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) findKitNew(p, out, budget);
    else if (e.name.endsWith(".kit-new")) out.push(path.relative(ROOT, p));
  }
  return out;
}

const CHECKLIST =
  "Valida antes de aceptar (baseline §6.1): 1) nombre exacto, ¿typosquat? 2) publisher oficial y mantenimiento vivo " +
  "3) versión pineada, nunca @latest/@alpha 4) publicada hace 7+ días (salvo fix de seguridad) 5) scripts pre/postinstall " +
  "6) ¿algo del repo ya lo cubre? 7) gratis, sin API key ni cuenta de terceros, y con licencia open source (no propietaria ni modificada)";

// Ejecutores que descargan y corren un paquete en un solo paso, como `npx`.
const REMOTE_RUNNERS = [
  [/(?:^|[;&|]\s*)npx\s/, /--no-install\b/],
  [/(?:^|[;&|]\s*)(?:pnpm|yarn)\s+dlx\s/, null],
  [/(?:^|[;&|]\s*)(?:bunx|bun\s+x)\s/, null],
  [/(?:^|[;&|]\s*)uvx\s/, null],
  [/(?:^|[;&|]\s*)pipx\s+run\s/, null],
];

const payload = readPayload();
const toolInput = payload.tool_input || {};

switch (action) {
  case "pre-bash": {
    // `FOO=1 npx …` y `env FOO=1 npm install …` corren lo mismo que sin la variable: se quitan las
    // asignaciones del inicio de cada comando para que los patrones anclados al comando las vean.
    const cmd = (toolInput.command || "").replace(
      /(^|[;&|]\s*)(?:env\s+)?(?:[A-Za-z_]\w*=(?:"[^"]*"|'[^']*'|[^\s;&|]*)\s+)+/g,
      "$1"
    );
    const esRmRf = /\brm\s+-[a-z]*r[a-z]*f|\brm\s+-[a-z]*f[a-z]*r/i.test(cmd);
    const sobreRaiz = /\s(\/|~|\$HOME)(\s|\/|\*|$)/.test(cmd);
    if (esRmRf && sobreRaiz) {
      console.error("❌ Bloqueado: rm -rf sobre / o $HOME. Revisa el comando.");
      process.exit(2);
    }
    if (/\bgit\s+push\b.*\s(--force|-f)\b/.test(cmd) && /\b(main|master|develop)\b/.test(cmd)) {
      console.error("❌ Bloqueado: push --force a rama protegida. Usa --force-with-lease y confirma.");
      process.exit(2);
    }

    // Cadena de suministro: lo destructivo/irreversible se deniega...
    for (const [re, motivo] of BASH_DENY) {
      if (re.test(cmd)) {
        denyPreTool(
          `Bloqueado por la baseline §6.1: el comando ${motivo}. Si de verdad hace falta, lo corre la persona a mano tras revisarlo; no busques una variante que esquive el hook.`
        );
      }
    }

    const env = readsRealEnv(cmd);
    if (env) {
      denyPreTool(
        `Lectura bloqueada: el comando lee ${env}, que es de la persona. Usa .env.example para conocer las variables y .env.local para las tuyas: ese sí lo puedes leer, editar y usar.`
      );
    }
    const envWrite = writesRealEnv(cmd);
    if (envWrite) {
      denyPreTool(`${envWrite} es de la persona: no se escribe, no se crea ni se borra. Pon tus variables en .env.local (p. ej. cp .env.example .env.local), que está en .gitignore y sí es tuyo.`);
    }
    const envAdd = addsEnvToGit(cmd);
    if (envAdd) {
      denyPreTool(`${envAdd} no se sube al repositorio: tiene valores reales. Versiona solo .env.example con los nombres de las variables.`);
    }

    // ...y meter código de terceros nuevo se confirma con la persona.
    const pkgs = newPackages(cmd);
    if (pkgs && pkgs.length) {
      const flotantes = pkgs.filter((p) => /@(latest|alpha|beta|next|canary)$/i.test(p) || !/.@[\w.-]+$/.test(p));
      askPreTool(
        `Instalación de terceros: ${pkgs.join(", ")}.` +
          (flotantes.length ? ` ⚠️ Sin versión exacta: ${flotantes.join(", ")}.` : "") +
          ` ${CHECKLIST}`
      );
    }
    // npx y similares ejecutan código remoto; `npx --no-install` solo corre binarios ya presentes en el repo.
    for (const [re, salvo] of REMOTE_RUNNERS) {
      if (re.test(cmd) && !(salvo && salvo.test(cmd))) {
        askPreTool(`El comando descarga y ejecuta un paquete de internet en un solo paso. ${CHECKLIST}`);
      }
    }
    if (/claude-code-templates[^\n;]*--(?:agent|skill|command|mcp)\b/i.test(cmd)) {
      askPreTool(`Instala un componente externo dentro de .claude/ (correrá con tus permisos). ${CHECKLIST}`);
    }
    // Un servidor MCP es código de terceros que el agente invoca con tus permisos (ASI04).
    if (/(?:^|[;&|]\s*)claude\s+mcp\s+add(?:-json)?\b/.test(cmd)) {
      askPreTool(`Registra un servidor MCP: código de terceros que correrá con tus permisos. ${CHECKLIST}`);
    }
    break;
  }

  case "pre-edit": {
    const file = toolInput.file_path || "";
    // Recolecta TODO el contenido a escribir: Write(content), Edit(new_string), MultiEdit(edits[].new_string).
    const parts = [];
    if (toolInput.content) parts.push(toolInput.content);
    if (toolInput.new_string) parts.push(toolInput.new_string);
    if (Array.isArray(toolInput.edits)) for (const e of toolInput.edits) if (e && e.new_string) parts.push(e.new_string);
    // .env de la persona: no se edita. .env.local es el lugar de las claves reales del agente: el
    // escáner de secretos no aplica ahí (no se versiona).
    if (isRealEnvFile(file)) {
      denyPreTool(`${path.basename(file)} es de la persona: no se edita ni se crea. Pon tus variables en .env.local (o .env.<entorno>.local), que está en .gitignore y es tuyo: créalo, edítalo y úsalo.`);
    }
    const localEnv = isLocalEnvFile(file);
    const hit = localEnv ? null : scanSecrets(parts.join("\n"));
    if (hit) {
      // Bloquea Y el modelo recibe el motivo (no un aviso invisible).
      denyPreTool(
        `Posible secreto (${hit}) en el contenido a escribir${file ? ` en ${file}` : ""}. No hardcodees secretos: usa variables de entorno / secret manager. Si es un placeholder/ejemplo, hazlo evidente (p.ej. prefijo your_/example_).`
      );
    }
    if (/(^|\/)\.claude\/loop\/state\.json$/.test(file)) {
      denyPreTool("El estado del ciclo (.claude/loop/state.json) solo lo escribe loop.cjs: ni el verificador ni el contador de turnos se editan a mano. Usa `node .claude/helpers/loop.cjs status` o `stop`.");
    }
    if (localEnv) {
      addContext(`${path.basename(file)} es tu archivo local: úsalo para correr y probar. Está en .gitignore y nunca se sube; no copies sus valores a archivos versionados. Si agregas una variable nueva, agrega su nombre (sin valor) a .env.example.`);
    } else if (/(^|\/)\.env\./.test(file)) {
      addContext(`Editando un archivo de entorno de ejemplo (${path.basename(file)}): solo nombres y placeholders, nunca valores reales (esos van en .env.local).`);
    }
    break;
  }

  case "pre-read": {
    // Archivos de entorno de la persona: nunca se leen. Los locales (.env.local) son del agente y los ejemplos sí, porque son la documentación
    // versionada de las variables (y la skill project-context los necesita). Va en un hook y no
    // en permissions.deny porque las reglas de permisos no admiten excepciones: Read(./.env.*)
    // bloqueaba también .env.example.
    const base = path.basename(toolInput.file_path || "");
    if (isRealEnvFile(toolInput.file_path || "")) {
      denyPreTool(
        `Lectura bloqueada: ${base} es de la persona. Usa .env.example para conocer las variables y .env.local para las tuyas: ese sí lo puedes leer, editar y usar.`
      );
    }
    break;
  }

  case "post-edit": {
    const file = toolInput.file_path;
    if (!file || !fs.existsSync(file)) break;
    const ext = path.extname(file);
    // Formateo + lint best-effort, nunca bloquea.
    if (/\.(js|jsx|ts|tsx|css|scss|html|json|md|yml|yaml)$/.test(ext)) {
      run(`npx --no-install prettier --write ${JSON.stringify(file)}`);
      run(`npx --no-install eslint --fix ${JSON.stringify(file)}`);
    } else if (ext === ".py") {
      run(`black -q ${JSON.stringify(file)}`) || run(`ruff format ${JSON.stringify(file)}`);
    } else if (ext === ".go") {
      run(`gofmt -w ${JSON.stringify(file)}`);
    } else if (ext === ".php") {
      run(`php-cs-fixer fix ${JSON.stringify(file)} --quiet`);
    }
    break;
  }

  case "session-start": {
    // Lo que se imprime aquí entra como contexto de la sesión: solo avisos accionables, en una
    // línea cada uno. Tras una compactación no se repiten (ya estaban en el contexto resumido).
    if (payload.source === "compact") break;
    const avisos = [];
    // Dentro de Pi Agent (que marca a sus procesos con PI_CODING_AGENT=true) las skills son /skill:<nombre>.
    const skill = (n) => (process.env.PI_CODING_AGENT === "true" ? `/skill:${n}` : `/${n}`);
    const vacio = projectDefinitionIsEmpty(path.join(ROOT, "CLAUDE.project.md"));
    const design = linkedDesign();
    if (design && design.missing) {
      avisos.push(`El diseño de origen (${design.rel}) no está en esa ruta: si se movió, reinstala con --design <ruta nueva>.`);
    }
    if (design && !design.missing && vacio) {
      // El proyecto nace de un diseño (system-design-kit, /start-project): importarlo es lo primero.
      avisos.push(
        `Este proyecto nace del diseño ${design.abs} (${design.estado}). Antes de cualquier otra tarea, y sin esperar a que te lo pidan, ` +
          `corre ${skill("project-context")} ${design.abs}: lleva requisitos, límites y fallas a CLAUDE.project.md y crea un ADR por decisión. ` +
          `Ya tienes acceso de lectura a esa carpeta.${design.closed ? "" : " El diseño sigue en borrador: lo que tenga abierto va a Pendiente de confirmar."}`
      );
    } else if (vacio) {
      avisos.push(`CLAUDE.project.md falta o sigue siendo la plantilla: sin él solo conoces reglas genéricas. Propón correr ${skill("project-context")} para rellenarlo con el contexto real del repo.`);
    } else if (design && !design.missing && design.newer) {
      avisos.push(`El diseño de origen cambió desde la última importación (${design.newer}). Propón reimportarlo con ${skill("project-context")} ${design.abs}: actualiza solo lo que vino del diseño.`);
    }
    const pendientes = findKitNew(path.join(ROOT, ".claude"));
    if (pendientes.length) {
      avisos.push(`Hay ${pendientes.length} archivo(s) *.kit-new de la última actualización del kit sin revisar (p. ej. ${pendientes[0]}).`);
    }
    if (avisos.length) process.stdout.write(avisos.map((a) => `📌 ${a}`).join("\n") + "\n");
    break;
  }

  case "memory-only": {
    // Para agentes de solo lectura con memoria persistente: Claude Code les habilita Write/Edit
    // para que cuiden su memoria, y este guard impide que los usen en cualquier otro sitio.
    const file = toolInput.file_path ? path.resolve(ROOT, toolInput.file_path) : "";
    const memRoots = [".claude/agent-memory", ".claude/agent-memory-local"].map((d) => path.join(ROOT, d) + path.sep);
    if (!memRoots.some((m) => file.startsWith(m))) {
      denyPreTool(
        `Este agente es de solo lectura: solo puede escribir en su memoria (.claude/agent-memory/<agente>/). ${file ? `Intentó escribir en ${path.relative(ROOT, file)}.` : ""} Devuelve el cambio propuesto como texto para que lo aplique quien te invocó.`
      );
    }
    break;
  }

  default:
    break;
}

process.exit(0);
