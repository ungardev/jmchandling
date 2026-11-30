# Runbook — Puesta en marcha del correo corporativo JMC Handling

**Dominio canónico:** `jmc-handling.com`
**Dominio alterno:** `jmchandling.com` (alias de dominio en Zoho)
**Producto:** Zoho Mail — plan Mail Lite, 20 licencias
**Región:** `zoho.com` (Estados Unidos) — Panamá no tiene centro de datos de Zoho
**Documento:** versión 1.0 · 5 de noviembre de 2026

> Este documento es operativo: describe el procedimiento exacto, los registros a
> publicar, los criterios de verificación y el procedimiento de reversión.
> Cualquier operador —el equipo de JMC o su departamento de IT— puede ejecutarlo
> sin contexto adicional.

---

## 0. Precondiciones

| # | Precondición | Verificación |
|---|---|---|
| 0.1 | Acceso de edición al DNS de `jmc-handling.com` | El panel muestra los registros MX, SPF, DKIM y DMARC de la sección 1 |
| 0.2 | Acceso de edición al DNS de `jmchandling.com` | El panel muestra los registros `A`/`www`/`mail`/`send` |
| 0.3 | Cuenta Zoho Mail en la organización correcta | Consola de administración → *Organización* → el dominio `jmc-handling.com` aparece como verificado |
| 0.4 | Región del centro de datos definida | **La región se elige al crear la cuenta y no se cambia después.** Si JMC ya tiene cuenta creada en Panamá, el dominio debe alojarse en esa organización, no en una nueva |
| 0.5 | Lista de buzones con responsable | Nombre, persona, rol administrativo y necesidad de MFA por buzón |
| 0.6 | Ventana de mantenimiento acordada | Hora de inicio y fin del corte de MX, con comunicación a los usuarios |
| 0.7 | Buzón de pruebas | Una dirección descartable para pruebas de entrega, rebote y spam |

---

## 1. Estado de partida (registrado antes de tocar nada)

Registrados en el punto 1 de la propuesta, y repetidos aquí para que el
operador los compare contra el panel antes de publicar:

| Dominio | Registro | Valor de partida |
|---|---|---|
| `jmc-handling.com` | MX | `route1.mx.cloudflare.net`, `route2.mx.cloudflare.net`, `route3.mx.cloudflare.net` |
| `jmc-handling.com` | SPF | `v=spf1 include:resend.io ~all` |
| `jmc-handling.com` | DKIM | `resend._domainkey`, `cf2024-1._domainkey` |
| `jmc-handling.com` | DMARC | `p=quarantine` con `rua` a `dmarc-reports@jmc-handling.com` |
| `jmc-handling.com` | CAA | ausente |
| `jmchandling.com` | MX / SPF / DKIM / DMARC | ausentes |
| `jmchandling.com` | `A`, `www`, `mail`, `send` | hosting actual (HostGator, puerto 25) |

**Captura obligatoria antes de publicar:** exportar o copiar literalmente estos
valores. Son el punto de retorno del procedimiento de reversión (sección 7).

---

## 2. Principio de la transición

El MX de un dominio es único. **Cloudflare Email Routing y Zoho no pueden
coexistir en la misma raíz.** Por eso la transición tiene un orden obligatorio:

```
   1. Crear buzones y direcciones        ← no afecta la recepción actual
                    ↓
   2. Migrar el correo histórico         ← no afecta la recepción actual
                    ↓
   3. Verificar el canal saliente        ← no afecta la recepción actual
                    ↓
   4. Cambiar el MX raíz a Zoho          ← ÚNICO punto de corte
                    ↓
   5. Verificar recepción, alias y formulario
```

Los pasos 1 a 3 son reversibles sin impacto. El paso 4 es el único que deja de
recibir correo si algo sale mal, y por eso tiene rollback preparado.

---

## 3. Procedimiento

### Paso 1 — Auditoría y plan de direccionamiento

- Confirmar los registros de la sección 1.
- Definir, con el cliente, la estructura de direcciones:

| Dirección | Tipo | Destinatario real | Consume licencia |
|---|---|---|---|
| `customer.service@jmc-handling.com` | Buzón compartido | Grupo con los responsables de atención comercial | No |
| `operaciones@jmc-handling.com` | Alias de correo | Buzón del responsable de operaciones | No |
| `calidad@jmc-handling.com` | Alias de correo | Buzón del responsable de calidad | No |
| `admin@jmc-handling.com` | Buzón individual | Administrador de la organización | Sí |
| `<persona>@jmc-handling.com` | Buzón individual | Persona con necesidad de buzón propio | Sí (solo las definidas en 3.5) |
| `customer.service@jmchandling.com` | Alias de dominio | Buzón compartido de la raíz | No |
| `*@jmc-handling.com` | Catch-all | Buzón compartido | No |

- **Criterio de "hecho":** la tabla está aprobada por escrito y el número de
  buzones individuales coincide con la licencia contratada.

### Paso 2 — Alta del dominio en Zoho

1. Consola de administración de Zoho → *Admin* → *Domains* → *Add*.
2. Dominio: `jmc-handling.com`. Verificación por TXT: Zoho muestra un registro
   `zohoverify=` que se publica en el DNS y se reintenta hasta aparecer como
   *Verified*.
3. **Alias de dominio** (`jmchandling.com`): en *Domains* → *Add Domain Alias*
   → se indica el dominio alterno y la dirección de destino en la raíz. Se
   publica el TXT de verificación correspondiente en `jmchandling.com`.
4. Configurar *Mail Domain* con alias de correo para las direcciones de rol.

- **Criterio de "hecho":** ambos dominios aparecen como *Verified* en la consola.

### Paso 3 — Creación de buzones, MFA y roles

1. Crear cada buzón individual de la lista del paso 1.
2. **MFA obligatorio** para todos los buzones (claves o aplicación autenticadora).
3. Cambio de contraseña forzado en el primer inicio de sesión.
4. Asignar los miembros del buzón compartido como usuarios existentes de la
   organización. **El buzón compartido no requiere licencias adicionales.**
5. Crear los grupos de distribución y assignarles los alias de rol.
6. Activar el catch-all con destino en el buzón compartido.
7. Configurar la URL de acceso propia de la organización (por ejemplo
   `correo.jmc-handling.com`) y publicarla en DNS.

- **Criterio de "hecho":** un usuario de prueba inicia sesión, completa el MFA y
  accede a su buzón y al buzón compartido desde la aplicación móvil.

### Paso 4 — Migración del correo existente

1. Herramienta de migración de Zoho: origen IMAP, credenciales por buzón.
2. Seleccionar el rango a migrar (buzón completo, no solo lo reciente).
3. Una sola ejecución por buzón origen.
4. Reenvío temporal: durante la ventana de transición, el esquema anterior
   (Cloudflare) sigue reenviando al correo personal. Se retira **después** de
   verificar la recepción nueva, no antes.

- **Criterio de "hecho":** en el buzón de destino aparecen los mensajes
  históricos y se pueden abrir sin error.

### Paso 5 — Publicación de DNS

#### 5.1 Registros a crear en `jmc-handling.com`

| Tipo | Nombre | Valor | Nota |
|---|---|---|---|
| MX | `@` | `mx.zoho.com` | **Confirmar el valor exacto en la consola de Zoho** (sección 10, punto 10.1) |
| MX | `@` | `mx2.zoho.com` | idem |
| MX | `@` | `mx3.zoho.com` | idem |
| MX | `@` | `mx4.zoho.com` | idem |
| TXT | `@` | `v=spf1 include:zoho.com include:resend.io include:_spf.mx.cloudflare.net ~all` | **Un solo registro SPF.** Se fusiona el existente; no se añade un segundo TXT |
| TXT | `zoho._domainkey` | clave entregada por la consola de Zoho | Selector del plan; confirmar en la consola |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:dmarc-reports@jmc-handling.com` | Política inicial permisiva |
| CAA | `@` | `0 issue "zoho.com"` | Opcional; validar antes de publicar si ya existe un CAA de otra autoridad |
| CNAME | `correo` | destino de acceso que indique la consola | URL de acceso propia |

**Sobre el SPF:** la versión publicada es `include:zoho.com`. **El nombre del
include debe copiarse literalmente de la consola de Zoho** en el momento de la
implantación. La límite operativo es de **10 lookups** por registro: la
combinación de la tabla consume 3 (zoho, resend, cloudflare) y deja margen.
`include:_spf.mx.cloudflare.net` se mantiene mientras Cloudflare siga
recibiendo; se retira junto con el MX raíz, en un paso posterior de limpieza.

**Sobre el DMARC:** se implementa en tres fases y no se salta ninguna.

| Fase | Política | Cuándo | Condición para avanzar |
|---|---|---|---|
| 1 | `p=none` | Día 0 | Después de confirmar que la recepción nueva funciona |
| 2 | `p=quarantine` | Semana 2 | Si los informes `rua` no reportan fallos legítimos |
| 3 | `p=reject` | Semana 4 | Sin fallos legítimos pendientes |

#### 5.2 Registros en `jmchandling.com`

| Tipo | Nombre | Valor |
|---|---|---|
| TXT | `@` | Token de verificación de alias de dominio que entrega la consola de Zoho |

No se publican MX en `jmchandling.com`: el dominio entrega por alias hacia la
raíz. Esto elimina la dependencia del servidor de correo del hosting actual.

#### 5.3 Corte de MX (único punto de corte)

1. Confirmar que los pasos 1 a 4 están completos y verificados.
2. **TTL de los registros MX a 300 segundos** con antelación mínima de 30
   minutos, para que el cambio se propague rápido y el retorno también.
3. Publicar los cuatro MX de Zoho y **eliminar los tres de Cloudflare**.
4. Registrar la hora exacta del corte.
5. No reenviar más correo al esquema anterior desde este momento.

- **Criterio de "hecho":** un mensaje enviado desde un correo externo (por
  ejemplo, una cuenta personal) llega al buzón compartido en menos de 5
  minutos, y la consola de Zoho reporta el dominio como *Live*.

### Paso 6 — Desactivación del esquema anterior

Se ejecuta **solo después** de verificar la recepción nueva (paso 7):

1. Retirar la regla de reenvío de Cloudflare Email Routing.
2. Retirar `include:_spf.mx.cloudflare.net` del SPF y verificar que el
   registro queda en un solo TXT.
3. Retirar los DKIM de Cloudflare (`cf2024-1._domainkey`) si ya no se usan.
4. Conservar `resend._domainkey` y `include:resend.io` mientras el envío del
   formulario o la cámara usen Resend.

### Paso 7 — Verificación final

| # | Prueba | Método | Resultado esperado |
|---|---|---|---|
| 7.1 | SPF | Consultor externo (por ejemplo `dig TXT jmc-handling.com`) y consola de Zoho | `pass` |
| 7.2 | DKIM | Consola de Zoho → *Email* → *DKIM* | `pass` para el selector `zoho._domainkey` |
| 7.3 | DMARC | Consola de Zoho → *Email* → *DMARC* | `pass` y `p=none` en fase 1 |
| 7.4 | MX en raíz | `dig MX jmc-handling.com` | Solo los MX de Zoho; ningún `mx.cloudflare.net` |
| 7.5 | Recepción en la raíz | Correo externo a un buzón individual | Llega en < 5 min |
| 7.6 | Recepción en alias de dominio | Correo externo a `customer.service@jmchandling.com` | Llega al buzón compartido |
| 7.7 | Recepción en alias de correo | Correo externo a `operaciones@jmc-handling.com` | Llega al buzón destino |
| 7.8 | Buzón compartido | Envío interno a `customer.service@jmc-handling.com` | Todos los miembros lo reciben; nadie lo recibe duplicado en su buzón personal |
| 7.9 | Catch-all | Correo externo a una dirección inexistente | Llega al buzón compartido |
| 7.10 | Respuesta y móvil | Responder desde el buzón compartido y abrir la app en el teléfono | Envío y lectura correctos, con adjuntos |
| 7.11 | Entrega a correo corporativo | Envío desde el buzón compartido a un destinatario en dominio corporativo externo | Llega a la bandeja de entrada, no a spam |
| 7.12 | **Formulario del sitio** | Envío real desde `/es/contacto` | El mensaje llega al buzón compartido y a la copia oculta interna, con los campos correctos y sin exponerse el endpoint |
| 7.13 | Rebote controlado | Envío a un buzón inexistente de prueba | La consola registra el rebote y no se envía copia al cliente |
| 7.14 | Alias inverso | Revisar el `Return-Path` de un correo saliente | `bounce@jmc-handling.com` (o el dominio configurado), no el correo personal del consultor |

### Paso 8 — Punto de corte del formulario

1. En el repositorio, `src/data/company.ts` deja de apuntar a `formsubmit.co`:
   `quoteFormEndpoint` pasa a ser el endpoint propio y `companyEmail` pasa a
   ser la dirección del dominio canónico (`customer.service@jmc-handling.com`).
2. `src/components/contact/QuoteForm.astro` deja de emitir los campos de
   FormSubmit (`_cc`, `_captcha`, `_subject`, `_next`, `_gotcha`) y envía al
   endpoint propio.
3. `src/i18n/es.json` y `src/i18n/en.json` (`company.email`) se alinean con la
   dirección canónica.
4. `src/layouts/Layout.astro` (JSON-LD) y `src/components/global/Footer.astro`
   se alinean con la dirección canónica y con la razón social y el RIF
   confirmados en la sección 0 de la propuesta.
5. `DEPLOYMENT.md` se actualiza: la verificación del formulario pasa de
   "FormSubmit.co" al endpoint propio.
6. Se ejecuta `npm run verify` antes de publicar.

- **Criterio de "hecho":** el envío del formulario llega al buzón corporativo y
  `npm run verify` termina sin errores.

---

## 4. Operación diaria

### 4.1 Altas y bajas

| Acción | Cómo | Costo |
|---|---|---|
| Nuevo buzón individual | *Admin* → *Users* → *Add* | Consume 1 de las 20 licencias |
| Nueva dirección de rol | *Admin* → *Email* → *Aliases* | **No consume licencia** |
| Nuevo grupo de distribución | *Admin* → *Groups* | No consume licencia |
| Nuevo miembro del buzón compartido | *Admin* → *Groups* → buzón compartido → *Members* | No consume licencia (debe ser usuario existente) |
| Baja de un usuario | *Admin* → *Users* → *Deactivate* | Libera la licencia para reasignar |
| Ampliación del pool de almacenamiento | Complemento de 10 GB por US$1/año, a nivel de organización | US$1/año por bloque de 10 GB |

### 4.2 Renovación anual

- Las renovaciones de la organización caen en **una sola fecha**: todos los
  usuarios se renuevan a la vez. Verificar esa fecha al alta y agendarla.
- La licencia se renueva en Zoho directamente con la tarjeta de la empresa.
- Revisar antes de renovar: número real de licencias en uso, consumo de
  almacenamiento y necesidad real de retención.

### 4.3 Señales a vigilar

| Señal | Dónde | Acción |
|---|---|---|
| Fallo de SPF/DKIM/DMARC | Consola de Zoho → *Email* → *Email Delivery* | Revisar el registro TXT y el selector |
| Reportes DMARC | Buzón `dmarc-reports@jmc-handling.com` | Identificar fuentes legítimas que no pasan SPF y añadirlas al include |
| Rebotes de lacopia oculta del formulario | Consola de Zoho | Corregir la dirección de destino |
| Mensajes enviados a spam por terceros | Reporte del cliente | Revisar SPF/DKIM y el volumen de envío |
| Fin de la prueba de 15 días | Correo de Zoho | Formalizar la compra antes de que caduque el servicio |

---

## 5. Ventana de soporte de 30 días

| Semana | Foco | Entregable |
|---|---|---|
| 1 | Entregabilidad: SPF/DKIM/DMARC, lectura de los informes `rua`, ajustes de política | Registro de la semana |
| 2 | Estructura de direcciones: buzones, alias, grupos, catch-all; comprobación de que las direcciones publicadas en el sitio existen | Estructura final documentada |
| 3 | Continuidad: qué ocurre si Zoho no está disponible, qué queda en manos del cliente, qué se documenta para su IT | Procedimiento de continuidad |
| 4 | Informe de cierre: estado de la verificación, pendientes, traspaso formal al equipo de IT | Informe de cierre |

---

## 6. Procedimiento de reversión (rollback)

Se activa si, tras el corte de MX, la recepción no llega a destinatarios
legítimos o se detecta pérdida de correo.

### 6.1 Umbral de decisión

| Situación | Acción |
|---|---|
| Un mensaje legítimo perdido, sin incidente sostenido | Corregir el registro afectado y continuar |
| Ningún mensaje externo llega tras 30 minutos | **Activar rollback** |
| Los buzones Zoho no abren o la consola no responde | **Activar rollback** |
| Falsos positivos de DMARC en un remitiente conocido | Ampliar el SPF e incluir; no hay rollback |

### 6.2 Rollback en 3 pasos (objetivo: 5 minutos)

1. **Restaurar los MX de Cloudflare** con los valores registrados en la
   sección 1 (`route1`, `route2`, `route3.mx.cloudflare.net`), con TTL 300.
   Los buzones de Zoho **se mantienen activos** y siguen accesibles por la
   aplicación: el correo no desaparece, solo deja de entrar por la raíz.
2. **Verificar** la recepción en el esquema anterior y la persistencia del
   buzón en Zoho.
3. **Registrar la causa** y reprogramar el corte con la corrección aplicada.

### 6.3 Post-rollback

- Los buzones de Zoho no se eliminan: la migración no se deshace, solo el
  enrutamiento de entrada.
- El formulario del sitio permanece en el endpoint propio (paso 8) y sigue
  entregando por Zoho; en ese escenario se revisa si conviene un envío
  alternativo mientras se reprograma el corte.
- Se documenta el incidente y la causa raíz antes de reintentar.

---

## 7. Estructura final de direcciones

```
customer.service@jmc-handling.com   →  Buzón compartido (grupo)      [sin licencia]
customer.service@jmchandling.com    →  Alias de dominio → anterior  [sin licencia]
operaciones@jmc-handling.com         →  Alias de correo → buzón      [sin licencia]
calidad@jmc-handling.com             →  Alias de correo → buzón      [sin licencia]
admin@jmc-handling.com               →  Buzón individual              [1 licencia]
<persona>@jmc-handling.com           →  Buzón individual              [1 licencia c/u]
*@jmc-handling.com                   →  Catch-all → buzón compartido  [sin licencia]
```

---

## 8. Mapa de puertos y servicios (para soporte de red)

| Servicio | Puerto | Protocolo | Nota |
|---|---|---|---|
| Envío saliente (SMTP del cliente) | 465 / 587 | SMTPS / STARTTLS | Con IMAP habilitado en el plan |
| Recepción (IMAP) | 993 | IMAPS | Gmail/Outlook detectan el servidor por autodiscover |
| Recepción (POP3) | 995 | POP3S | Activado en el plan |
| Servidor de entrada MX | 25 | SMTP | Solo para el tránsito entre servidores MX; no abrir en el firewall del cliente |

---

## 9. Verificación por comandos

```bash
# Registros MX de la raíz
dig MX jmc-handling.com +short

# SPF (debe devolver UN solo registro)
dig TXT jmc-handling.com +short | grep spf1

# DKIM de Zoho
dig TXT zoho._domainkey.jmc-handling.com +short

# DMARC
dig TXT _dmarc.jmc-handling.com +short

# CAA
dig CAA jmc-handling.com +short

# Confirmar que no quedan MX de Cloudflare
dig MX jmc-handling.com +short | grep -i cloudflare && echo "REVISAR: MX de Cloudflare presente"

# MX del dominio alterno (no debe tenerlos: entrega por alias)
dig MX jmchandling.com +short

# MX de Zoho publicados por Zoho (copiar de la consola)
dig MX zmc.zoho.com +short
```

---

## 10. Puntos declarados como no verificados

Se enumeran para que nadie los tome como cerrados. Ninguno bloquea la
implantación.

| # | Punto | Por qué queda abierto | Cómo se cierra |
|---|---|---|---|
| 10.1 | Valores MX y selector DKIM exactos de Zoho | La consola de Zoho los entrega en el momento del alta y puede cambiarlos por región o plan | Copiar literalmente de *Admin* → *Domains* → *Mail Domain* al ejecutar el paso 5 |
| 10.2 | Límite numérico máximo de usuarios por organización | No está publicado en la documentación del producto | Verificar en la consola al contractualizar |
| 10.3 | Límite exacto de alias de correo por dominio | No está publicado | Verificar en la consola al contractualizar |
| 10.4 | Topes de Zoho Cliq incluido en Mail Lite | 5 minutos de audio, 10.000 mensajes buscables y 100 GB por organización | Documentación del producto; irrelevante mientras Cliq no se use como herramienta de trabajo |
| 10.5 | Comportamiento del envío saliente de Zoho desde la región `zoho.com` a listas de correo corporativo | Sin problema técnico de bloqueo observado, pero con potencial de entrega en spam | Verificar en la prueba 7.11 antes de la fase 2 de DMARC |
| 10.6 | Plazo efectivo de propagación de MX | Depende del caché de los resolvers de cada ISP | Medir en la práctica y documentarlo |
| 10.7 | Existencia de un centro de datos de Zoho en Panamá | No hay región latinoamericana de Zoho; el alta corresponde a `zoho.com` | Decisión comercial: usar la cuenta existente en Panamá o abrir una nueva en `zoho.com` |
| 10.8 | Duración de la prueba gratuita de 15 días | Condición comercial sujeta a la cuenta | Confirmar al iniciar el alta |

---

## 11. Registro de cambios

| Fecha | Acción | Operador | Resultado |
|---|---|---|---|
| 2026-11-05 | Documento creado (v1.0) | [consultor] | — |
