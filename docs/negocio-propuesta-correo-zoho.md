# Propuesta — Sistema de correo corporativo JMC Handling

**Preparado para:** Servicios Especializados JMC, C.A. / JMC Handling — Maiquetía (CCS)
**Preparado por:** [consultor]
**Fecha:** 5 de noviembre de 2026
**Asunto:** Implantación del sistema de correo corporativo sobre `jmc-handling.com`
**Validez de la propuesta:** 30 días

---

## 0. Datos pendientes de confirmación por el cliente

Esta propuesta no se emite en firme hasta que el cliente confirme los datos de la
sección 1. Se enumeran aquí porque detectamos una discrepancia entre fuentes.

| # | Dato | Fuente A (documento del cliente) | Fuente B (sitio en producción) | Impacto |
|---|---|---|---|---|
| 1.1 | Razón social | `JMC Handling S.A.` — impresa en el AWB operativo | `Servicios Especializados JMC, C.A.` — `src/i18n/es.json` (`company.legalName`), pie de página y JSON-LD | Razón social en contrato, factura y pie del sitio |
| 1.2 | RIF | `J-40133655-8` — AWB operativo | `J401336558` — `company.rif` | Identificación fiscal ante el cliente y ante la DGIRIT |
| 1.3 | Número real de buzones | — | — | Define el número de licencias (plan recomendado: 20) |
| 1.4 | Existencia de cuenta Zoho previa | — | — | Si existe en Panamá, se usa esa misma organización (factura única, región única) |
| 1.5 | RUC del emisor de la factura | — | — | Necesario para emitir Factura Fiscal / FE válida en Panamá |
| 1.6 | Requiere retención de correo o firma (S/MIME) | — | — | Determina si la opción B (Premium) es necesaria |

> La razón social del AWB operativo se toma como fuente primaria por tratarse de
> un documento emitido por la propia empresa. El sitio debe alinearse con ella
> una vez confirmada, o al revés si el AWB usa una abreviatura comercial.

---

## 1. Diagnóstico

### 1.1 Estado verificado del dominio `jmc-handling.com`

| Registro | Valor actual | Función |
|---|---|---|
| MX | `route1.mx.cloudflare.net`, `route2.mx.cloudflare.net`, `route3.mx.cloudflare.net` | Enrutamiento de correo (Cloudflare Email Routing) |
| SPF | `v=spf1 include:resend.io ~all` | Autoriza a Resend a enviar en nombre del dominio |
| DKIM | `resend._domainkey`, `cf2024-1._domainkey` | Firma de correo saliente |
| DMARC | `p=quarantine` con `rua` a `dmarc-reports@jmc-handling.com` | Política de autenticación |
| CAA | ausente | — |

### 1.2 Estado verificado del dominio `jmchandling.com`

Sin registros MX, SPF, DMARC ni DKIM. Los registros `A`, `www`, `mail` y `send`
apuntan al hosting actual (HostGator, puerto 25).

### 1.3 Hallazgo

El sitio en producción publica el formulario de cotización con destino
`customer.service@jmchandling.com`, servido a través de `formsubmit.co`.
Como **`jmchandling.com` no tiene registros MX**, ese buzón no existe en el
servicio de correo: **las solicitudes de cotización publicadas en el sitio no
llegan a ninguna bandeja**.

En paralelo, `jmc-handling.com` ya tiene el andamiaje de correo saliente
instalado (SPF, DKIM y DMARC de Resend), pero **no tiene buzones**: Resend
envía, no recibe, no archiva y no tiene usuarios.

### 1.4 Conclusión

El dominio está preparado y el receptor no. Falta la capa de buzones
corporativos: mailboxes reales, alias, dominio alternativo, política de
seguridad y un canal de entrega del formulario que el sitio controle.

**Alcance de esta propuesta:** implantar esa capa sobre Zoho Mail, sin
dependencias externas de terceros para la recepción y con un canal de envío
propio para el formulario.

---

## 2. Arquitectura propuesta

```
 Remitente externo
        │
        ▼
  Zoho Mail  ◄────── reception ──────►  Buzon compartido: customer.service@
   (MX unico)         alias              alias: jmchandling.com (dominio alias)
        │                                          │
        │                                          ▼
        │                              Alias de correo por usuario
        │                              (no consumen licencia)
        │
        └── Salida ──► clientes y respuestas  ◄── Dominio alterno jmc-handling.com
```

**Formulario del sitio (canal de envío):**

```
 Navegador ──► Endpoint propio de envio ──► Buzon compartido Zoho
   (POST)         (validacion server-side)      + copia oculta al buzon interno
```

El sitio es una aplicación estática: no puede enviar correo por sí mismo. La
implementación retira la dependencia de `formsubmit.co` y entrega el formulario
contra un endpoint propio, con validación en servidor y control de rebotes.

---

## 3. Plan recomendado

### 3.1 Plan de licencia

| Concepto | Valor |
|---|---|
| Producto | Zoho Mail — plan **Mail Lite** |
| Licencias | 20 (buzones individuales) |
| Almacenamiento por buzón | 5 GB |
| Precio de lista | US$1 por usuario/mes, **facturación anual** |
| Costo mensual equivalente | **US$20** |
| **Costo anual** | **US$240** |
| Complemento de almacenamiento (nivel organización) | 100 GB — US$10/año |
| **Total anual de licencia** | **US$250** |
| **Costo por persona/año** | **US$12** |
| Compra de licencia | Directa de JMC a Zoho (la cuenta y el cobro quedan en la empresa) |

El precio publicado es en dólares; los impuestos locales se cobran aparte.
La suite completa (Workplace) no se contrata: solo el producto de correo.

### 3.2 Funcionalidades incluidas en Mail Lite

Correo con dominio propio · IMAP, POP y ActiveSync · clientes iOS, Android y
escritorio · autenticación multifactor y SSO · consola de administración ·
alias de correo y **alias de dominio** · grupos de distribución · **buzón
compartido** · carpetas con delegación · URL de acceso propia · cifrado TLS y
PGP · antispam y políticas de envío · herramienta de migración · **99,9 % de
disponibilidad** · Zoho Calendar y Zoho Cliq (chat interno) · 15 días de prueba
sin tarjeta de crédito.

### 3.3 Funcionalidades que no se contratan

WorkDrive · Retención y búsqueda de archivo (eDiscovery) · S/MIME · DLP ·
eProtect · marca blanca · videoconferencias de más de una hora. Ninguna tiene
uso definido en la operación actual. Comprarlas "por si acaso" multiplica por
cuatro el costo de la licencia (de US$240 a US$960 al año) sin valor operativo
inmediato.

### 3.4 Opción B — solo si el cliente exige retención o control de acceso móvil

| Plan | Licencias | Costo mensual | Costo anual |
|---|---|---|---|
| Mail Lite (US$1) | 16 | US$16 | US$192 |
| Mail Premium (US$4) | 4 | US$16 | US$192 |
| **Total opción B** | 20 | **US$32** | **US$384** |

Mail Premium añade 50 GB por buzón, retención de correo y control de acceso
móvil. Ambas opciones son de pago **anual**; no existe modalidad mensual para
Mail Lite ni Mail Premium.

### 3.5 Decisiones de diseño que justifican el mínimo costo

- **Los alias de correo y los grupos no consumen licencia.** Las direcciones de
  rol (`customer.service@`, `calidad@`, `operaciones@`) se resuelven con alias
  sobre buzones ya licenciados.
- **El buzón compartido es una función de grupo, no un buzón adicional**, y no
  consume licencia: los mensajes se entregan al grupo, no se duplican en el
  buzón personal de cada miembro.
- **El almacenamiento se compra a nivel de organización** (100 GB por US$10
  al año, reasignable entre usuarios) en lugar de subir el plan de cada
  buzón.
- **La región del centro de datos se elige al crear la cuenta y no se cambia.**
  Panamá no tiene centro de datos de Zoho: el alta corresponde a `zoho.com`
  (Estados Unidos). Si el cliente ya tiene una cuenta Zoho creada en Panamá,
  el dominio debe alojarse en esa misma organización.

---

## 4. Alcance del servicio de implantación — USD 100

### 4.1 Trabajo incluido

| # | Tarea | Entregable |
|---|---|---|
| 1 | Auditoría de DNS de ambos dominios y diseño de la transición sin pérdida de correo | Registro del estado actual y del destino |
| 2 | Alta del dominio `jmc-handling.com` en Zoho y verificación por TXT | Dominio verificado en la organización |
| 3 | Publicación de DNS: MX de Zoho, SPF fusionado en un único registro TXT, DKIM `zoho._domainkey`, DMARC con política progresiva y CAA | Registros publicados y verificados |
| 4 | Creación de los buzones con roles, MFA obligatorio y cambio de contraseña forzado | 20 buzones o los que defina el cliente |
| 5 | Direccionamiento: alias de correo, alias de dominio `jmchandling.com`, grupos, buzón compartido y catch-all | Estructura de direcciones operativa |
| 6 | Migración del correo existente (IMAP) y reenvío temporal del saliente | Correo histórico acessível, sin cortes |
| 7 | **Retirada de `formsubmit.co` y conexión del formulario del sitio al buzón corporativo** (endpoint propio, validación en servidor, control de rebotes) | Formulario delivering al buzón corporativo |
| 8 | Verificación final: SPF, DKIM y DMARC en estado `pass`, pruebas de recepción, respuesta y acceso móvil | Informe de verificación |
| 9 | Documento de operación con el procedimiento de alta y baja, renovación y **rollback** | Runbook (documento aparte) |
| 10 | Capacitación de 1 hora y **30 días de soporte** | Sesión y ventana de soporte |

### 4.2 Plazo

**4 a 5 días hábiles** desde que el cliente entregue el acceso al DNS y la
decisión sobre la cuenta de Zoho. El plazo incluye la ventana de verificación
de DMARC, que es donde suele acumularse el retraso.

### 4.3 Garantía y reversión

- **30 días de soporte** desde la puesta en marcha.
- **Plan de reversión documentado:** el correo puede volver al esquema
  anterior en minutos, porque los registros de enrutamiento previos se
  conservan durante la transición.
- **Orden de corte sin pérdida:** primero se crean los buzones y las
  direcciones (que no affects la recepción actual), después se cambia el MX
  raíz. Cloudflare Email Routing y Zoho no pueden coexistir en la misma raíz
  —el MX es único—, por eso el corte se hace en una sola ventana y con
  registro previo de los valores de retorno.

### 4.4 Fuera de alcance

Licencias de terceros (Zoho, dominios, hosting) e impuestos · compra de
equipos o dispositivos · consultoría de procesos de correo · diseño de
identidad visual de correo · certificación BIMI (requiere un logotipo SVG
monocromo, hoy inexistente en los recursos de marca) · construcción de
herramienta de seguimiento de guías (AWB) · integraciones con sistemas de
rampa o AODB.

---

## 5. Inversión

| # | Concepto | Importe | Condiciones |
|---|---|---|---|
| 1 | Sitio web — cierre de proyecto (copy final de los textos y selección definitiva de las imágenes) | **USD 300** | Factura única. Todo el desarrollo previo está entregado y en producción |
| 2 | Correo corporativo — implantación sobre Zoho Mail | **USD 100** | Factura única. La licencia la contrata y paga JMC directamente a Zoho |
| | **Total de la factura** | **USD 400** | |
| 3 | Mantenimiento y soporte del sitio y del correo | **USD 100 / mes** | Alcance y límites definidos en documento aparte |
| 4 | Licencia Zoho Mail Lite 20 usuarios + almacenamiento 100 GB | **US$250 / año + impuestos** | Factura de Zoho a nombre de JMC, no del consultor |

**Condiciones comerciales:** la licencia de Zoho y los impuestos se facturan
directamente al cliente. El consultor factura los puntos 1 y 2. El punto 3 es
un servicio recurrente con alcance definido y revisable.

**Nota fiscal (Panamá):** el tratamiento de IVA/ITBMS de esta factura depende
de la condición fiscal del emisor y del tipo de servicio. Se resuelve antes de
emitir; no se emite factura sin confirmar el esquema documental aplicable
(factura fiscal electrónica, factura provisional o factura comercial) y la
razón social y el RUC de las dos partes.

---

## 6. Qué necesitamos del cliente para iniciar

1. Acceso al panel de DNS de `jmc-handling.com` y de `jmchandling.com`
   (o autorización explícita para operarlos).
2. Confirmación de la lista de buzones: nombre, persona responsable y
   necesidad de MFA.
3. Decisión sobre la cuenta Zoho: usar la existente en Panamá o abrir una
   nueva (implica definir la región antes del alta).
4. Confirmación de los datos de la sección 0, en particular razón social y RIF.
5. Un buzón de pruebas para las validaciones de entrega y rebote.
6. Ventana de mantenimiento para el cambio de MX (con hora acordada).

---

## 7. Aceptación

| | |
|---|---|
| **Concepto aceptado** | |
| **Importe** | USD 400 (factura única) + USD 100 / mes (mantenimiento) |
| **Fecha de inicio** | |
| **Duración estimada del servicio de implantación** | 4–5 días hábiles |
| **Cliente — nombre y cargo** | |
| **Firma** | |
| **Consultor — nombre y firma** | |

---

### Anexo A — Glosario

| Término | Significado |
|---|---|
| MX | Registros que indican a qué servidor se entrega el correo de un dominio |
| SPF | Registro que declara qué servidores pueden enviar en nombre del dominio |
| DKIM | Firma criptográfica del mensaje saliente |
| DMARC | Política que indica qué hacer con los mensajes que no pasan SPF y DKIM |
| Alias de correo | Dirección adicional que entrega a un buzón existente |
| Alias de dominio | Dominio adicional que entrega al buzón de otro dominio (no requiere zonas DNS propias) |
| Buzón compartido | Bandeja de grupo con dirección propia; no duplica el correo en buzones personales |
| Catch-all | Acepta cualquier dirección del dominio no creada explícitamente |
| Rollback | Retorno al esquema de recepción anterior ante una falla de la migración |
