---
name: pterodactyl-specialist
description: >-
    Especialista en Pterodactyl, con instrucciones detalladas paso a paso sobre gestión de servidores, consolas, archivos, bases de datos, bots y APIs.
---

# 🦅 Pterodactyl Panel: Guía Definitiva del Especialista

**Pterodactyl** es el panel de gestión de servidores más utilizado del mercado (lo usan aproximadamente el 95 % de las empresas de alojamiento). Esta guía recopila todos los conocimientos necesarios para operar desde servidores de juegos hasta instancias de bots y APIs.

---

## 📊 1. Resumen y supervisión (panel de control)

La pantalla de inicio (**Consola/Inicio**) es tu «panel de instrumentos». Aquí supervisas el estado de tu máquina en tiempo real:

| Elemento | Descripción |
| :--- | :--- |
| **Estado del servidor** | Nombre, icono y dirección IP estática de tu máquina. |
| **CPU (procesamiento)** | Uso en tiempo real y límite total (p. ej., 100 % = 1 núcleo). |
| **Memoria (RAM)** | Consumo actual frente al total asignado. |
| **Disco (almacenamiento)** | Espacio ocupado por los archivos de tu proyecto. |
| **Red** | Velocidades de subida y bajada de datos. |
| **Uptime** | Tiempo total que el servidor ha estado funcionando sin interrupción. |

---

## 🎮 2. Controles básicos y consola (CMD)

### Botones de comando
*   **Iniciar:** Inicia el proceso de arranque del contenedor.
*   **Reiniciar:** Fuerza el apagado y vuelve a iniciar (ideal para aplicar cambios).
*   **Detener:** Termina todos los procesos de forma ordenada.

### Consola de comandos
La **Consola** es el corazón de la interacción. Muestra registros en tiempo real y permite ejecutar comandos (funciones como CMD o Terminal en tu PC).
*   **Interactividad:** Escribe comandos directamente en la barra inferior para realizar acciones en el servidor.
*   **Respuesta:** Los errores de scripts, los registros de conexión y el estado de inicialización aparecen aquí.

---

## 📁 3. Gestión de archivos (Archivos/SFTP)

La pestaña **Archivos** contiene toda la estructura de tu servidor.

### Operaciones internas
*   **Subir:** Envía archivos directamente desde el navegador (recomendado para archivos pequeños o medianos).
*   **Descomprimir:** Extrae archivos `.zip`, `.tar.gz` o `.rar` directamente en el servidor.
*   **Gestión:** Crea nuevos archivos (**Nuevo archivo**) o carpetas (**Crear directorio**) para organizar tu proyecto.

### Acceso SFTP (FileZilla/WinSCP)
Para transferencias grandes, usa la dirección SFTP indicada en la configuración:
*   **Credenciales:** Host, puerto (normalmente `2022`), usuario y la misma contraseña del panel.
*   **Seguridad:** Prefiere el gestor interno para evitar vulnerabilidades de software de terceros.

---

## 💾 4. Bases de datos

Se usan para almacenar datos persistentes (como sistemas de rangos, economía o registros).
1.  **Creación:** En **Bases de datos**, haz clic en `Nueva base de datos`.
2.  **Configuración:** El panel proporcionará las credenciales (host, puerto, usuario, contraseña). 
3.  **Acceso:** Usa estos datos en tu `config.js` o `.env` para conectar tu bot a la base de datos.

---

## 🛡️ 5. Copias de seguridad y seguridad

### Sistema de copias de seguridad
*   **Crear:** Pon un nombre y elige si quieres ignorar archivos pesados (como `node_modules`).
*   **Bloquear:** La función de bloqueo evita que se elimine accidentalmente una copia importante.
*   **Restaurar:** Revierte todos los archivos al estado exacto en que estaban cuando se creó la copia.

### Actividad
Un registro de auditoría que anota **quién** hizo **qué** y **cuándo**. Imprescindible para supervisar los cambios realizados por los subusuarios.

---

## 👥 6. Subusuarios (Usuarios)

Permite dar acceso a colaboradores sin compartir tu contraseña principal.
*   **Permisos:** Puedes ser muy granular y dar acceso solo a la «Consola» o solo a «Archivos».
*   **Invitación:** Basta con introducir el correo del colaborador y seleccionar los privilegios.

---

## 🚀 7. Alojar bots y APIs (Node.js/Python)

Pterodactyl es excelente para ejecutar aplicaciones modernas con este flujo de trabajo:

### 7.1 Preparación y subida
1.  **Limpieza:** Elimina la carpeta local `node_modules` antes de comprimir en `.zip` (para una subida más rápida).
2.  **Subida:** Envía el `.zip` mediante la pestaña **Archivos**.
3.  **Extracción:** Usa `Descomprimir` y mueve los archivos a la raíz si están dentro de una subcarpeta.

### 7.2 Configuración de inicio
*   **Imagen Docker:** Asegúrate de que la imagen coincida con la versión de tu lenguaje (p. ej., Node.js 22).
*   **Comando de inicio:** Normalmente `npm start` o `node index.js`.
*   **Variables:** Configura aquí los tokens de API y los puertos para mantener tu código limpio.

### 7.3 Puerto de red (asignación de puertos)
Si es una API web, tu aplicación debe escuchar en el puerto exacto que proporciona el host (mostrado en la Consola). Ejemplo: `app.listen(process.env.PORT || 4000)`.

---

## 🤖 8. Uso de bots preinstalados (biblioteca)

Algunos hosts ofrecen la «instalación con un clic» para bots populares (Baileys, Web JS).
1.  **Inicio:** Selecciona el bot deseado en la lista desplegable.
2.  **Vinculación:** En la consola, el bot generará un **código QR** o un **código de pareamiento**.
3.  **Conexión:** En WhatsApp, ve a `Dispositivos vinculados > Vincular con número de teléfono` e introduce el código mostrado en el panel.

---

## ⏲️ 9. Automatización (programaciones)

Mantén tu servidor ligero configurando reinicios diarios:
1.  En **Programaciones**, crea una programación (p. ej., `0 0 * * *` para medianoche).
2.  Añade una **Tarea** de tipo `Enviar acción de energía`.
3.  Selecciona `Reiniciar servidor`. Esto limpia la caché y evita ralentizaciones.

---

## 💡 Analogía de la cabina

Piensa en Pterodactyl como una **cabina de avión**:
*   **Panel de control:** Indicadores vitales (combustible/RAM, altitud/CPU).
*   **Controles:** Despegue y aterrizaje (iniciar/detener).
*   **Consola:** Comunicación directa por radio con la torre.
*   **Archivos:** El compartimento de equipaje donde se guarda todo lo necesario.