# Base de datos de Bancada

Diseño propuesto para PostgreSQL en Supabase. Todavía no hay migraciones. Vuelve al [README](../README.md).

## Convenciones

- Llave primaria `uuid default gen_random_uuid()`.
- `negocio_id uuid not null` en toda tabla de negocio. En las tablas de abajo no se repite.
- Dinero en `numeric(10,2)`; momentos en `timestamptz`; días en `date`. Zona horaria del negocio: `America/Guayaquil`.
- Nombres en español y `snake_case`.
- Los catálogos usan `activo`; los movimientos usan `anulado`, `motivo_anulacion`, `anulado_por` y `anulado_en`.
- El precio se copia al registrar la operación, para que un cambio de tarifa no altere el historial.

## Tablas comunes

| Tabla | Contenido |
|---|---|
| **whatsapp_numeros / ia_configuracion** | Un número por negocio e IA apagada; definición en Seguridad §2 e IA |
| **negocios** | nombre, slug, logo_url, colores, direccion, whatsapp, correo, razon_social, ruc, zona_horaria, activo |
| **modulos / negocio_modulos** | Módulos contratados por cada negocio |
| **perfiles** | id (= auth.users.id), negocio_id, nombre, rol, activo |
| **horario_atencion / excepciones_horario** | Horario semanal, feriados y cierres |
| **contactos** | nombre, celular, interes, mensaje, consentimiento_id, estado |
| **consentimientos** | titular, finalidad, version_politica, aceptado_en, retirado_en |
| **auditoria** | usuario_id, accion, tabla, registro_id, detalle jsonb, creado_en — **solo insert, desde funciones**; definición en Seguridad §4 |
| **intentos_login / limites_peticiones** | Bloqueo de acceso y límites de uso |
| **avisos** | tipo, canal, destinatario, datos, clave_unica, estado, intentos, enviado_en |
| **conversaciones / mensajes** | Historial del agente y estado `bot` o `humano`; `wa_message_id` único |

## Tablas propias

| Tabla | Campos principales |
|---|---|
| **clientes** | nombre, celular, correo, consentimiento_id |
| **vehiculos** | placa (única por taller), marca, modelo, anio, kilometraje |
| **vehiculo_duenos** | vehiculo_id, cliente_id, desde, hasta |
| **bahias** | nombre, activo |
| **ordenes** | numero, vehiculo_id, cliente_id, bahia_id, tecnico_id, etapa (`recepcion` / `inspeccion` / `cotizacion` / `reparacion` / `control` / `entrega` / `cerrada`), prioridad, kilometraje, prometida_para |
| **orden_eventos** | orden_id, etapa_anterior, etapa_nueva, creado_por, creado_en — **solo insert** |
| **inspecciones** | orden_id, firmada_en, firmada_por |
| **inspeccion_zonas** | inspeccion_id, zona, resultado (`conforme` / `observacion` / `falla`), nota, foto_url |
| **cotizaciones** | orden_id, version, subtotal, tasa_iva, total, estado (`borrador` / `enviada` / `aprobada` / `rechazada` / `vencida`), vence_en |
| **cotizacion_items** | cotizacion_id, tipo (`mano_obra` / `repuesto`), concepto, cantidad, precio_unitario |
| **autorizaciones** | cotizacion_id, token_hash, decision, decidido_en, ip — **solo insert** |
| **repuestos** | codigo, nombre, precio, costo, stock_minimo |
| **repuesto_lotes** | repuesto_id, lote, proveedor_id, stock, garantia_meses |
| **movimientos_repuesto** | lote_id, orden_id, tipo, cantidad, creado_por |

## Relaciones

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

## La regla principal, en la base

> Ningún trabajo adicional empieza sin una autorización del cliente guardada en la orden.

```sql
create function exigir_autorizacion() returns trigger
language plpgsql as $$
begin
  if new.etapa = 'reparacion' and old.etapa <> 'reparacion'
     and (select c.estado from cotizaciones c
          where c.orden_id = new.id
          order by c.version desc limit 1) is distinct from 'aprobada' then
    raise exception 'La última cotización de la orden % no está aprobada', new.numero;
  end if;
  return new;
end $$;

create trigger ordenes_autorizacion before update of etapa on ordenes
  for each row execute function exigir_autorizacion();
```

La regla vive en la base: aunque alguien se salte la pantalla, la orden no pasa a reparación sin aprobación. Se mira siempre la **última** versión, así que un trabajo adicional también la necesita.

## Funciones

El dinero, el stock y los cupos solo cambian mediante funciones. Cada una valida el rol, aplica la regla y escribe en `auditoria`.

| Función | Qué hace |
|---|---|
| `abrir_orden(datos)` | Crea o reutiliza el vehículo por placa y abre el expediente |
| `avanzar_etapa(orden, etapa)` | Valida la transición y registra el evento |
| `enviar_cotizacion(orden)` | Congela la versión y genera el enlace de un solo uso |
| `decidir_cotizacion(token, decision)` | Única función pública: guarda la decisión del cliente |
| `consumir_repuesto(orden, lote, cantidad)` | Descuenta stock con bloqueo de fila; nunca queda negativo |

## Permisos (RLS)

RLS va activado en todas las tablas desde su creación. Ejemplo del patrón:

```sql
create function mi_negocio() returns uuid
language sql stable security definer set search_path = '' as $$
  select negocio_id from public.perfiles
  where id = (select auth.uid()) and activo
$$;

create function mi_rol() returns text
language sql stable security definer set search_path = '' as $$
  select rol from public.perfiles
  where id = (select auth.uid()) and activo
$$;

alter table ordenes enable row level security;

create policy ordenes_lectura on ordenes for select
  using (negocio_id = (select mi_negocio())
         and (select mi_rol()) in ('recepcion','tecnico','gerencia'));

-- Sin políticas de insert, update ni delete: solo cambian mediante funciones
```

Como en GymOS, para los roles con dos pasos estas funciones deben devolver `null` si la sesión no completó el segundo factor (`aal2`).

- Las vistas públicas `web_*` exponen solo columnas elegidas, sin costos ni datos personales.
- El usuario `anon` no lee ninguna tabla directamente.
- Toda función `security definer` fija su `search_path` y revoca `execute` a `public`.

## Tareas programadas

| Cuándo | Qué hace |
|---|---|
| Cada minuto | `enviar-avisos` toma los avisos pendientes; `clave_unica` evita duplicados |
| Cada día, 03:00 | Respaldo cifrado con `pg_dump` fuera de Supabase |
| Cada día, 04:00 | Limpieza: vencimientos, direcciones IP y datos que ya cumplieron su plazo |

## Pruebas mínimas

- Dos operaciones simultáneas no rompen la regla principal.
- Un usuario de otro negocio no lee ni modifica nada.
- Cada rol accede solo a lo que indica la tabla de roles del README.
- Una función pública con token vencido o usado no devuelve datos.
