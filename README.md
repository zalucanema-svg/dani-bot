# 🤖 Takeshi Bot

![Takeshi Bot](./assets/images/takeshi-bot.png)

[![Version](https://img.shields.io/badge/Vers%C3%A3o-8.11.0-blue)](https://github.com/guiireal/takeshi-bot)
[![Tests](https://github.com/guiireal/takeshi-bot-private/actions/workflows/test.yml/badge.svg)](https://github.com/guiireal/takeshi-bot-private/actions/workflows/test.yml)

> Base para bots de WhatsApp multifunción con diversos comandos listos para usar.

[![Node.js](https://img.shields.io/badge/Node.js-24-green?logo=node.js)](https://nodejs.org/en)
[![Baileys](https://img.shields.io/badge/Baileys-7.0.0.rc14-purple?logo=whatsapp)](https://github.com/WhiskeySockets/Baileys)
[![FFMPEG](https://img.shields.io/badge/FFMPEG-Latest-orange?logo=ffmpeg)](https://ffmpeg.org/)
[![YOSOYYO API](https://img.shields.io/badge/YOSOYYO-API-green?logo=api)](https://api-yosoyyo-api-ofc.onrender.com/)

## 🧪 Probando la versión 9.0.0-beta (migración a Zapo)

Estamos migrando la base de Baileys a [Zapo](https://zapo.to/). Si quieres probar la versión beta antes del lanzamiento oficial, clona la rama `9-beta`:

```sh
git clone -b 9-beta https://github.com/guiireal/takeshi-bot.git
```

Úsala bajo tu responsabilidad, puede contener inestabilidades.

## Desarrollada desde cero, en vídeo

[CREANDO UN BOT DE WHATSAPP DESDE CERO (GUÍA DEFINITIVA) - BASE COMPLETA + 6 COMANDOS - JAVASCRIPT](https://youtu.be/6zr2NYIYIyc)

![Logger](./assets/images/logger.png)

## 📋 Índice

1. [Idiomas disponibles](#-accede-al-takeshi-bot-en-otros-idiomas)
2. [Atención](#-atención)
3. [Sobre el proyecto](#sobre-este-proyecto)
4. [Instalación](#instalación-en-termux)
    - [En Termux](#instalación-en-termux)
    - [En las principales hosts de Brasil](#instalación-en-las-principales-hosts-de-brasil)
    - [En Windows](#instalación-en-windows)
    - [En VPS (Debian/Ubuntu)](#instalación-en-vps-debianubuntu)
5. [Diagrama de conexión](#diagrama-de-conexión)
6. [Algunos comandos necesitan API](#algunos-comandos-necesitan-api)
7. [Funcionalidades](#funcionalidades-generales)
    - [Funcionalidades generales](#funcionalidades-generales)
8. [Auto responder](#auto-responder)
9. [Menú del bot](#dónde-está-el-menú-del-bot)
10. [Mensajes de bienvenida](#dónde-modifico-el-mensaje-de-bienvenida-y-cuando-alguien-sale-del-grupo)
11. [Diagrama de cómo funcionan los comandos](#diagrama-de-cómo-funcionan-los-comandos)
12. [Diagrama de cómo funcionan los middlewares](#diagrama-de-cómo-funcionan-los-middlewares-interceptores-de-recepción-y-salida)
13. [Custom Middleware - Personaliza el bot sin modificar archivos principales](#custom-middleware---personaliza-el-bot-sin-modificar-archivos-principales)
14. [Estructura de carpetas](#estructura-de-carpetas)
15. [Actualizar el bot](#actualizar-el-bot)
16. [Pruebas](#pruebas)
17. [Errores comunes](#errores-comunes)
18. [Suscríbete al canal](#suscríbete-al-canal)
19. [Contribuyendo con el proyecto](#contribuyendo-con-el-proyecto)
20. [Licencia y disclaimer](#licencia)

## 🌐 Accede al Takeshi Bot en otros idiomas

- 🇪🇸 [**Versión en Español**](https://github.com/guiireal/takeshi-bot-espanol)

## ⚠ Atención

No ofrecemos soporte gratuito si has adquirido esta base a través de terceros y has pagado por ella.
Este bot siempre ha sido y siempre será **gratuito**.
Si has pagado para usar este bot, tal como está hoy, ten en cuenta que **te han engañado**.
No tenemos ningún vínculo con terceros y no nos hacemos responsables por ello; tampoco ofrecemos soporte en esas condiciones.
La API externa usada por los comandos del bot es [YOSOYYO](https://api-yosoyyo-api-ofc.onrender.com/), que ha sustituido por completo a las anteriores.

## Sobre este proyecto

Este proyecto no tiene ningún vínculo oficial con WhatsApp. Se desarrolló de forma independiente para interacciones automatizadas mediante la plataforma.

No nos hacemos responsables de ningún uso indebido de este bot. Es responsabilidad exclusiva del usuario garantizar que su uso cumpla con los términos de servicio de WhatsApp y la legislación vigente.

## Instalación en Termux (nuevo vídeo tutorial: [https://youtu.be/-yjn1Xe3ltg](https://youtu.be/-yjn1Xe3ltg))

1 - Abre Termux y ejecuta los comandos de abajo.
_¿No tienes Termux? [Haz clic aquí y descarga la última versión](https://www.mediafire.com/file/wxpygdb9bcb5npb/Termux_0.118.3_Dev_Gui.apk) o [haz clic aquí y descarga la versión de Play Store](https://play.google.com/store/apps/details?id=com.termux) si la versión anterior de MediaFire no funciona._

```sh
pkg upgrade -y && pkg update -y && pkg install git -y && pkg install nodejs-lts -y && pkg install ffmpeg -y
```

2 - Habilita el acceso a la carpeta storage en Termux.

```sh
termux-setup-storage
```

3 - Elige una carpeta de tu preferencia para colocar los archivos del bot.

Carpetas más utilizadas:

- /sdcard
- ~/storage/emulated/0
- ~/storage/emulated/0/Download (muy común cuando descargas el bot en .zip)

En nuestro ejemplo, vamos a `~/storage`

```sh
cd ~/storage
```

4 - Clona el repositorio.

```sh
git clone https://github.com/guiireal/takeshi-bot.git
```

5 - Entra en la carpeta clonada.

```sh
cd takeshi-bot
```

6 - Habilita permisos de lectura y escritura (haz este paso solo 1 vez).

```sh
chmod -R 755 ./*
```

7 - Instala las dependencias del proyecto.

Si elegiste una carpeta de almacenamiento compartido (como `/sdcard`, `~/storage/emulated/0` o la carpeta `Download`), usa la opción `--no-bin-links`, porque este tipo de almacenamiento no admite enlaces simbólicos y el `npm install` normal fallará:

```sh
npm install --no-bin-links
```

Si usaste una carpeta interna de Termux (fuera de `~/storage`), puedes instalar normalmente:

```sh
npm install
```

8 - Ejecuta el bot.

```sh
npm start
```

9 - Introduce el número de teléfono y pulsa `enter`.

10 - Introduce en tu WhatsApp el código que aparece en Termux, [mira aquí si no encuentras esa opción](https://youtu.be/6zr2NYIYIyc?t=5395).

11 - Espera 10 segundos y después escribe `CTRL + C` para detener el bot.

Después, configura el archivo `config.js` que está dentro de la carpeta `src`.

```js
// Prefijo predeterminado de los comandos.
export const PREFIX = "/";

// Emoji del bot (cámbialo si prefieres).
export const BOT_EMOJI = "🤖";

// Nombre del bot (cámbialo si prefieres).
export const BOT_NAME = "Dani Bot";

// LID del bot (en este caso, el que ejecutará el bot).
// Para obtener el LID del bot, usa el comando <prefixo>lid respondiendo a un mensaje del número del bot
// Sustituye <prefixo> por el prefijo del bot (p. ej.: /lid).
export const BOT_LID = "12345678901234567890@lid";

// LID del dueño del bot (¡en este caso, el tuyo!).
// Para obtener el LID del dueño del bot, usa el comando <prefixo>meu-lid
// Sustituye <prefixo> por el prefijo del bot (p. ej.: /meu-lid).
export const OWNER_LID = "12345678901234567890@lid";
```

12 - Inicia el bot de nuevo.

```sh
npm start
```

## Instalación en las principales hosts de Brasil

Las principales hosts ya ofrecen Takeshi como **bot predeterminado**, ¡no es necesaria ninguna instalación manual!

**Hosts compatibles**:

| Bronxys | NexFuture | Speed Cloud |
|---------|-----------|-------------|
| [Grupo oficial](https://chat.whatsapp.com/HWeFfnUNR2mBGEw3F9GF5G) | [Grupo oficial](https://chat.whatsapp.com/Fl5FzZQC00J5CZp07AZVwQ?mode=r_c) | [Grupo oficial](https://chat.whatsapp.com/HsZDn6DJrx34z5lbNbNB2M) |
| [![Bronxys](./assets/images/bronxys.png)](https://bronxyshost.com/) | [![NexFuture](./assets/images/nexfuture.png)](https://nexfuture.com.br/) | [![Speed Cloud](./assets/images/speed-cloud.png)](https://speedhosting.cloud/) |

| TED Host | Cebolinha Host | Lumina Cloud |
|----------|----------------|--------------|
| [Grupo oficial](https://chat.whatsapp.com/I4EpMkbeaxCI4z4gQ3Pdif) | [Grupo oficial](https://chat.whatsapp.com/CCf2Pw9guan12orwGg0TqC?mode=gi_t) | [Grupo oficial](https://chat.whatsapp.com/DRfvf9SfekaAAFCIR8lGbj) |
| [![TED Host](./assets/images/ted-host.png)](https://loja.tedhost.com.br/) | [![Cebolinha Host](./assets/images/cebolinha-host.jpeg)]( https://dash.cebolinhahost.com) | [![Lumina Cloud](./assets/images/lumina-logo.png)](https://loja.luminacloud.space/) |

| Raikken Host | LordeHost | Jexa for Developers |
|--------------|-----------|---------------------|
| [Grupo oficial](https://chat.whatsapp.com/BzSDYUHbjHGF6gQmJfh2C7?mode=gi_t) | [Grupo oficial](https://chat.whatsapp.com/ENkfT9rjBnG2sCJRp48hhb) | [Grupo oficial](https://chat.whatsapp.com/EDWFGZVri3gEaW2HJxK4YV) |
| [![Raikken](./assets/images/raikken-host.png)](https://painel.raikken.com.br) | [![LordeHost](./assets/images/lordehost.jpeg)](https://lordehost.com.br) | [![Jexa for Developers](./assets/images/jexa-for-developers.png)](https://devs.jexa.lat/) |

## Instalación en Windows

1 - Abre PowerShell como administrador.

Haz clic con el botón derecho en el menú Inicio y elige `Terminal (Admin)` o `Windows PowerShell (Admin)`.

2 - Instala Git, Node.js 24.x.x o superior y FFmpeg.

Si usas Windows 10 u 11 con `winget`, ejecuta:

```sh
winget install --id Git.Git -e
winget install --id OpenJS.NodeJS -e
winget install --id Gyan.FFmpeg -e
```

Si alguno de los comandos anteriores no funciona, instálalo manualmente:

- Git: [https://git-scm.com/downloads/win](https://git-scm.com/downloads/win)
- Node.js 24.x.x ou superior: [https://nodejs.org/en](https://nodejs.org/en)
- FFmpeg: [https://ffmpeg.org/download.html](https://ffmpeg.org/download.html)

3 - Cierra y vuelve a abrir PowerShell para actualizar el PATH.

4 - Verifica si Node.js, npm, Git y FFmpeg se instalaron.

```sh
node -v
npm -v
git --version
ffmpeg -version
```

El comando `node -v` debe mostrar una versión `v24.x.x`.

5 - Elige una carpeta para colocar los archivos del bot.

En el ejemplo siguiente usaremos el Escritorio:

```sh
cd $env:USERPROFILE\Desktop
```

6 - Clona el repositorio.

```sh
git clone https://github.com/guiireal/takeshi-bot.git
```

7 - Entra en la carpeta clonada.

```sh
cd takeshi-bot
```

8 - Instala las dependencias.

```sh
npm install
```

9 - Ejecuta el bot.

```sh
npm start
```

10 - El bot te pedirá que introduzcas tu número de teléfono.
Escríbelo **exactamente** como está en WhatsApp y solo números.

No añadas el noveno dígito en números que no sean de SP ni de RJ.

11 - Introduce el código de pareamiento en WhatsApp.

En WhatsApp, ve a `Dispositivos vinculados`, haz clic en `Vincular dispositivo` y después en `Vincular con número de teléfono`.

12 - Espera la conexión y escribe `CTRL + C` en PowerShell para detener el bot.

Después, configura el archivo `config.js` que está dentro de la carpeta `src`.

13 - Inicia el bot de nuevo.

```sh
npm start
```

## Instalación en VPS (Debian/Ubuntu)

1 - Abre un terminal nuevo y ejecuta los siguientes comandos.

```sh
sudo apt update && sudo apt upgrade && sudo apt-get update && sudo apt-get upgrade && sudo apt install ffmpeg
```

2 - Instala `curl` si no lo tienes.

```sh
sudo apt install curl
```

3 - Instala `git` si no lo tienes.

```sh
sudo apt install git
```

4 - Instala NVM.

```sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

5 - Actualiza el source de tu entorno

```sh
source ~/.bashrc
```

6 - Instala la versión 24 más reciente de Node.js.

```sh
nvm install 24
```

7 - Verifica si la versión se instaló y está activa.

```sh
node -v # Debe mostrar la versión 24
```

8 - Verifica si npm se instaló también.

```sh
npm -v # Debe mostrar la versión de npm
```

9 - Instala PM2 (recomendado).

```sh
npm install pm2 -g
```

10 - Clona el repositorio del bot donde quieras.

```sh
git clone https://github.com/guiireal/takeshi-bot.git
```

11 - Entra en la carpeta clonada.

```sh
cd takeshi-bot
```

12 - Instala las dependencias del proyecto.

```sh
npm install
```

13 - Escribe el siguiente comando.

```sh
npm start
```

14 - El bot te pedirá que introduzcas tu número de teléfono.
Escríbelo **exactamente** como está en WhatsApp y solo números.

No añadas el noveno dígito en números que no sean de SP ni de RJ.

![tutorial-vps-1](./assets/images/tutorial-vps-1.png)

15 - Conecta el bot en PM2

```sh
pm2 start npm --name "takeshi-bot" -- start
```

16 - El bot mostrará un **código de pareamiento** que debes introducir en `Dispositivos vinculados` en tu WhatsApp.

![tutorial-vps-2](./assets/images/tutorial-vps-2.png)

17 - Ve a `Dispositivos vinculados` en tu WhatsApp.

![tutorial-vps-3](./assets/images/tutorial-vps-3.png)

18 - Haz clic en `Vincular dispositivo`

![tutorial-vps-4](./assets/images/tutorial-vps-4.png)

19 - En la esquina inferior, haz clic en `Vincular con número de teléfono`

![tutorial-vps-5](./assets/images/tutorial-vps-5.png)

20 - Introduce el **código de pareamiento** que recibiste en el terminal, generado en el paso `16`.

![tutorial-vps-6](./assets/images/tutorial-vps-6.png)

21 - Después de eso, en el terminal que quedó detenido debe aparecer que **se conectó correctamente**

![tutorial-vps-7](./assets/images/tutorial-vps-7.png)

22 - Escribe `CTRL + C` para detener el bot.

23 - Ahora inícialo con `PM2`, ejecutando el siguiente código.

```sh
pm2 start npm --name "takeshi-bot" -- start
```

![tutorial-vps-8](./assets/images/tutorial-vps-8.png)

24 - Espera 10 segundos y después escribe `CTRL + C` para detener el bot.

Después, configura el archivo `config.js` que está dentro de la carpeta `src`.

```js
// Prefijo predeterminado de los comandos.
export const PREFIX = "/";

// Emoji del bot (cámbialo si prefieres).
export const BOT_EMOJI = "🤖";

// Nombre del bot (cámbialo si prefieres).
export const BOT_NAME = "Dani Bot";

// LID del bot (en este caso, el que ejecutará el bot).
// Para obtener el LID del bot, usa el comando <prefixo>lid respondiendo a un mensaje del número del bot
// Sustituye <prefixo> por el prefijo del bot (p. ej.: /lid).
export const BOT_LID = "12345678901234567890@lid";

// LID del dueño del bot (¡en este caso, el tuyo!).
// Para obtener el LID del dueño del bot, usa el comando <prefixo>meu-lid
// Sustituye <prefixo> por el prefijo del bot (p. ej.: /meu-lid).
export const OWNER_LID = "12345678901234567890@lid";
```

Recuerda sustituir los números anteriores por los tuyos, obviamente, y comprobar también que tu prefijo sea la barra /.

25 - Por último, ¡prueba el bot!

![tutorial-vps-9](./assets/images/tutorial-vps-9.png)

## Diagrama de conexión

[![diagram](https://mermaid.ink/img/pako:eNqdVc1u1DAQfpWpJSSQtqX7k_2JoChse-hh26qtWlTtxZtMs4bEXhxnVVpV4gDcOLQUDgipQnBAiBs3OO6b8AR9BMbJZvu3BYQPVmx_M558M9_4gPkqQOayBJ-mKH1cFDzUPO5KoMFTo2Qa91Dn6wHXRvhiwKWBRRwCT-Ds9OjLr-evz06Pf8KW8kdfryMfKpMjP7-DTf4Ek76we9eB216OO_4G231uEm8w6MoctqIMghqitveWtj2XYO-fQ1vFCtTEq68k-oaDVBMHDwoPt27B_cmAtfXlztLyugdbSzsX9nOoJiegw97tSnW-BJWanRznTn54UzSv3sKaFjEKzWGI-6BVwGVgo-sV_2rH-ReZzi4sEBEuyEEMiSEmzk9pn04J40KXLYpQ2BtBjn7EqBUEmVd7NNWf45TLrWJMuzv3bgNfwwDBH30PREhu0eYDeYzSqHP0tjdbeF5Ho7TkE4vbuOdCuVKtzTr1RvPO1PjPTk-OoKMSoyd2F2ymhXeJXxe8Hlmep9Sm18cojbi-19N3F7ZGHwFj4sKzwUd9lVBdZIUQqKTLMkw7ElTfOWx8qKHAjzETloufi7OYA3Vz9iyDvz68hPbYggpwV-iYbC4EeYnIMY82hr3RJ5VJTIt9HvCZq-RlwA0eDYk2TWmSvuAi-TNfmY2N6OHqJrRXV5bam97i6kz2f16oiEeMEIZ8opWcQhtFzEmIWeoREowHGvMLUAY3aWj05tFyx9uwIlra-IOMxgrKtPQXGZ28gBVqAgM9-r4nYvoiLWHyv_rJueZaY3iJREgsrck0QYyrA65QMlUNWeqLUpv5x8ysra-ubI5TYlvjY1u-iaFZyUhIzA4QeJhynbcQCiDhIU0XEgJTByuxUIuAuUanWGLUK2Jul-zAWnSZ6WOMXWYbR4C7PI2M7SCHZEYNeEepuLDUKg37zN3lUUKrdBBwUzwNk11NgaBuq1Qa5pZbzUrmhbkHbI_WzfpcrdGq1eabTtNpVSrVEnvG3Mb8XKPpVKpVakx1p1FvHpbYfnZvea5RL9drjfK8UynXW80Sw0CQNjr5-5Q9U4e_ARz-Fnw?type=png)](https://mermaid.live/edit#pako:eNqdVc1u1DAQfpWpJSSQtqX7k_2JoChse-hh26qtWlTtxZtMs4bEXhxnVVpV4gDcOLQUDgipQnBAiBs3OO6b8AR9BMbJZvu3BYQPVmx_M558M9_4gPkqQOayBJ-mKH1cFDzUPO5KoMFTo2Qa91Dn6wHXRvhiwKWBRRwCT-Ds9OjLr-evz06Pf8KW8kdfryMfKpMjP7-DTf4Ek76we9eB216OO_4G231uEm8w6MoctqIMghqitveWtj2XYO-fQ1vFCtTEq68k-oaDVBMHDwoPt27B_cmAtfXlztLyugdbSzsX9nOoJiegw97tSnW-BJWanRznTn54UzSv3sKaFjEKzWGI-6BVwGVgo-sV_2rH-ReZzi4sEBEuyEEMiSEmzk9pn04J40KXLYpQ2BtBjn7EqBUEmVd7NNWf45TLrWJMuzv3bgNfwwDBH30PREhu0eYDeYzSqHP0tjdbeF5Ho7TkE4vbuOdCuVKtzTr1RvPO1PjPTk-OoKMSoyd2F2ymhXeJXxe8Hlmep9Sm18cojbi-19N3F7ZGHwFj4sKzwUd9lVBdZIUQqKTLMkw7ElTfOWx8qKHAjzETloufi7OYA3Vz9iyDvz68hPbYggpwV-iYbC4EeYnIMY82hr3RJ5VJTIt9HvCZq-RlwA0eDYk2TWmSvuAi-TNfmY2N6OHqJrRXV5bam97i6kz2f16oiEeMEIZ8opWcQhtFzEmIWeoREowHGvMLUAY3aWj05tFyx9uwIlra-IOMxgrKtPQXGZ28gBVqAgM9-r4nYvoiLWHyv_rJueZaY3iJREgsrck0QYyrA65QMlUNWeqLUpv5x8ysra-ubI5TYlvjY1u-iaFZyUhIzA4QeJhynbcQCiDhIU0XEgJTByuxUIuAuUanWGLUK2Jul-zAWnSZ6WOMXWYbR4C7PI2M7SCHZEYNeEepuLDUKg37zN3lUUKrdBBwUzwNk11NgaBuq1Qa5pZbzUrmhbkHbI_WzfpcrdGq1eabTtNpVSrVEnvG3Mb8XKPpVKpVakx1p1FvHpbYfnZvea5RL9drjfK8UynXW80Sw0CQNjr5-5Q9U4e_ARz-Fnw)

## Algunos comandos necesitan API

El bot usa una única plataforma: **YOSOYYO**. Edita el archivo `config.js` dentro de la carpeta `src` y pega tu clave:

```js
export const YOSOYYO_API_KEY = "tu_api_key_aqui";
```

Consigue tu key en: [https://api-yosoyyo-api-ofc.onrender.com/](https://api-yosoyyo-api-ofc.onrender.com/)

También puedes cambiarla sin reiniciar con `/set-yosoyyo-api-token tu_api_key_aqui` (sustituye `/` por tu prefijo).

## Funcionalidades generales

| Función | Contexto | ¿Requiere la API YOSOYYO? |
| ------------ | --- | --- |
| Cambiar imagen del bot | Dueño | ❌ |
| Desactivar el bot en el grupo | Dueño | ❌ |
| Ejecutar comandos de infraestructura | Dueño | ❌ |
| Activar el bot en el grupo | Dueño | ❌ |
| Modificar el prefijo por grupo | Dueño | ❌ |
| Obtener el ID del grupo | Dueño | ❌ |
| Abrir grupo | Admin | ❌ |
| Advertir | Admin | ❌ |
| Programar mensaje | Admin | ❌ |
| Anti audio | Admin | ❌ |
| Anti documento | Admin | ❌ |
| Anti evento | Admin | ❌ |
| Anti llamada | Admin | ❌ |
| Anti imagen | Admin | ❌ |
| Anti enlace | Admin | ❌ |
| Anti sticker lottie | Admin | ❌ |
| Anti pago | Admin | ❌ |
| Anti producto | Admin | ❌ |
| Anti estado del grupo | Admin | ❌ |
| Anti sticker | Admin | ❌ |
| Anti vídeo | Admin | ❌ |
| Expulsar miembros | Admin | ❌ |
| Bloquear número en WhatsApp | Admin | ❌ |
| Eliminar mensajes | Admin | ❌ |
| Cerrar grupo | Admin | ❌ |
| Gestión de mensajes del auto-responder | Admin | ❌ |
| Activar/desactivar auto-responder | Admin | ❌ |
| Activar/desactivar bienvenida | Admin | ❌ |
| Activar/desactivar salida del grupo | Admin | ❌ |
| Limpiar chat | Admin | ❌ |
| Marcar ausencia (AFK) | Admin | ❌ |
| Mencionar a todos | Admin | ❌ |
| Cambiar nombre del grupo | Admin | ❌ |
| Mute/unmute | Admin | ❌ |
| Obtener el enlace del grupo | Admin | ❌ |
| Reactivar advertencia | Admin | ❌ |
| Eliminar advertencia | Admin | ❌ |
| Revelar | Admin | ❌ |
| Solo admins | Admin | ❌ |
| Ver saldo de la API YOSOYYO | Admin | ✅ |
| Difuminar imagen | Miembro | ❌ |
| Brat (imagen con texto) | Miembro | ✅ |
| Bratvid (sticker animado estilo brat) | Miembro | ✅ |
| Búsqueda de CEP | Miembro | ❌ |
| Comandos de diversión/bromas | Miembro | ❌ |
| DeepSeek | Miembro | ✅ |
| Envío de botones | Miembro | ✅ |
| Envío de listas | Miembro | ✅ |
| Reflejar imagen | Miembro | ❌ |
| Descarga de Facebook | Miembro | ✅ |
| Fake chat | Miembro | ❌ |
| Banner de bienvenida | Miembro | ✅ |
| Tarjeta de cumpleaños (imagen/vídeo) | Miembro | ✅ |
| Generar enlace | Miembro | ✅ |
| Imagen con contraste | Miembro | ❌ |
| Imagen pixelada | Miembro | ❌ |
| Imagen en blanco y negro | Miembro | ❌ |
| Información sobre un comando | Miembro | ❌ |
| Descarga de Instagram | Miembro | ✅ |
| Letras de canciones | Miembro | ✅ |
| Tarjeta de nivel | Miembro | ✅ |
| OCR (leer texto de imagen) | Miembro | ✅ |
| Ping | Miembro | ❌ |
| Descarga de Pinterest (carrusel) | Miembro | ✅ |
| Reproducir audio | Miembro | ✅ |
| Play vídeo | Miembro | ✅ |
| QR | Miembro | ✅ |
| Renombrar sticker | Miembro | ❌ |
| Ruleta en vídeo | Miembro | ✅ |
| Captura de web | Miembro | ✅ |
| Sticker | Miembro | ❌ |
| Sticker a imagen | Miembro | ❌ |
| Descarga de audio de TikTok | Miembro | ✅ |
| Descarga de vídeo de TikTok | Miembro | ✅ |
| Traducir texto | Miembro | ✅ |
| Transcribir audio | Miembro | ✅ |
| TTS (texto a audio) | Miembro | ✅ |
| YT MP3 | Miembro | ✅ |
| YT MP4 | Miembro | ✅ |
| YT list (vídeos/playlists) | Miembro | ✅ |
| YT search | Miembro | ✅ |

## Auto responder

Takeshi Bot incluye un auto-responder integrado; edita el archivo `./database/auto-responder.json`:

```json
[
    {
        "match": "Hola",
        "answer": "¡Hola, qué tal?"
    },
    {
        "match": "Qué tal",
        "answer": "Estoy bien, gracias por preguntar"
    },
    {
        "match": "Cómo te llamas",
        "answer": "Me llamo Dani Bot"
    }
]
```

## ¿Dónde está el menú del bot?

El menú del bot está dentro de la carpeta `src`, en el archivo llamado `menu.js`

## ¿Dónde modifico el mensaje de bienvenida y cuando alguien sale del grupo?

Los mensajes están dentro de la carpeta `src`, en el archivo llamado `messages.js`

## Diagrama de cómo funcionan los comandos

[![diagram](https://mermaid.ink/img/pako:eNqNVltrG0cU_isnCwGJqJJ2tZKtpTE4GwUMteVYlinFL6Pd0Xpb7Y48F9eJMeRCX_pSSqEPJRDSBAp9K6HQ9_0n_gPtT-iZ2YscW7KiBzGz831nznduuxdWwEJqeZagp4qmAX0ck4iT5DgF_BElWaqSCeX5fk64jIN4TlIJY0E5EAH_vf35A25U9o7H7DbsEZM56sOvcEi-o-Ik1s9uA_0kzIG_vIJtfqriMwYhA58lJA3RcM7YY5ICO8Or9f0NJHlI-e0FPB1v7z0ewtHQz36EXVxvw3gX_KFeDkv2_fvwsPrBeDTOXh7sDGGwd7Szfe0kB3MaSODRpOZ02g1wXP3X7dbzwyW-oCoP7H__-enq9fsqIEDTs5hAUKoouZrxxdaW4bQSmqplZs2pDiC6QicUCCBSkIgW6aFpuFzZo-Eh7B8M_cFodJeuQpIRV1_pgFNI0o7gw3gaBwQozDkLFCfAbotbrJBTqjwqqQKNQ8TVHIMjZPYOiMRcfwZnzuk0Pi9ZAeOcSga1Vn0pd_-mf3BsmUBbyxy9GXQltMjE-3LCW1tYky9B8KCFlrQp0WLfp5S3VhySMInTVYcJ1e3UWhOsqzc_wCANWCo5Ux4UJO1-81uxNlRnLMj-BEkTmFOexEJk79lniN6vwDAhgpKQQEqwR4UkeRyuXvwOuXJ4CCL7iP2ZmiadMFkBcvUIMAuhj02yK0AhBhGnisxw6nBQ6wq66GMYfD3wx4d31bQp564u7M7Kms7HRqeo68E5DZTUhUIWY2dtTRsT_glJTFN-mpZl1xr8sLqi4JSdLVWo6xvzzRahFhiOAzqfPYOamSIc0WLOMB31TzA7CY6EChPrXbJAEB4JqOG_wjslE9fULUAUEhIL6LYfwFSl2R_Z31Tk_hBxb5kwlFMG4avsY6QLb2HXqPNWRsFugk-weSNSOAsFxbjjNGFX34v5kPRcGqOlYWEQnSb2hp6qBftBDlztpqnuKlJPOEuexDNay-mNnF1fU4EHg9H-cHS49jVh6u-O0tOD3wP32kw1SU1DerPCciROkL8KuXmQVr1_8qFxZFq_el-UBXOvUmc1rIjHoeVJrmgDJyLHzOPWutCQY0ue0IQeWx4uQzolaib1wLxEGr6lv2EsKZk4mKITy5uSmcCdmodElh8P1VOOF1LuM5VKy3PaTs9YsbwL6xz3bq_Z6fW7tuM6G92O7XQb1jPLs-1e0-72-z27t9F3Hdu-bFjPzb120-1vbvZdt9tpu5sbbbRGw1gyvpt_wpgvmcv_AYwQ1RY?type=png)](https://mermaid.live/edit#pako:eNqNVltrG0cU_isnCwGJqJJ2tZKtpTE4GwUMteVYlinFL6Pd0Xpb7Y48F9eJMeRCX_pSSqEPJRDSBAp9K6HQ9_0n_gPtT-iZ2YscW7KiBzGz831nznduuxdWwEJqeZagp4qmAX0ck4iT5DgF_BElWaqSCeX5fk64jIN4TlIJY0E5EAH_vf35A25U9o7H7DbsEZM56sOvcEi-o-Ik1s9uA_0kzIG_vIJtfqriMwYhA58lJA3RcM7YY5ICO8Or9f0NJHlI-e0FPB1v7z0ewtHQz36EXVxvw3gX_KFeDkv2_fvwsPrBeDTOXh7sDGGwd7Szfe0kB3MaSODRpOZ02g1wXP3X7dbzwyW-oCoP7H__-enq9fsqIEDTs5hAUKoouZrxxdaW4bQSmqplZs2pDiC6QicUCCBSkIgW6aFpuFzZo-Eh7B8M_cFodJeuQpIRV1_pgFNI0o7gw3gaBwQozDkLFCfAbotbrJBTqjwqqQKNQ8TVHIMjZPYOiMRcfwZnzuk0Pi9ZAeOcSga1Vn0pd_-mf3BsmUBbyxy9GXQltMjE-3LCW1tYky9B8KCFlrQp0WLfp5S3VhySMInTVYcJ1e3UWhOsqzc_wCANWCo5Ux4UJO1-81uxNlRnLMj-BEkTmFOexEJk79lniN6vwDAhgpKQQEqwR4UkeRyuXvwOuXJ4CCL7iP2ZmiadMFkBcvUIMAuhj02yK0AhBhGnisxw6nBQ6wq66GMYfD3wx4d31bQp564u7M7Kms7HRqeo68E5DZTUhUIWY2dtTRsT_glJTFN-mpZl1xr8sLqi4JSdLVWo6xvzzRahFhiOAzqfPYOamSIc0WLOMB31TzA7CY6EChPrXbJAEB4JqOG_wjslE9fULUAUEhIL6LYfwFSl2R_Z31Tk_hBxb5kwlFMG4avsY6QLb2HXqPNWRsFugk-weSNSOAsFxbjjNGFX34v5kPRcGqOlYWEQnSb2hp6qBftBDlztpqnuKlJPOEuexDNay-mNnF1fU4EHg9H-cHS49jVh6u-O0tOD3wP32kw1SU1DerPCciROkL8KuXmQVr1_8qFxZFq_el-UBXOvUmc1rIjHoeVJrmgDJyLHzOPWutCQY0ue0IQeWx4uQzolaib1wLxEGr6lv2EsKZk4mKITy5uSmcCdmodElh8P1VOOF1LuM5VKy3PaTs9YsbwL6xz3bq_Z6fW7tuM6G92O7XQb1jPLs-1e0-72-z27t9F3Hdu-bFjPzb120-1vbvZdt9tpu5sbbbRGw1gyvpt_wpgvmcv_AYwQ1RY)

## Diagrama de cómo funcionan los middlewares (interceptores) de recepción y salida

[![diagram](https://mermaid.ink/img/pako:eNqtld9qE0EUxl_lOFBoIW2TzV8WrU2tFKVJa9uAltycZE_TwexMnJ2NtaXghQqiIPXCC1FELIgXeq3XeZO-gD6Cs7NJtmmTBsG9CDsz5zvn7De_yRyxpvSIuSygRyGJJq1ybCn06wLMg6GWIvQbpOJxB5XmTd5BoaHs-VwABvDn08mPeHQ5aEXqOOT0HezgQwr2eTR3ObAWkOonO4Wq7EqokN9Qst5PWpWaQHZNkK2UiuJdE_3-KdyrlaurG1BeX6v1XlbgdnVnqwwbNdgu3wEzv7ZV29wYpJmZgRvD54IkWYhjFTU1qFZj1smmU-Dkop98fi5enNzT2YfnUG63wt43H0hohSAktFTYkYkyebPK-aUlY4prBsYOKRCW78reFwl4SWjCBsGrpE2DCGbbAM_Vk-G4OueEKxKD-S4XnrGbAt37DKh5Fz28eb2hFpdmm9JH4UkXFh9T2wzMN4q5cTmxrUeS9dMkARcKb1ILwScRYIt88AgaiXhUlDhrhdthI9Bch9y1HR4J09QxnL14C9aneNI6Fc9Wo6a9S-Yl7QzoOXkFdbZCvm1CwqjrcP_B7rU6m9RZstsWV9_iGkFDDRp-ZSKmdkAjbnkUjDXswrefPfv1--cbqEad7eEhiBEBCS8e2JerGI9Ow2TC-3BbzKcT_vH1kPAA-RinJ_C9Rb5JBssVVBzHyKbQbWpNY7tyjq4Ae989nII4HXB9Fd9jEv4z5manO-TxKRs9GXJr179Dbq0fUh57Hlk4FEWAT-a7L48AX7PRfbSF1HyPN7H31SB5ge8xbv1fzCdu_Dr3O6YYejI6WecsmzVtUdtigF2zL6E2mVNAujk3PDnAUqyluMdcrUJKMZ-Uj9GQHUUxdab3yac6c82rR3sYtnXk27GRmctrV0p_oDT_vq195u6hcSPFwo6HenCjDmeVqUjqlgyFZq6TLuVsFuYesQPmZorFhYKTzWSK6Wwpn8s4ZvUJc-cLhYVizsmWSvlC2kk72exxih3awpmFfM4pFLJ5s54pFfMpZljTUlXie91e78d_AUVrgqU?type=png)](https://mermaid.live/edit#pako:eNqtld9qE0EUxl_lOFBoIW2TzV8WrU2tFKVJa9uAltycZE_TwexMnJ2NtaXghQqiIPXCC1FELIgXeq3XeZO-gD6Cs7NJtmmTBsG9CDsz5zvn7De_yRyxpvSIuSygRyGJJq1ybCn06wLMg6GWIvQbpOJxB5XmTd5BoaHs-VwABvDn08mPeHQ5aEXqOOT0HezgQwr2eTR3ObAWkOonO4Wq7EqokN9Qst5PWpWaQHZNkK2UiuJdE_3-KdyrlaurG1BeX6v1XlbgdnVnqwwbNdgu3wEzv7ZV29wYpJmZgRvD54IkWYhjFTU1qFZj1smmU-Dkop98fi5enNzT2YfnUG63wt43H0hohSAktFTYkYkyebPK-aUlY4prBsYOKRCW78reFwl4SWjCBsGrpE2DCGbbAM_Vk-G4OueEKxKD-S4XnrGbAt37DKh5Fz28eb2hFpdmm9JH4UkXFh9T2wzMN4q5cTmxrUeS9dMkARcKb1ILwScRYIt88AgaiXhUlDhrhdthI9Bch9y1HR4J09QxnL14C9aneNI6Fc9Wo6a9S-Yl7QzoOXkFdbZCvm1CwqjrcP_B7rU6m9RZstsWV9_iGkFDDRp-ZSKmdkAjbnkUjDXswrefPfv1--cbqEad7eEhiBEBCS8e2JerGI9Ow2TC-3BbzKcT_vH1kPAA-RinJ_C9Rb5JBssVVBzHyKbQbWpNY7tyjq4Ae989nII4HXB9Fd9jEv4z5manO-TxKRs9GXJr179Dbq0fUh57Hlk4FEWAT-a7L48AX7PRfbSF1HyPN7H31SB5ge8xbv1fzCdu_Dr3O6YYejI6WecsmzVtUdtigF2zL6E2mVNAujk3PDnAUqyluMdcrUJKMZ-Uj9GQHUUxdab3yac6c82rR3sYtnXk27GRmctrV0p_oDT_vq195u6hcSPFwo6HenCjDmeVqUjqlgyFZq6TLuVsFuYesQPmZorFhYKTzWSK6Wwpn8s4ZvUJc-cLhYVizsmWSvlC2kk72exxih3awpmFfM4pFLJ5s54pFfMpZljTUlXie91e78d_AUVrgqU)

## Custom Middleware - Personaliza el bot sin modificar archivos principales

El archivo `src/middlewares/customMiddleware.js` permite añadir lógica personalizada sin tocar los archivos principales del bot.

### ¿Cuándo usarlo?

- ✅ Añadir comportamientos personalizados
- ✅ Crear registros personalizados
- ✅ Implementar lógica específica por grupo
- ✅ Reaccionar a eventos automáticos

### Ejemplos prácticos

#### Ejemplo 1: Reaccionar automáticamente a mensajes

```javascript
export async function customMiddleware({ socket, webMessage, type, commonFunctions }) {
  if (type === "message" && commonFunctions) {
    const { userMessageText } = commonFunctions;
    if (userMessageText?.toLowerCase() === "hola") {
      await socket.sendMessage(webMessage.key.remoteJid, {
        react: { text: "👋", key: webMessage.key }
      });
    }
  }
}
```

#### Ejemplo 2: Registro cuando alguien entra en el grupo

```javascript
export async function customMiddleware({ webMessage, type, action }) {
  if (type === "participant" && action === "add") {
    console.log("Nuevo miembro:", webMessage.messageStubParameters[0]);
  }
}
```

#### Ejemplo 3: Mensaje personalizado en un grupo específico

```javascript
export async function customMiddleware({ type, action, commonFunctions }) {
  const grupoVIP = "120363123456789012@g.us";
  
  if (type === "participant" && action === "add" && commonFunctions?.remoteJid === grupoVIP) {
    const { sendReply } = commonFunctions;
    await sendReply("🎉 ¡Bienvenido al grupo VIP!");
  }
}
```

#### Ejemplo 4: Usar funciones avanzadas del bot

```javascript
export async function customMiddleware({ type, commonFunctions }) {
  if (type === "message" && commonFunctions) {
    const {
      sendReply,
      sendSuccessReply,
      args,
      userMessageText,
      isImage,
      downloadImage,
    } = commonFunctions;
    
    // Tu lógica personalizada aquí
  }
}
```

### Parámetros disponibles

| Parámetro | Tipo | Descripción |
|-----------|------|----------|
| `socket` | Object | Socket de Baileys para enviar mensajes |
| `webMessage` | Object | Mensaje completo de WhatsApp |
| `type` | String | "message" o "participant" |
| `commonFunctions` | Object/null | Todas las funciones del bot (null para eventos de participantes) |
| `action` | String | "add" o "remove" (solo en eventos de participantes) |
| `data` | String | Datos del participante (solo en eventos de participantes) |

## Estructura de carpetas

- 📁 .github ➔ _flujos de CI/CD y archivo para el agente de Copilot_
- 📁 assets ➔ _archivos multimedia_
  - 📁 auth ➔ _archivos de la conexión del bot_
  - 📁 images ➔ _archivos de imagen_
    - 📁 funny ➔ _gifs de comandos de diversión_
  - 📁 samples ➔ _archivos de ejemplo para pruebas_
  - 📁 temp ➔ _archivos temporales_
- 📁 database ➔ _archivos de datos_
- 📁 diagrams ➔ _diagramas de flujos de datos y ejecución del bot_
- 📁 node_modules ➔ _módulos de Node.js_
- 📁 scripts ➔ _scripts de apoyo, incluido el parche de botones y listas de Baileys_
- 📁 src ➔ _código fuente del bot (normalmente trabajarás más aquí)_
  - 📁 @types ➔ _carpeta con las definiciones de tipos_
  - 📁 commands ➔ _carpeta con los comandos_
    - 📁 admin ➔ _carpeta con los comandos administrativos_
    - 📁 member ➔ _carpeta con los comandos generales (todos pueden usarlos)_
      - 📁 exemplos ➔ _carpeta de ejemplos solo para explorar y reutilizar en comandos propios_
    - 📁 owner ➔ _carpeta con los comandos del dueño (grupo y bot)_
    - 📝🤖-como-criar-comandos.js ➔ _archivo de ejemplo de cómo crear un comando_
  - 📁 errors ➔ _clases de errores usadas en los comandos_
  - 📁 middlewares ➔ _interceptores de solicitudes_
  - 📁 services ➔ _servicios varios_
  - 📁 test ➔ _pruebas_
  - 📁 utils ➔ _utilidades_
  - 📝 config.js ➔ _archivo de configuración del bot_
  - 📝 connection.js ➔ _script de conexión del bot con la biblioteca Baileys_
  - 📝 index.js ➔ _script de punto de entrada del bot_
  - 📝 loader.js ➔ _script de carga de funciones_
  - 📝 menu.js ➔ _menú del bot_
  - 📝 messages.js ➔ _archivos de mensajes de bienvenida y salida_
  - 📝 test.js ➔ _script de pruebas_
- 📝 .gitignore ➔ _archivo para evitar subir ciertas carpetas a GitHub_
- 📝 ⚡-cases-estao-aqui.js ➔ _easter egg_
- 📝 AGENTS.md ➔ _archivo de instrucciones para IAs_
- 📝 CLAUDE.md ➔ _archivo de instrucciones para la IA Claude_
- 📝 GEMINI.md ➔ _archivo de instrucciones para la IA Gemini_
- 📝 CONTRIBUTING.md ➔ _guía de contribución_
- 📝 LICENSE ➔ _archivo de licencia_
- 📝 package-lock.json ➔ _archivo de caché de las dependencias del bot_
- 📝 package.json ➔ _archivo de definición de las dependencias del bot_
- 📝 README.md ➔ _esta documentación_
- 📝 reset-qr-auth.sh ➔ _archivo para eliminar las credenciales del bot_
- 📝 update.sh ➔ _archivo de actualización del bot_

## Actualizar el bot

Ejecuta `bash update.sh`

## Pruebas

Ejecuta `npm run test:all`

## Errores comunes

### 📁 Operación denegada al extraer la carpeta

El error siguiente se produce al descargar el archivo ZIP directamente en el móvil con algunas versiones del APK de ZArchiver y también en móviles sin root.

Para solucionarlo, sigue el [tutorial de instalación mediante git clone](#instalación-en-termux).

![error común 1](./assets/images/erro-comum-1.jpg)

### 🔄 Eliminación de los archivos de sesión y nueva conexión

Si se produce algún error de conexión, escribe el siguiente comando:

```sh
bash reset-qr-auth.sh
```

Después, elimina el dispositivo en WhatsApp yendo a la configuración de WhatsApp en "Dispositivos vinculados" y repite
el procedimiento de iniciar el bot con `npm start`.

### ⏱️ Error `rate-overlimit` tras mucho tiempo sin conexión

Cuando el bot permanece apagado mucho tiempo (por ejemplo, horas o un día entero), al volver a encenderlo puede intentar procesar muchos mensajes acumulados a la vez.
Esto puede provocar un error de `rate-overlimit` durante la sincronización.

![error común 3](./assets/images/erro-comum-3.png)

Para corregirlo, reinicia la autenticación de Baileys:

```sh
bash reset-qr-auth.sh
```

A continuación, vincula el número de nuevo en WhatsApp en "Dispositivos vinculados".

### 🔐 Permission denied (permiso denegado) al acceder a `cd /sdcard`

![error común 2](./assets/images/erro-comum-2.png)

Abre Termux, escribe `termux-setup-storage` y después acepta los permisos

### ⚙️ Configuras la API Key de YOSOYYO, el prefijo, etc., y el bot no lo reconoce

Comprueba que no tengas dos Takeshi ejecutándose en tu móvil; mucha gente descarga el zip y sigue el tutorial, pero **el tutorial no explica la instalación mediante zip, sino mediante git clone**.

Normalmente, quienes cometen este error acaban con dos bots:

1. El primero dentro de `/sdcard`
2. El segundo en la carpeta `/storage/emulated/0/Download`, que en el zip aparece como `takeshi-bot-main`

Debes eliminar uno de los bots y configurar y ejecutar **solo uno**

## 🌐 API local (Termux)

El bot expone una API HTTP **solo en `127.0.0.1`**, protegida por token. Se inicia automáticamente junto con el bot.

- Dirección: `http://127.0.0.1:3700`
- Configuración: `src/config.js` (`LOCAL_API_ENABLED`, `LOCAL_API_HOST`, `LOCAL_API_PORT`, `LOCAL_API_TOKEN`)
- Si `LOCAL_API_TOKEN` está vacío, el bot genera un token, lo guarda en `database/config.json` y muestra el token en el terminal.

Endpoints:

| Método | Endpoint | Descripción |
| --- | --- | --- |
| `GET` | `/health` | Estado básico del proceso |
| `GET` | `/status` | Estado de la conexión de WhatsApp y estadísticas del bot |
| `GET` | `/config` | Configuración pública (sin tokens) |
| `POST` | `/send` | Envía texto: `{ "jid": "5511999999999", "text": "hola" }` |
| `GET` | `/groups` | Lista los grupos, el prefijo y el estado de cada uno |

Ejemplo:

```sh
curl -H "Authorization: Bearer SEU_TOKEN" http://127.0.0.1:3700/status
curl -X POST -H "Authorization: Bearer SEU_TOKEN" -H "Content-Type: application/json" \
  -d '{"jid":"5511999999999","text":"Mensaje vía API"}' \
  http://127.0.0.1:3700/send
```

## ⚡ API YOSOYYO (descargas, IA, stickers y utilidades)

Configura tu clave en `src/config.js`:

```js
export const YOSOYYO_API_KEY = "tu_api_key_aqui";
```

O cambia la clave en caliente con `/set-yosoyyo-api-token tu_api_key_aqui` (sustituye `/` por tu prefijo). Consigue tu key en [https://api-yosoyyo-api-ofc.onrender.com/](https://api-yosoyyo-api-ofc.onrender.com/).

Comandos que usan YOSOYYO: `yt-mp3`, `yt-mp4`, `yt-shorts`, `yt-search`, `yt-list`, `play-audio`, `play-video`, `facebook`, `instagram`, `tik-tok`, `tik-tok-audio`, `tik-tok-search`, `pinterest`, `spotify-search`, `spotify-dl`, `mediafire`, `fb-stalk`, `to-url`, `gerar-link`, `brat`, `bratvid`, `stickerpack`, `stickerpack-detail`, `deepseek`, `tts`, `transcrever`, `saldo`, `qr`, `lyrics`, `translate`, `ocr`, `ssweb`, `levelcard`, `birthday`, `birthdayvid`, `ruleta` y `banner`.

> YOSOYYO no ofrece endpoints equivalentes para X/Twitter, `attp`, `ttp`, efectos de canvas antiguos, generación de imágenes con IA (Flux/Gemini/GPT), `removebg` ni `to-gif`, por lo que esos comandos se han eliminado. El bot ya no depende de ninguna otra API de pago.

## Suscríbete al canal

[![YouTube](https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/@devgui_?sub_confirmation=1)

## Contribuyendo con el proyecto

Aunque Takeshi es de código abierto, las contribuciones externas han finalizado.

Con el avance de las IAs, el reto de programar ha sido sustituido por la creación de prompts. Valoro la autoría y la identidad del proyecto. No tiene sentido entrar en un ciclo de revisión de códigos generados por IA que descaracterizan la lógica que hemos construido con el tiempo, por muy buenos que sean: se pierden el factor humano y la creatividad.
Cualquiera puede crear código con IA; ya no hay valor genuino en contribuir con código, lo que hace insostenible el proceso de revisión y mantenimiento.

El proyecto sigue activo, pero ahora como un esfuerzo individual. 
Siéntete libre de estudiar el código o hacer un fork para uso personal.

Usar IA no es malo, en absoluto, pero en proyectos de código abierto son más importantes la identidad, la autoría y el esfuerzo genuino por aportar soluciones.

## Licencia

[GPL-3.0](https://github.com/guiireal/takeshi-bot/blob/main/LICENSE)

Este proyecto está licenciado bajo la Licencia Pública General de GNU (GPL-3.0).
Esto significa que:

- Puedes usar este código como quieras, tanto para proyectos personales como comerciales.
- Puedes modificar el código para adaptarlo a tus necesidades.
- Puedes compartir o vender el código, incluso modificado, pero debes:
  - Mantener los créditos del autor original (Guilherme França - Dev Gui).
  - Poner el código modificado a disposición bajo la misma licencia GPL-3.0.

Lo que no puedes hacer:

- No puedes convertir este código en algo propietario (cerrado) ni impedir que otras personas accedan a él o lo usen.

Esta licencia garantiza que todos tengan acceso al código fuente y puedan colaborar libremente, fomentando el intercambio y la mejora del proyecto.
