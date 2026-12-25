# Bancada

Sistema web para talleres: **sitio público con diagnóstico orientativo**, **panel del taller** (órdenes, bahías, inspección, cotizador y repuestos) y **agente de WhatsApp**.

**Estado:** S0 · Cimientos en curso: Next.js y Supabase local listos, prototipo visual en `docs/prototipo/` · **Actualizado:** 2026-12-24

![Portada de Bancada](docs/portada.jpg)

**Stack:** Next.js (App Router) · TypeScript · Tailwind · shadcn/ui · Supabase (PostgreSQL, RLS, Auth, Storage, Realtime, Edge Functions) · Vercel

## Contenido

[Qué resuelve](#qué-resuelve) · [Pilares](#pilares) · [Diseño](#diseño) · [Arquitectura](#arquitectura) · [Tecnologías](#tecnologías) · [Módulos](#módulos) · [Roles](#roles) · [Modelo de datos](#modelo-de-datos) · [Seguridad](#seguridad-y-datos-personales) · [Costos](#ambientes-y-costos) · [Plan](#plan-de-construcción)

**En archivos aparte**

- [Base de datos](docs/BASE-DE-DATOS.md): tablas, reglas, permisos y funciones
- [Decisiones](docs/DECISIONES.md): qué se propone, por qué y qué falta preguntar
- [Seguridad](docs/SEGURIDAD.md): aislamiento, auditoría, respaldos e incidentes
- [Cumplimiento](docs/CUMPLIMIENTO.md): datos personales, obligaciones y lista previa a la primera venta
- [IA](docs/IA.md): qué puede hacer un modelo, qué no y qué exige activarlo
- [Contrato, borrador](docs/legal/CONTRATO-BORRADOR.md): para revisar con un abogado
- [CLAUDE.md](CLAUDE.md): reglas para trabajar en este repositorio
- [Prototipo](docs/PROTOTIPO.md): cómo abrirlo, manual de uso y créditos

**Alcance sin definir.** Puede venderse como página web, como web con agente de WhatsApp o como sistema con panel. Este README describe el alcance completo; los [niveles](docs/CUMPLIMIENTO.md) indican qué cambia.

## Qué resuelve

El cliente llama para saber cómo va su auto, los trabajos adicionales se aprueban de palabra y los repuestos salen sin registro.

**La regla que no se puede romper:** ningún trabajo adicional empieza sin una autorización del cliente guardada en la orden.

## Pilares

1. **La orden es el expediente.** Inspección, cotización, repuestos y entrega viven dentro de ella.
2. **Autorización con rastro.** El cliente aprueba desde un enlace y queda fecha, versión y monto.
3. **El historial sigue a la placa.** Aunque el auto cambie de dueño, el historial técnico se conserva sin mostrar datos del dueño anterior.
4. **Listo para más de un cliente.** Toda tabla de negocio lleva `negocio_id`. Aunque se empiece con un solo taller, queda listo para vender el mismo sistema a otro.
5. **Nada se borra.** Los registros se desactivan o se anulan con motivo. La excepción es el derecho de eliminación de datos personales, que se anonimizan.

## Diseño

> El prototipo es la referencia visual. Esta sección describe cómo es hoy y se actualiza cuando algo cambie. Si no coinciden, manda lo que diga el [registro de cambios](#registro-de-cambios-de-diseño); si el cambio no está anotado, manda el prototipo.

![Animación de la portada de Bancada](docs/pantallas/animacion.gif)

El GIF va a 5 cuadros por segundo para que pese poco; en el prototipo el movimiento es fluido.

**Estilo:** Oscuro cinematográfico. Metal, grasa y luz cálida. El cobre recuerda la chispa y el óxido, y guía la vista hacia la acción.

**Frase de portada:** Tu auto, a **tiempo.**

### Color

![Paleta de Bancada](docs/pantallas/paleta.svg)

| Nombre | Valor | Dónde se usa |
|---|---|---|
| `fondo` | `#0F0C0A` | Fondo general, negro cálido |
| `superficie` | `#1C1613` | Secciones y tarjetas |
| `superficie-2` | `#241C18` | Elemento activo o bajo el cursor |
| `tinta` | `#F2EBE1` | Texto y botón principal |
| `tinta-suave` | `#A89880` | Texto secundario |
| `línea` | `#322821` | Separadores |
| `borde-control` | `#756350` | Bordes de campos y botones |
| `acento` | `#A8532F` | Cobre: barra de portada y foco |
| `acento-2` | `#C2663A` | Cobre encendido: cifras y detalles |
| `destacado` | `#F0A070` | Palabra resaltada del título |
| `texto-en-barra` | `#FFF7F0` | Texto sobre el cobre |

Contraste calculado con la fórmula de WCAG 2.2:

| Uso | Colores | Contraste | Resultado |
|---|---|---|---|
| Texto | `#F2EBE1` sobre `#0F0C0A` | 16,4:1 | Cumple para texto |
| Texto secundario | `#A89880` sobre `#0F0C0A` | 6,9:1 | Cumple para texto |
| Botón principal | `#0F0C0A` sobre `#F2EBE1` | 16,4:1 | Cumple para texto |
| Acento | `#A8532F` sobre `#0F0C0A` | 3,6:1 | Texto grande y detalles, no párrafos |
| Acento 2 | `#C2663A` sobre `#0F0C0A` | 4,8:1 | Cumple para texto |
| Texto sobre la barra de portada | `#FFF7F0` sobre `#A8532F` | 5,0:1 | Cumple para texto |
| Borde de control | `#756350` sobre `#0F0C0A` | 3,3:1 | Cumple para controles |

### Tipografía

| Uso | Familia | Peso | Medida |
|---|---|---|---|
| Título de portada | Inter | 800 en mayúsculas | `clamp(2.7rem, 9.6vw, 8.8rem)`, interlineado 0.88, espaciado −0.04em |
| Títulos interiores y logotipo | Playfair Display | 400 y 500 | h1 `clamp(2.75rem, 6vw, 5rem)` · h2 `clamp(2rem, 4vw, 3.25rem)`, interlineado 1.1, espaciado −0.018em |
| Texto, tablas y formularios | Inter | 400 y 500 | `1.0625rem`, interlineado 1.7; tablas `0.9375rem` |

En el sistema se cargan con `next/font`, sin pedirlas a Google desde el navegador.

### Formas y espacios

| Elemento | Valor |
|---|---|
| Radio de botones, cajas y campos | 2 px |
| Radio en la portada | Barra de 18 px |
| Botón de portada | Píldora, `999px` |
| Espacio entre secciones | `clamp(72px, 10vw, 180px)` |
| Retícula | 12 columnas, 24 px de separación |
| Menú | 76 px de alto; transparente sobre la foto y con fondo al bajar |
| Bordes | Líneas de 1 px; sin sombras dentro del sitio y del panel |
| Cortes de pantalla | 1180, 980, 860, 640 y 520 px |

### Portada

Foto de unas manos con una llave de trinquete sobre el motor. Título en mayúsculas arriba a la izquierda. Abajo, barra de cobre con diagnóstico, inspección y entrega, y botón **Diagnosticar**.

La barra mide hasta 600 px de ancho, con 18 px de radio y cobre sólido, tres datos separados por líneas y un botón oscuro a la derecha.

### Pantallas

**Sitio público**

| | |
|---|---|
| ![Servicios de Bancada](docs/pantallas/02-servicios.jpg)<br/>**Servicios.** Seis flujos con foto | ![Recorrido de Bancada](docs/pantallas/03-recorrido.jpg)<br/>**Recorrido.** El auto entra, se revisa, se despieza y se entrega |
| ![Diagnóstico de Bancada](docs/pantallas/04-diagnostico.jpg)<br/>**Diagnóstico.** Se marcan síntomas y se ve un rango de precio |  |

**Panel de gestión**

| | |
|---|---|
| ![Resumen de Bancada](docs/pantallas/05-panel-dash.jpg)<br/>**Resumen.** Bahías ahora, indicadores y alertas | ![Órdenes de Bancada](docs/pantallas/06-panel-ot.jpg)<br/>**Órdenes.** Tablero por etapa |
| ![Inspección de Bancada](docs/pantallas/07-panel-insp.jpg)<br/>**Inspección.** 12 zonas sobre la vista superior del auto | ![Cotizador de Bancada](docs/pantallas/08-panel-cot.jpg)<br/>**Cotizador.** Mano de obra, repuestos, IVA y total |
| ![Repuestos de Bancada](docs/pantallas/09-panel-rep.jpg)<br/>**Repuestos.** Lote, nivel y precio |  |

El **recorrido** tiene cinco actos que avanzan con el desplazamiento: Recepción → Inspección → Diagnóstico → Reparación y control → Entrega. Una cifra a la izquierda cambia con cada acto.

### Componentes

| Componente | Cómo es |
|---|---|
| **Menú** | Logotipo a la izquierda, enlaces al centro e interruptor **Sitio / Panel** a la derecha |
| **Botón principal y secundario** | Relleno sólido y solo borde; `0.875rem`, espaciado 0.08em, 16 × 32 px de relleno |
| **Indicador** | Rótulo pequeño en mayúsculas, cifra en Playfair Display y nota debajo; separados por líneas |
| **Tabla** | Encabezado de `0.625rem` en mayúsculas con espaciado 0.16em; filas con línea inferior |
| **Estado** | Glifo y texto juntos, nunca solo color |
| **Panel lateral** | Entra desde la derecha en 0,5 s, hasta 460 px de ancho, con acciones al pie |
| **Menú del panel** | Columna fija a la izquierda, agrupada por área y con contadores |
| **Fondo** | Dibujo lineal del rubro muy tenue detrás del contenido |
| **Vista superior del auto** | 12 puntos que cambian de estado al tocarlos: conforme, observación o falla |
| **Tablero de órdenes** | Columnas por etapa con prioridad y horas |

### Movimiento

| Qué se mueve | Cuándo | Cómo | Técnica |
|---|---|---|---|
| **Video de entrada** | Al abrir | Unos 3,7 s: chispas, botón de encendido, tablero y faro; texto «Repara. Arranca.»; se puede saltar | MP4 y WebM · `js/entrada.js` |
| **Llave de trinquete** | Ciclo de 4,2 s | Jala, aguanta, regresa a saltos y descansa; giro de 5,6° | WebGL sobre la foto · `js/portada-animada.js` |
| **Luz cálida** | Cada 9 s | Barre el metal durante 6 s | WebGL |
| **Motor y polvo** | Siempre | Vibración mínima y partículas en el aire | WebGL y Canvas |
| **Título de portada** | Al cargar | Cada línea sube desde abajo en 1,05 s, con 0,16 s entre líneas | CSS |
| **Tarjeta o barra de portada** | Al cargar | Sube 22 px y aparece en 1 s, a los 1,25 s | CSS |
| **Foto de portada** | Al cargar | Acercamiento lento durante 22 s, una sola vez | CSS |
| **Títulos de sección** | Al llegar a ellos | Suben palabra por palabra, con 42 ms entre palabras | JS + CSS |
| **Recorrido** | Al desplazarse | La ilustración SVG avanza con el dedo o la rueda, sin tiempo fijo | JS + SVG |
| **Desplazamiento** | Siempre | Suave, con inercia | Lenis |
| **Botones y enlaces** | Al pasar el cursor | Cambio de fondo u opacidad en 0,3 s; el de portada sube 2 px | CSS |

- **Curva:** `cubic-bezier(.22, 1, .36, 1)`: arranca rápido y frena suave.
- **Movimiento reducido:** sin video de entrada; la foto queda fija.
- **Rendimiento:** la animación de la portada se detiene cuando sale de la pantalla.

### Agente de WhatsApp

| | |
|---|---|
| ![Bancada en celular](docs/pantallas/celular-portada.jpg) | ![Agente de WhatsApp de Bancada en celular](docs/pantallas/celular-whatsapp.jpg) |

- **Posición:** abajo a la derecha. No oscurece ni tapa la página; el mismo botón abre y cierra.
- **Botón:** círculo de 54 px, verde `#25D366`.
- **Ventana:** 304 × 448 px como máximo, radio de 18 px; en celular, 276 px de ancho.
- **Verde de WhatsApp** `#008069` en la cabecera y en los mensajes de la persona, con texto blanco.
- **Colores de la marca** en el resto: fondo `#171210`, texto `#F2EBE1`, mensajes del agente `#271F1A` y avisos urgentes `#8F2F22`.
- **Contenido:** menú con opciones y chat con respuestas por palabras clave.

### Celular y accesibilidad

- Se usa completo en celular: las columnas pasan a una y las tablas se desplazan dentro de su caja.
- Todo se maneja con teclado, con foco visible.
- Ningún estado depende solo del color: lleva texto o glifo.
- Las animaciones decorativas no se anuncian a los lectores de pantalla.

### Cómo pasa el diseño al sistema

Estos son los valores del prototipo con los nombres que usa shadcn/ui. Van en `src/app/globals.css`:

```css
:root {
  --background: #0F0C0A;
  --foreground: #F2EBE1;
  --card: #0F0C0A;
  --card-foreground: #F2EBE1;
  --popover: #0F0C0A;
  --popover-foreground: #F2EBE1;
  --primary: #F2EBE1;
  --primary-foreground: #0F0C0A;
  --secondary: #1C1613;
  --secondary-foreground: #F2EBE1;
  --muted: #241C18;
  --muted-foreground: #A89880;
  --accent: #1C1613;
  --accent-foreground: #F2EBE1;
  --border: #322821;
  --input: #756350;
  --ring: #A8532F;
  --radius: 2px;

  /* propios de la marca */
  --marca-acento-2: #C2663A;
  --marca-destacado: #F0A070;
  --marca-texto-en-barra: #FFF7F0;
}
```

- Cada componente usa estas variables; ningún color se escribe suelto. Así, cambiar un tono es cambiar una línea.
- Las animaciones en Canvas o WebGL se reutilizan como componentes de cliente que cargan después del texto. Lenis se conserva para el desplazamiento suave.
- El panel no lleva animaciones de portada: ahí importa trabajar rápido.

### Qué se mantiene y qué puede cambiar

**Se mantiene**
- La palabra clave destacada del título y su entrada por líneas.
- Playfair Display para títulos interiores e Inter para lo demás.
- Radios de 2 px dentro del sitio y del panel; formas redondeadas solo en la portada y en WhatsApp.
- Mucho aire, líneas finas y sin sombras en tablas y cajas.
- La entrada con arranque del motor y la llave que gira: son la firma de este diseño.

**Puede cambiar**
- Fotos, textos, precios y datos de ejemplo: hoy son ficticios.
- Nombre, logotipo y color de acento, cuando exista una marca real.
- Orden de las secciones y cantidad de módulos visibles, según lo que contrate el cliente.
- Las tablas en celular: pueden pasar a tarjetas si las pruebas con usuarios lo piden.

### Registro de cambios de diseño

Cada cambio se anota aquí, con su captura actualizada en `docs/pantallas/`.

| Fecha | Cambio | Motivo |
|---|---|---|
| 2026-12-24 | Se documenta el diseño del prototipo | Punto de partida |
| 2026-12-24 | El borde de los campos pasa de `#6B5B4A` a `#756350` | Alcanzar el contraste mínimo de 3:1 en controles |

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
| Estilos | Tailwind CSS + shadcn/ui | Los valores del [diseño](#cómo-pasa-el-diseño-al-sistema) pasan a variables del tema |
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

**Inteligencia artificial:** apagada por defecto. Se activa por escrito, después de evaluar riesgos.

El detalle está en [Seguridad](docs/SEGURIDAD.md), [Cumplimiento](docs/CUMPLIMIENTO.md) e [IA](docs/IA.md). Es una guía técnica, no asesoría legal.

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

**S0 empezó el 2026-12-24** por pedido de Anthony; el avance está en [Estado](docs/ESTADO.md). Las fases S1 en adelante esperan a que Anthony lo decida o un cliente confirme, y antes se revisan las preguntas de [Decisiones](docs/DECISIONES.md). Hasta entonces solo se usan datos ficticios.

**Fuera de la versión 1:** facturación electrónica, pagos en línea y aplicación móvil nativa.

## Ver el prototipo

```bash
cd docs/prototipo
python -m http.server 8000
```

Abre `http://localhost:8000`.

## Levantar el sistema en local

Necesita Node 24 y Docker Desktop abierto.

```bash
npm install
cp .env.example .env.local      # pega la anon key que muestra el paso siguiente
npx supabase start              # base local: API en :55121, Studio en :55123
npx supabase db reset           # migraciones y datos ficticios
npm run tipos:bd                # regenera src/types/database.ts
npm run dev                     # http://localhost:3002
npm run test:bd                 # pruebas de permisos y RLS
```

Cada prototipo usa puertos propios, así que pueden correr a la vez sin chocar con GymOS. El manual de uso está en [Prototipo](docs/PROTOTIPO.md).

---

Proyecto privado de Anthony L.
