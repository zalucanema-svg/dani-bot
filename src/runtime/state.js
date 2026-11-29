/**
 * Estado compartido del bot entre reconexiones.
 *
 * El socket se registra dentro de connect(), así que la API local siempre
 * obtiene la referencia activa, incluso después de un reconnect.
 *
 * @author Dev Gui
 */
export const runtime = {
  socket: null,
  connection: "connecting",
  lastDisconnect: null,
  startedAt: Date.now(),
};

export function setRuntimeSocket(socket) {
  runtime.socket = socket || null;
}

export function getRuntimeSocket() {
  return runtime.socket;
}

export function setRuntimeConnection(connection, lastDisconnect = null) {
  runtime.connection = connection || "connecting";
  runtime.lastDisconnect = lastDisconnect || null;
}

export function getRuntimeSnapshot() {
  return {
    connection: runtime.connection,
    lastDisconnect: runtime.lastDisconnect,
    startedAt: runtime.startedAt,
    socketUser: runtime.socket?.user
      ? {
          id: runtime.socket.user.id || null,
          name: runtime.socket.user.name || null,
          lid: runtime.socket.user.lid || null,
        }
      : null,
  };
}
