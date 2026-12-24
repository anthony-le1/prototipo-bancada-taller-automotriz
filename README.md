# Bancada

Sistema web para talleres: **sitio público con diagnóstico orientativo**, **panel del taller** (órdenes, bahías, inspección, cotizador y repuestos) y **agente de WhatsApp**.

**Estado:** prototipo visual terminado · sistema en diseño, todavía sin construir · **Actualizado:** 2026-12-24

![Portada de Bancada](docs/portada.jpg)

**Stack:** Next.js (App Router) · TypeScript · Tailwind · shadcn/ui · Supabase (PostgreSQL, RLS, Auth, Storage, Realtime, Edge Functions) · Vercel

## Documentación

- [Base de datos](docs/BASE-DE-DATOS.md): tablas, reglas, permisos y funciones
- [Decisiones](docs/DECISIONES.md): qué se propone, por qué y qué falta preguntar
- [Prototipo](docs/PROTOTIPO.md): cómo abrirlo, manual de uso y créditos

## Qué resuelve

El cliente llama para saber cómo va su auto, los trabajos adicionales se aprueban de palabra y los repuestos salen sin registro.

**La regla que no se puede romper:** ningún trabajo adicional empieza sin una autorización del cliente guardada en la orden.

## Pilares

1. **La orden es el expediente.** Inspección, cotización, repuestos y entrega viven dentro de ella.
2. **Autorización con rastro.** El cliente aprueba desde un enlace y queda fecha, versión y monto.
3. **El historial sigue a la placa.** Aunque el auto cambie de dueño, el historial técnico se conserva sin mostrar datos del dueño anterior.
4. **Listo para más de un cliente.** Toda tabla de negocio lleva `negocio_id`. Aunque se empiece con un solo taller, queda listo para vender el mismo sistema a otro.
5. **Nada se borra.** Los registros se desactivan o se anulan con motivo. La excepción es el derecho de eliminación de datos personales, que se anonimizan.

## Arquitectura

```mermaid
flowchart LR
  subgraph Personas
    P0["Cliente"]
    U0["Recepción / asesor"]
    U1["Técnico"]
    U2["Gerencia"]
    W["Usuario de WhatsApp"]
  end
  subgraph Vercel["Vercel · Next.js"]
    SITIO["Sitio público<br/>Server Components"]
    PROXY["proxy.ts<br/>sesión y CSP"]
    PANEL["Panel privado<br/>TanStack Query"]
  end
  subgraph Supabase
    AUTH["Auth<br/>sesión y dos pasos"]
    DB[("PostgreSQL<br/>RLS, vistas web_*, funciones")]
    ST["Storage"]
    RTM["Realtime"]
    EFC["Edge Function<br/>solicitudes-web"]
    EFW["Edge Function<br/>whatsapp-webhook"]
    EFN["Edge Function<br/>enviar-avisos"]
    CRON["pg_cron"]
  end
  subgraph Terceros
    META["WhatsApp Cloud API"]
    RES["Resend"]
    TS["Turnstile"]
  end
  P0 --> SITIO
  U0 --> PROXY
  U1 --> PROXY
  U2 --> PROXY
  W --> META --> EFW --> DB
  EFW --> META
  SITIO -->|solo vistas web_*| DB
  SITIO --> EFC --> DB
  EFC -->|verifica| TS
  PROXY --> PANEL
  PANEL --> AUTH
  PANEL -->|RLS y funciones| DB
  PANEL --> ST
  DB --> RTM --> PANEL
  CRON --> EFN
  DB --> EFN
  EFN --> META
  EFN --> RES
```

### Cómo se conecta cada pieza

| De | A | Por dónde | Protección |
|---|---|---|---|
| Sitio público | PostgreSQL | Vistas `web_*`, solo lectura | Sin costos ni datos personales |
| Sitio público | Edge Function `solicitudes-web` | Server Action: reservas, contactos y enlaces seguros | Turnstile, límite por IP y tokens que vencen |
| Panel | PostgreSQL | `supabase-js` con la sesión del usuario | RLS por negocio y por rol |
| Panel | Funciones SQL | `rpc()` | Validan rol, reglas y dejan auditoría |
| PostgreSQL | Panel | Realtime | Respeta las mismas políticas RLS |
| WhatsApp | Edge Function `whatsapp-webhook` | Webhook de Meta | Firma HMAC verificada |
| PostgreSQL | Edge Function `enviar-avisos` | Cola en tabla y `pg_cron` | Secreto en Vault; un aviso no se envía dos veces |
| GitHub | Vercel y Supabase | Integración continua | Migraciones versionadas; nada a mano en producción |

El tablero de órdenes y bahías usa **Supabase Realtime** para que recepción y técnicos vean el cambio de etapa sin recargar.

### Flujo principal

```mermaid
sequenceDiagram
  actor A as Asesor
  participant N as Next.js
  participant B as PostgreSQL
  participant E as enviar-avisos
  participant C as WhatsApp o correo
  A->>N: envía la cotización
  N->>N: valida los datos con Zod
  N->>B: enviar_cotizacion()
  B->>B: revisa permisos y reglas
  alt No cumple la regla
    B-->>N: error controlado
    N-->>A: explica qué pasó y ofrece otra opción
  else Todo correcto
    B-->>N: resultado
    Note over B: guarda y audita
    B->>E: aviso pendiente en la cola
    E->>C: envía una sola vez
  end
  Note over A,C: el cliente abre el enlace y aprueba · la orden pasa a reparación
```

## Tecnologías

| Necesidad | Herramienta | Por qué |
|---|---|---|
| Sitio y panel | Next.js + TypeScript | Un solo lenguaje, buen SEO y vista previa al compartir por WhatsApp |
| Estilos | Tailwind CSS + shadcn/ui | Los colores del prototipo pasan a variables del tema |
| Datos en el panel | supabase-js + TanStack Query | Caché, reintentos y estados de carga |
| Formularios | React Hook Form + Zod | La misma validación en el navegador y en el servidor |
| Base de datos | PostgreSQL en Supabase | Permisos por fila y restricciones que impiden cruces |
| Archivos | Supabase Storage | Buckets públicos y privados con enlaces temporales |
| Tareas | pg_cron + Edge Functions | Avisos y limpieza sin un servidor propio |
| Correo | Resend | Avisos y recuperación de contraseña |
| WhatsApp | WhatsApp Business Cloud API | Canal oficial; menú y palabras clave, sin IA al inicio |
| Pruebas | Node test, pgTAP y Playwright | Cálculos, permisos y flujos completos |

Se usan las mismas versiones mayores que GymOS para compartir código y no mantener dos formas de hacer lo mismo.

### Qué se reutiliza de GymOS

- Migración base: perfiles, permisos por rol, auditoría, consentimientos y límites de peticiones.
- `src/proxy.ts`: sesión, cabeceras y CSP con nonce.
- Acceso: bloqueo tras 3 intentos, dos pasos (TOTP) y recuperación de contraseña.
- Formulario de contacto con Turnstile y consentimiento.
- Agente de WhatsApp: `supabase/functions/_shared/agente.ts` y el webhook con firma verificada.
- Integración continua: lint, formato, tipos, build y auditoría de dependencias.

## Módulos

| Módulo | Qué hace | Fase |
|---|---|---|
| Órdenes de trabajo | Etapas desde recepción hasta entrega, técnico y bahía | MVP |
| Vehículos y clientes | Placa, kilometraje e historial | MVP |
| Inspección de 12 puntos | Conforme, observación o falla, con fotos | MVP |
| Cotizador | Mano de obra, repuestos e IVA; aprobación por enlace | MVP |
| Repuestos | Stock por lote, mínimo y consumo por orden | MVP |
| Avisos de etapa | WhatsApp o correo al cambiar de etapa | MVP |
| Mantenimiento por kilometraje | Aviso del siguiente servicio | Fase 2 |
| Garantías | Reclamos ligados al lote del repuesto | Fase 2 |
| Modelo 3D del vehículo | Zonas seleccionables | Futuro |

## Roles

| Rol | Alcance |
|---|---|
| **Cliente** | Consulta su orden y aprueba la cotización con un enlace seguro, sin cuenta. |
| **Recepción / asesor** | Abre órdenes, agenda, cotiza y entrega. |
| **Técnico** | Ve sus órdenes, llena la inspección y registra horas. No ve costos ni márgenes. |
| **Gerencia** | Todo: tarifario, repuestos, usuarios y reportes. |

## Modelo de datos

```mermaid
erDiagram
  negocios ||--o{ clientes : atiende
  clientes ||--o{ vehiculo_duenos : posee
  vehiculos ||--o{ vehiculo_duenos : cambia
  vehiculos ||--o{ ordenes : ingresa
  bahias ||--o{ ordenes : ubica
  ordenes ||--o{ orden_eventos : registra
  ordenes ||--o| inspecciones : tiene
  inspecciones ||--|{ inspeccion_zonas : revisa
  ordenes ||--o{ cotizaciones : versiona
  cotizaciones ||--|{ cotizacion_items : detalla
  cotizaciones ||--o| autorizaciones : recibe
  repuestos ||--o{ repuesto_lotes : guarda
  repuesto_lotes ||--o{ movimientos_repuesto : mueve
  ordenes ||--o{ movimientos_repuesto : consume
```

Las tablas comunes (perfiles, auditoría, consentimientos y conversaciones) y el detalle de campos están en [Base de datos](docs/BASE-DE-DATOS.md).

### Estados de `ordenes`

```mermaid
stateDiagram-v2
  [*] --> recepcion
  recepcion --> inspeccion
  inspeccion --> cotizacion
  cotizacion --> reparacion : cliente aprueba
  cotizacion --> entrega : cliente rechaza
  reparacion --> cotizacion : trabajo adicional
  reparacion --> control
  control --> reparacion : no pasa
  control --> entrega
  entrega --> cerrada
  cerrada --> [*]
```

## Seguridad y datos personales

**Acceso**
- Tres capas: `proxy.ts`, verificación en el servidor y RLS.
- Sin registro público: los usuarios entran por invitación. Bloqueo de 15 minutos tras 3 intentos y dos pasos para gerencia.
- Los secretos viven en Vercel y en Supabase, nunca en el repositorio ni en el navegador.

**Datos personales**
- El enlace de aprobación lleva un token al azar, vence y en la base solo se guarda su hash.
- El historial por placa que ve un dueño nuevo **no incluye** datos del anterior.
- Las fotos de la inspección van en un bucket privado con enlaces temporales.
- Consentimiento separado por finalidad y sin marcar por defecto, según la Ley Orgánica de Protección de Datos Personales.

Esto es una guía técnica, no asesoría legal.

## Ambientes y costos

| Servicio | Al inicio | Con cliente |
|---|---|---|
| Vercel | Hobby, solo para demostraciones | Pro, porque Hobby no admite uso comercial |
| Supabase | Local con Docker; nube gratis para la demo | Pro, desde $25 al mes |
| Resend | Plan gratuito | Según volumen |
| WhatsApp | Número de prueba de Meta | Meta cobra por mensaje; lo paga el taller |
| Dominio | Subdominio de Vercel | A nombre del taller |

- **Supabase gratis permite 2 proyectos activos por cuenta y pausa los que pasan una semana sin uso.** Por eso se desarrolla en local y solo se sube a la nube el que se va a mostrar o vender. [Precios](https://supabase.com/pricing)
- **Desde el 1 de octubre de 2026, Meta también cobra las respuestas dentro de la ventana de 24 horas.** El agente debe responder en pocos mensajes y hay que incluir ese costo en la propuesta. [Precios de WhatsApp](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)

Precios revisados el 2026-12-24; confírmalos antes de cotizar.

## Estructura prevista

```text
src/
  app/(sitio)/            Sitio público
  app/panel/(privado)/    Panel, una carpeta por módulo
  components/             Interfaz compartida
  lib/                    Validaciones, fechas, dinero y clientes de Supabase
  proxy.ts                Sesión y cabeceras
supabase/
  migrations/             Cambios de la base, versionados
  functions/              solicitudes-web · whatsapp-webhook · enviar-avisos
  tests/                  Pruebas de permisos y reglas
docs/                     Esta documentación
```

Hoy la raíz contiene el prototipo. En la S0 se mueve a `docs/prototipo/` y queda como guía visual, igual que en GymOS.

## Plan de construcción

| Fase | Entrega | Se da por terminada cuando |
|---|---|---|
| S0 · Cimientos | Next.js, Supabase local, migración base, CI y cabeceras de seguridad | El proyecto compila y las políticas RLS pasan sus pruebas |
| S1 · Acceso | Login, dos pasos, roles, invitación de usuarios y auditoría | Un rol sin permiso no entra ni por la API |
| S2 · Sitio y tarifario | Servicios, precios de referencia y diagnóstico orientativo | El rango sale del tarifario, no de la pantalla |
| S3 · Órdenes y vehículos | Etapas, bahías, tablero en vivo | El tablero se actualiza en dos equipos a la vez |
| S4 · Inspección y cotizador | 12 puntos con fotos, IVA, enlace de aprobación | Sin aprobación, la orden no pasa a reparación |
| S5 · Repuestos | Lotes, mínimos, consumo por orden | El stock nunca queda negativo |
| S6 · WhatsApp y avisos | Agente, estado de la orden y cambio de etapa | El cliente consulta su orden sin llamar |
| S7 · Cierre | Pruebas completas, OWASP ZAP, accesibilidad, respaldo y manuales | Restaurar un respaldo funciona |

Las fechas se definen cuando un cliente confirme. Hasta entonces solo se usan datos ficticios.

**Fuera de la versión 1:** facturación electrónica, pagos en línea y aplicación móvil nativa.

## Ver el prototipo

```bash
python -m http.server 8000
```

Abre `http://localhost:8000`. El manual de uso está en [Prototipo](docs/PROTOTIPO.md).

---

Proyecto privado de Anthony L.
