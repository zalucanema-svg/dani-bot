/*
 * Si hiciste clic aquí es porque probablemente ya usaste un bot de "case" y con un "index.js" de 20 mil líneas...
 * Lo sé, te entiendo.
 * ¿Qué es mejor? ¿Dar error en tu play, ir al archivo "play.js" y corregirlo
 * o ir a la línea 71023 del "index.js" y corregirlo?
 *
 * Imagina si pegas tu "case" mal y te olvidas de cerrar
 * o de abrir un paréntesis, una llave...
 * Pones el bot a funcionar, salen varios errores y no sabes resolverlos...
 * ¿Adivinas lo que haces?
 * Vuelves "a index.js" a como estaba antes, ¿verdad?
 *
 * ¡Esto es lo que no queremos! ¡Queremos un código limpio, legible y fácil de mantener!
 * Creamos código para humanos, no para máquinas, así que, cuanto más simple, mejor!
 *
 * A partir de ahora, vamos a cambiar la palabra "case" por "comando", ¿vale? ¡Vamos allá!
 *
 * ---------------- 🤖 ¿DÓNDE ESTÁN LOS COMANDOS? 🤖 ----------------
 *
 * Encuentras los comandos dentro de la carpeta "src/commands"
 * ¿No lo entendiste? Vamos allá:
 *
 * Abre la carpeta "src"
 * Después, abre la carpeta "commands"
 *
 * Date cuenta de que dentro hay 3 carpetas:
 *
 * - 📁 admin
 * - 📁 member
 * - 📁 owner
 *
 * Dentro de la carpeta admin hay comandos administrativos.
 * Dentro de la carpeta member hay comandos para miembros.
 * Dentro de la carpeta owner hay comandos a los que solo accede el dueño del bot/grupo!
 *
 * Simple, ¿verdad? Ah, un detalle: no hace falta poner un "if" para saber si el comando es de admin o de dueño.
 * ¡El bot ya lo hace por ti! ¡Solo tienes que poner el comando en la carpeta correspondiente!
 *
 * El archivo 🤖-como-criar-comandos.js es una plantilla para que la copies y pegues en tu comando!
 *
 * ---------------- 🤖 ¿DÓNDE MODIFICO EL MENÚ? 🤖 ----------------
 *
 * Abre la carpeta "src"
 * Ve al archivo "menu.js" y edita el menú!
 * Solo recordando, haz todo dentro de las comillas invertidas (`), ¡es un template string!
 *
 * ¿No lo entendiste?
 * Mira:
 *
 * `Hola, ¿cómo estás?` - Esto está CORRECTO ✅
 *
 * Hola `¿cómo estás?` - Esto está INCORRECTO (mira que "Hola" está fuera de las comillas invertidas) ❌
 *
 * ---------------- 🤖 ¿CÓMO CAMBIO LA FOTO DEL BOT? 🤖 ----------------
 *
 * Abre la carpeta "assets"
 * Después, abre la carpeta "images"
 * ¡Sustituye la imagen "takeshi-bot.png" por otra de tu preferencia!
 * Solo no olvides mantener el nombre "takeshi-bot.png"
 *
 * O si prefieres, escribe <prefijo>set-menu-image mencionando
 * la imagen que quieres definir como foto del menú.
 *
 * ---------------- 🚀 IMPORTANTE 🚀 ----------------
 *
 * Lee el tutorial completo en: https://github.com/guiireal/takeshi-bot?tab=readme-ov-file#instala%C3%A7%C3%A3o-no-termux-
 *
 * ¡No te saltes ningún paso! Léelo completo, porque es muy importante para que entiendas cómo funciona el bot!
 *
 * Por: Dev Gui
 *
 * ¡No modifiques nada debajo, a menos que sepas lo que estás haciendo!
 */
