# GUÍA_DEL_AGENTE_DE_TAKESHI_BOT

Este archivo es la única fuente de verdad para agentes y colaboradores que necesitan contexto del proyecto rápido y fiable.

Úsalo como la documentación principal para:

- arquitectura y flujo de ejecución
- reglas para crear comandos
- reglas de configuración y persistencia
- límites de los servicios
- contexto de alojamiento compatible
- reglas de funcionamiento de agentes de IA y habilidades locales

Para tutoriales de instalación y guías para usuarios finales, consulta `README.md`.

## DESCRIPCIÓN_GENERAL

**Takeshi Bot** es un framework modular de bots de WhatsApp construido sobre el ecosistema Baileys.

Principios fundamentales:

- arquitectura de comandos orientada a archivos en lugar de enormes manejadores switch/case
- separación clara de permisos por carpeta
- persistencia sencilla en JSON
- servicios y middleware reutilizables
- código optimizado para la legibilidad y el mantenimiento

Modelo de permisos:

- `src/commands/owner` → funciones del dueño del bot
- `src/commands/admin` → funciones de administración de grupos
- `src/commands/member` → funciones disponibles para los miembros normales

La filosofía del proyecto es simple: primero código para humanos.

## ARQUITECTURA

Flujo principal de ejecución:

1. `index.js` o `src/index.js` inicia el bot.
2. `src/connection.js` abre la conexión de WhatsApp, carga el estado de autenticación, gestiona la vinculación y vuelve a conectarse cuando es necesario.
3. `src/loader.js` registra los listeners y envuelve la ejecución de eventos con un manejo seguro de errores.
4. `src/middlewares/onMesssagesUpsert.js` recibe los mensajes, filtra los eventos obsoletos, gestiona los usuarios silenciados y los eventos de participantes, e inyecta las funciones comunes.
5. `src/utils/dynamicCommand.js` valida el prefijo, el permiso y el estado del grupo, y envía el comando seleccionado.
6. `src/services/*` y `src/utils/*` proporcionan integraciones, procesamiento de multimedia, acceso a la base de datos y utilidades.

Notas arquitectónicas de alto valor:

- el bot guarda su estado de autenticación de WhatsApp en `assets/auth/baileys/`
- TIMEOUT_IN_MILLISECONDS_BY_EVENT limita la frecuencia de manejo de eventos para reducir el riesgo de bloqueo por spam
- `badMacHandler` forma parte de la estrategia de autorreparación para problemas de sesión
- `loadCommonFunctions.js` es la capa principal de inyección de utilidades para los comandos

## ARCHIVOS_PRINCIPALES

| Ruta | Responsabilidad |
| --- | --- |
| `index.js` | Punto de entrada raíz para hosts que esperan un `index.js` en la raíz. |
| `src/index.js` | Punto de entrada principal del código fuente. |
| `src/config.js` | Configuración principal de ejecución, tokens, directorios, banderas y ajustes de plataforma. |
| `src/connection.js` | Configuración del socket de WhatsApp, vinculación, persistencia de sesión y lógica de reconexión. |
| `src/loader.js` | Registro de eventos y lógica del envoltorio seguro. |
| `src/middlewares/onMesssagesUpsert.js` | Canal principal de procesamiento de mensajes entrantes. |
| `src/middlewares/customMiddleware.js` | Punto de extensión oficial para lógica global personalizada. |
| `src/utils/dynamicCommand.js` | Validación de prefijo, aplicación de permisos y envío de comandos. |
| `src/utils/loadCommonFunctions.js` | Funciones utilitarias inyectadas que usan los manejadores de comandos. |
| `src/utils/database.js` | Capa de acceso seguro a la persistencia en JSON. |
| `src/@types/index.d.ts` | Tipados y documentación de las propiedades de comandos y middleware. |
| `src/services/yosoyyo-api.js` | Integración con YOSOYYO: descargas, búsquedas, IA (DeepSeek/TTS), stickers y utilidades. Es la única API externa del bot. |
| `src/services/sticker.js` | Procesamiento de stickers y manejo de EXIF. |
| `src/services/ffmpeg.js` | Conversión de multimedia y procesamiento de audio y vídeo. |

## GUÍA_DE_COMANDOS

Plantilla de comando:

```javascript
import { PREFIX } from "../../config.js";
import { InvalidParameterError } from "../../errors/index.js";

export default {
  name: "command",
  description: "Qué hace",
  commands: ["alias1", "alias2"],
  usage: `${PREFIX}command <args>`,
  handle: async ({ sendReply, args }) => {
    if (!args[0]) throw new InvalidParameterError("¡Faltan argumentos!");
    await sendReply("¡Éxito!");
  },
};
```

Reglas para crear comandos:

- usa siempre las utilidades inyectadas desde `handle()` antes de introducir lógica de bajo nivel
- nunca apliques permisos de dueño/admin/miembro manualmente dentro del comando si la ubicación en la carpeta ya los define
- usa los errores personalizados de `src/errors/` para respuestas automáticas al usuario
- mantén los comandos enfocados y legibles
- prefiere las utilidades y servicios existentes antes que duplicar código
- si un comando necesita persistencia, hazlo a través de `src/utils/database.js`

## TIPADO_Y_MIDDLEWARE

Los tipados están en `src/@types/index.d.ts`.

Interfaces importantes:

- `CommandHandleProps`
- `CustomMiddlewareProps`

Capacidades útiles de `handle()`:

- banderas de multimedia: `isImage`, `isVideo`, `isAudio`, `isSticker`
- utilidades de envío: `sendReply()`, `sendSuccessReply()`, `sendReact()`, `sendImageFromURL()`, `sendStickerFromFile()`
- utilidades de descarga: `downloadImage()`, `downloadVideo()`, `downloadAudio()`, `downloadSticker()`
- valores de contexto: `args`, `fullArgs`, `fullMessage`, `remoteJid`, `replyText`, `userLid`

La lógica global personalizada debe ir en `src/middlewares/customMiddleware.js`.

Úsala para:

- registros personalizados
- validaciones adicionales
- reacciones automáticas
- comportamiento por grupo
- hooks personalizados de participantes

No modifiques el flujo central del middleware salvo que exista una necesidad arquitectónica real.

## REGLAS_DE_DATOS

El bot usa archivos JSON en `database/` para la persistencia.

Archivos importantes:

| Archivo | Función |
| --- | --- |
| `config.json` | valores de ejecución como tokens y ajustes mutables |
| `prefix-groups.json` | prefijos personalizados por grupo |
| `auto-responder.json` | entradas de disparador/respuesta |
| `muted.json` | usuarios silenciados por grupo |
| `inactive-groups.json` | grupos donde el bot está desactivado |
| `group-restrictions.json` | restricciones por tipo de mensaje |

Regla obligatoria:

- **nunca** leer estos archivos directamente con `fs.readFileSync` dentro de los comandos
- usa siempre `src/utils/database.js`

Esto mantiene coherente el comportamiento de persistencia y evita duplicar la lógica de análisis.

## ANTI_PAGO

Dos puntos de entrada sancionan un mensaje de pago:

- directo: el bot lee un mensaje de pago en directo en el grupo (`messageHandler`)
- citado: un miembro responde a un mensaje de pago, y el AUTOR ORIGINAL es
  expulsado, nunca quien citó (`handleQuotedPaymentRestriction`)

La vía de las citas es falsificable: `contextInfo.participant` y `quotedMessage` provienen
del cliente, por lo que está protegida por `src/utils/messageEnvelopeRegistry.js`, un
registro en memoria de cada sobre de mensaje de grupo que recibió el bot.

Regla deliberada: **solo un mensaje que el bot leyó realmente como pago corrobora
una cita.** Un mensaje cuyo contenido nunca se descifró NO corrobora nada.

| Estado registrado | Resultado de la cita |
| --- | --- |
| `payment` (el bot leyó un pago) | corroborado → sanciona |
| `other` (legible, no es pago) | contradicho → nunca sanciona |
| `unreadable` (nunca se descifró) | no corroborado → nunca sanciona |
| no registrado en absoluto | no corroborado → nunca sanciona |

Un mensaje que no se puede descifrar es indistinguible de un mensaje ordinario perdido por un
fallo de sesión de Signal, por lo que nunca se trata como prueba: actuar en consecuencia expulsa
a miembros inocentes. El modo de fallo siempre es conservador: en caso de duda, no
sanciones. No sanciones basándote en mensajes que no se pueden descifrar sin una nueva señal que
demuestre realmente el contenido de pago.

## SERVICIOS

### API de YOSOYYO

`src/services/yosoyyo-api.js` es la única integración de API externa y permite:

- descargas y búsquedas de YouTube, TikTok, Instagram, Facebook, Pinterest, Spotify y MediaFire
- IA: DeepSeek y TTS; transcripción de audio mediante URL
- stickers: `brat`, `bratvid` y packs de stickers
- utilidades: QR, letras de canciones, traducción, OCR, capturas web, tarjetas de nivel/cumpleaños, ruleta, banner y subida de archivos (`/api/tourl`)

Depende de `YOSOYYO_API_KEY`, que puede provenir de:

- `src/config.js`
- la configuración de la base de datos en ejecución mediante `/set-yosoyyo-api-token`

No quedan referencias a las antiguas APIs Spider X / Linker / noth.

### Servicios de multimedia

`src/services/ffmpeg.js` gestiona la conversión de multimedia, incluida la normalización de audio y los formatos compatibles con notas de voz.

`src/services/sticker.js` gestiona:

- procesamiento de stickers estáticos
- flujos de trabajo de stickers animados
- metadatos EXIF
- empaquetado WebP

## PILA_TECNOLÓGICA

El resumen del entorno de ejecución y las dependencias está en el `package.json` raíz.

Scripts a nivel de proyecto:

- `npm start`
- `npm test`
- `npm run test:all`
- `npm run patch:baileys`

## PARCHES_DE_BAILEYS

`node_modules/baileys` y `node_modules/libsignal` se incluyen intencionadamente en git
(consulta las entradas negadas en `.gitignore`), porque el proyecto incluye cambios locales
en la salida de compilación de baileys.

Archivos parcheados, todos marcados con `// Alterado por: Dev Gui` en la primera línea:

| Archivo | Propósito |
| --- | --- |
| `lib/Socket/messages-send.js` | Añade los nodos binarios `biz` / `native_flow` y normaliza `listMessage.listType`; sin esto, WhatsApp descarta silenciosamente los botones y las listas. |
| `lib/Utils/messages.js` | Construye `interactiveMessage` a partir de `buttons`, `interactiveButtons`, `cards` y `sections`, además de las alternativas heredadas `buttonsMessage` / `listMessage`. |
| `lib/Types/Message.d.ts` | Declaraciones de tipos para las opciones anteriores. Solo tipos, sin efecto en tiempo de ejecución. |

La única fuente de verdad es `scripts/patch-baileys.mjs`. Contiene directamente las
modificaciones de compatibilidad con Baileys, siguiendo un patrón autocontenido.
El script aplica transformaciones ancladas a fragmentos de código en
lugar de números de línea y usa centinelas para que ejecuciones repetidas sean idempotentes.

El script se ejecuta en `postinstall`, por lo que cada `npm install` / `npm ci` vuelve a
aplicar las modificaciones. Es JavaScript puro y no depende del binario `patch`, que no está
disponible en Termux ni en imágenes Docker ligeras. Si falta un anclaje o un fragmento
necesario, se lanza un error y se detiene el postinstall, en lugar de dejar un Baileys
parcialmente compatible sin que nadie lo note.

Reglas:

- nunca editar `node_modules/baileys` directamente sin actualizar también
  `scripts/patch-baileys.mjs`
- al actualizar Baileys, ejecuta `npm install` y lee la salida del postinstall; un fallo
  significa que upstream cambió uno de los fragmentos anclados
- para corregir un cambio de upstream, actualiza el anclaje o el reemplazo en el script
  único y vuelve a ejecutar `npm run patch:baileys`

## ALOJAMIENTO_Y_PTERODACTYL

El README actual del proyecto destaca los hosts compatibles en su sección de instalación.
Trata `README.md` como la fuente de verdad para nombres de hosts y enlaces.

Los tutoriales de instalación permanecen en `README.md`.

Si el tema trata sobre alojamiento, configuración de VPS, ajustes de inicio, programaciones, SFTP, uso del panel de Pterodactyl o el flujo de copias de seguridad, los agentes también deben cargar:

- `.agents/skills/pterodactyl-specialist/SKILL.md`

Esa habilidad es la fuente especializada para la orientación sobre Pterodactyl.

## ESTABILIDAD_Y_ERRORES

Mecanismos de estabilidad:

- `DEVELOPER_MODE` en `src/config.js` aumenta el registro de logs
- los registros de ejecución se guardan en `assets/temp/wa-logs.txt`
- `src/utils/badMacHandler.js` ayuda a recuperarse de fallos de sesión repetidos
- TIMEOUT_IN_MILLISECONDS_BY_EVENT limita la frecuencia de ejecución de eventos

Usa estas clases de error personalizadas:

- `InvalidParameterError`
- `WarningError`
- `DangerError`

El flujo del bot las espera y producen respuestas automáticas más limpias.

## REGLAS_DEL_AGENTE

Los agentes que trabajen en este repositorio deben seguir estas reglas:

- prefiere `AGENTS.md` como fuente principal de contexto del proyecto
- usa `README.md` para la instalación y los tutoriales de usuarios finales
- trata el repositorio como modular y orientado a archivos
- evita lecturas manuales de JSON de `database/` en el código de los comandos
- prefiere las utilidades y servicios existentes antes de añadir nuevas primitivas
- nunca modifiques `assets/auth/` manualmente
- al dar soporte a usuarios, mantente en solo lectura salvo que te pidan explícitamente cambiar código
- cuando el soporte necesite más contexto, carga solo las secciones o archivos relevantes
- nunca expongas los valores de `OPENAI_API_KEY` ni `YOSOYYO_API_KEY`

## HABILIDADES

Este repositorio usa un patrón de habilidades locales para ayudar a los agentes de IA a cargar contexto especializado solo cuando hace falta.

Directorio actual de habilidades locales:

- `.agents/skills/*`

Habilidad local actual:

- `pterodactyl-specialist` → instrucciones enfocadas en el uso del panel de Pterodactyl, flujos de alojamiento, archivos, bases de datos, copias de seguridad, programaciones, bots y APIs

Regla de uso de habilidades:

- si el tema trata sobre alojamiento o **Pterodactyl**, carga `.agents/skills/pterodactyl-specialist/SKILL.md`

Esto mantiene el soporte y los flujos de los agentes selectivos, en lugar de obligar a cada respuesta a cargar todo el conocimiento sobre alojamiento por defecto.

## NO_SE_EJECUTA

No ejecutes `npm test` ni `npm start` en este repositorio.
