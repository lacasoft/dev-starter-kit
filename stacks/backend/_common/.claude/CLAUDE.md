# Categoría: BACKEND — playbook senior (común a todo backend)

## Arquitectura
- Capas explícitas y dependencias hacia el dominio: **Controller/Route → Service (casos de uso) → Repository/Data → Schema/DTO**. El dominio no conoce a la infraestructura (hexagonal/clean).
- Módulos **por dominio** (`/src/modules/<dominio>/`), no por tipo técnico. Bounded contexts con límites claros; comunicación entre contextos por interfaces/eventos, no por acceso directo a sus tablas.
- Lógica de negocio en servicios/dominio, **nunca** en controllers ni en el ORM.
- Aplica las mismas reglas de negocio desde la API, las tareas programadas, los workers y las integraciones. Reutiliza la lógica existente cuando varios flujos ejecuten la misma operación.
- Mantén los cambios dentro del alcance solicitado. Revisa qué consumidores y procesos dependen de un componente compartido antes de modificarlo.

## Patrones de aplicación
- **Repository + Unit of Work** para persistencia; la transacción define el límite de consistencia.
- **Outbox** para publicar eventos de forma fiable junto a la escritura (evita doble escritura inconsistente).
- **Saga / proceso de compensación** para flujos distribuidos de larga duración.
- **CQRS ligero** solo si lecturas y escrituras divergen de verdad; no por moda.
- **Idempotencia** obligatoria en webhooks/jobs/pagos: deduplica por id de evento (clave en store con TTL); reintentos seguros.
- Verifica la autenticidad de los webhooks entrantes según el mecanismo del proveedor. Contempla entregas fuera de orden y registra el resultado del procesamiento.
- Los jobs deben tolerar ejecuciones repetidas y fallos parciales. Registra los fallos definitivos y conserva la información necesaria para reprocesarlos cuando corresponda.
- Marca un mensaje como procesado después de guardar su resultado. Si la entrega se repite, el consumidor debe reconocer que la operación ya se aplicó.
- Define cómo identificar y reprocesar los mensajes que agotaron sus reintentos. Conserva su identificador, tenant y motivo del fallo para que el reproceso sea trazable.

## Datos
- Migraciones versionadas y **reversibles** (cada `up` con su `down`). Jamás alterar el esquema a mano en prod.
- **Transacciones** para operaciones multi-tabla atómicas; define el aislamiento conscientemente (locking optimista por defecto).
- Evita **N+1**: joins/eager selectivo, batching o dataloader. Mide con el log de queries.
- Índices para toda columna en `WHERE`/`JOIN`/`ORDER BY` con volumen. Paginación por **keyset** en listados grandes (no `OFFSET` profundo).
- Guarda los instantes en UTC. Conserva la zona horaria IANA cuando la operación dependa de una hora local, como una reserva o un horario recurrente. Para importes, usa decimales de precisión fija o unidades menores enteras y registra la moneda.
- Configura límites de concurrencia y tiempos máximos para consultas, conexiones y workers. Procesa por lotes las exportaciones y operaciones masivas, y ejecútalas en segundo plano cuando puedan exceder el tiempo de respuesta de la API.
- Si usas caché, define su vigencia, cómo se invalida y qué ocurre si falla. En sistemas multi-tenant, incluye el tenant en la clave cuando el contenido pertenezca a un comercio u organización.

## API
- Contrato explícito: valida el request (DTO/schema) y **tipa** la respuesta. Versiona (`/v1`).
- **Envelope de error consistente**: `{ code, message, details? }`. Nunca filtres stack traces ni internals en prod.
- Paginación, filtrado y orden estandarizados. Documenta con OpenAPI/Swagger.
- Valida parámetros de ruta, filtros, cuerpo de la solicitud, encabezados y archivos según corresponda. Define qué campos acepta cada operación y qué campos devuelve.
- Usa un orden estable para paginar, de modo que un registro no se repita ni se pierda entre páginas.

## Seguridad
- AuthN (quién) y AuthZ (qué) separadas y testeadas; deniega por defecto.
- Rate limiting en auth, pagos y export. `getOrThrow` para env vars al boot (fail-fast).
- Validación en todos los boundaries; nunca confíes en datos externos. Comparaciones de credenciales timing-safe.
- Verifica identidad, permisos y acceso al registro en cada operación protegida. Incluye consultas por ID, búsquedas, escrituras y exportaciones. [OWASP API Security Top 10](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/)
- En sistemas multi-tenant, valida la pertenencia del usuario al comercio u organización antes de aplicar ese contexto. Usa ese alcance también en cachés, archivos, jobs y webhooks. Define explícitamente qué operaciones administrativas pueden abarcar varios tenants.
- Aplica límites de solicitudes según el flujo. Considera el usuario, la IP, el tenant o la clave de integración, según corresponda. Limita también el tamaño de las solicitudes, los archivos y las exportaciones.

## Observabilidad y resiliencia
- Logging estructurado (JSON) con correlación de request. **Nunca** loguees secretos ni PII.
- Health/readiness checks y métricas en endpoints críticos.
- Timeouts, reintentos con backoff y **circuit breaker** en llamadas a terceros.

## Despliegues y recuperación
- Si el despliegue es gradual, verifica que la versión anterior y la nueva puedan convivir con el esquema de datos y los mensajes en tránsito. Aplica los cambios incompatibles en etapas.
- Define cómo recuperar el servicio si falla una migración o un despliegue. Antes de un cambio irreversible sobre datos, verifica que exista un respaldo recuperable y que el procedimiento de restauración se haya probado.
- Al detener una instancia, deja de aceptar trabajo nuevo y permite que termine el trabajo en curso dentro de un tiempo límite. Los trabajos interrumpidos deben poder retomarse o reintentarse sin duplicar efectos.

## Ciclo de vida de los datos
- Define cuánto tiempo se conservan los datos y qué procesos dependen de ellos.
- Restringe la modificación de movimientos que deban conservar historial, como pagos o ajustes de saldo. Cuando corresponda, registra las correcciones como movimientos nuevos vinculados al original.
- Usa datos sintéticos o anonimizados en desarrollo y pruebas. Mantén separados por ambiente las bases de datos, colas, archivos y destinos de integraciones externas.

## Verificación antes de entregar
- Verifica el cambio desde su punto de entrada real, ya sea un endpoint, un webhook o un job. Cubre el caso esperado y los fallos relevantes para la operación.
- Cuando el cambio afecte cupo, importes o integraciones, verifica también reintentos, concurrencia o fallos parciales, según corresponda.
- Indica qué quedó pendiente para el despliegue: cambios de API, migraciones y variables de entorno.

## Agentes/skills recomendados (los instala el kit)
Agentes: `database-architect`, `backend-developer`, `reviewer`, `tester`. Skills: `clean-code`, `owasp-review`, `migration`, `architecture-tests`.
