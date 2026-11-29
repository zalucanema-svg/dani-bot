/**
 * Middleware personalizado para añadir lógica personalizada
 * sin modificar los archivos principales del bot.
 *
 * Este middleware se llama en dos momentos:
 * 1. Antes de procesar cualquier mensaje (type: "message")
 * 2. Antes de procesar eventos de participantes add/remove (type: "participant")
 *
 * @param {CustomMiddlewareProps} params - Parámetros del middleware
 *
 * Para ejemplos de uso, consulta:
 * - README.md (sección "Custom Middleware")
 *
 * @author Dev Gui
 */
export async function customMiddleware({
  socket,
  webMessage,
  type,
  commonFunctions,
  action,
  data,
}) {
  // Añade tu lógica personalizada aquí
  // Este archivo es TUYO - modifícalo a voluntad!
}
