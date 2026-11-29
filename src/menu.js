import pkg from "../package.json" with { type: "json" };
import { BOT_NAME } from "./config.js";
import { getPrefix } from "./utils/database.js";
import { readMore } from "./utils/index.js";

export function menuMessage(groupJid) {
  const date = new Date();

  const prefix = getPrefix(groupJid);

  return `👑━━━━━━━━━━━━👑
      💎BIENVENIDO/A💎
👑━━━━━━━━━━━━👑
   ${readMore()}
   
💎👑 • ${BOT_NAME}
💎👑 • Fecha: ${date.toLocaleDateString("es-ES")}
💎👑 • Hora: ${date.toLocaleTimeString("es-ES")}
💎👑 • Prefijo: ${prefix}
💎👑 • Versión: ${pkg.version}
╰━━─                      ─━━

👑━━━━━━━━━━━━👑
          🐬・DUEÑO・🐬
👑━━━━━━━━━━━━👑

💎👑 • ${prefix}exec
💎👑 • ${prefix}get-group-id
💎👑 • ${prefix}off
💎👑 • ${prefix}on
💎👑 • ${prefix}set-menu-image
💎👑 • ${prefix}set-prefix
💎👑 • ${prefix}set-yosoyyo-api-token
💎👑 • ${prefix}global
╰━━─                         ─━━

👑━━━━━━━━━━━━👑
        🛡️・ADMINS・🛡️
👑━━━━━━━━━━━━👑

💎👑 • ${prefix}abrir
💎👑 • ${prefix}fechar
💎👑 • ${prefix}setbye
💎👑 • ${prefix}setwelcome
💎👑 • ${prefix}welcome (1/0)
💎👑 • ${prefix}bye (1/0)
💎👑 • ${prefix}add-auto-responder
💎👑 • ${prefix}agendar
💎👑 • ${prefix}afk
💎👑 • ${prefix}anti-audio (1/0)
💎👑 • ${prefix}anti-call (1/0)
💎👑 • ${prefix}anti-document (1/0)
💎👑 • ${prefix}anti-event (1/0)
💎👑 • ${prefix}anti-image (1/0)
💎👑 • ${prefix}anti-link (1/0)
💎👑 • ${prefix}anti-lottie-sticker (1/0)
💎👑 • ${prefix}anti-payment (1/0)
💎👑 • ${prefix}anti-product (1/0)
💎👑 • ${prefix}anti-sticker (1/0)
💎👑 • ${prefix}anti-status-grupo (1/0)
💎👑 • ${prefix}anti-video (1/0)
💎👑 • ${prefix}auto-responder (1/0)
💎👑 • ${prefix}auto-sticker (1/0)
💎👑 • ${prefix}ban
💎👑 • ${prefix}block-wpp
💎👑 • ${prefix}delete
💎👑 • ${prefix}delete-auto-responder
💎👑 • ${prefix}hide-tag / ${prefix}n <mensaje>
💎👑 • ${prefix}limpar-chat
💎👑 • ${prefix}link-grupo
💎👑 • ${prefix}list-auto-responder
💎👑 • ${prefix}mute
💎👑 • ${prefix}only-admin (1/0)
💎👑 • ${prefix}promover
💎👑 • ${prefix}rebaixar
💎👑 • ${prefix}revelar
💎👑 • ${prefix}saldo
💎👑 • ${prefix}set-name
💎👑 • ${prefix}unmute
💎👑 • ${prefix}unwarn
💎👑 • ${prefix}warn
💎👑 • ${prefix}warn-reactivate
╰━━─                 ─━━

👑━━━━━━━━━━━━👑
      💎・PRINCIPAL・💎
👑━━━━━━━━━━━━👑

💎👑 • ${prefix}banner
💎👑 • ${prefix}birthday
💎👑 • ${prefix}birthdayvid
💎👑 • ${prefix}brat
💎👑 • ${prefix}bratvid
💎👑 • ${prefix}cep
💎👑 • ${prefix}exemplos-de-mensagens
💎👑 • ${prefix}fake-chat
💎👑 • ${prefix}gerar-link
💎👑 • ${prefix}info
💎👑 • ${prefix}levelcard
💎👑 • ${prefix}lyrics
💎👑 • ${prefix}meu-lid
💎👑 • ${prefix}menu
💎👑 • ${prefix}ocr
💎👑 • ${prefix}perfil
💎👑 • ${prefix}ping
💎👑 • ${prefix}qr
💎👑 • ${prefix}raw-message
💎👑 • ${prefix}rename
💎👑 • ${prefix}ruleta
💎👑 • ${prefix}ssweb
💎👑 • ${prefix}sticker
💎👑 • ${prefix}stickerpack
💎👑 • ${prefix}stickerpack-detail
💎👑 • ${prefix}suporte
💎👑 • ${prefix}to-image
💎👑 • ${prefix}to-mp3
💎👑 • ${prefix}transcrever
💎👑 • ${prefix}translate
💎👑 • ${prefix}yt-search
╰━━─               ─━━

👑━━━━━━━━━━━👑
    💎・DESCARGAS・💎
👑━━━━━━━━━━━👑

💎👑 • ${prefix}facebook
💎👑 • ${prefix}fb-stalk
💎👑 • ${prefix}instagram
💎👑 • ${prefix}mediafire
💎👑 • ${prefix}play-audio
💎👑 • ${prefix}play-video
💎👑 • ${prefix}pinterest
💎👑 • ${prefix}spotify
💎👑 • ${prefix}spotify-search
💎👑 • ${prefix}tik-tok
💎👑 • ${prefix}tik-tok-audio
💎👑 • ${prefix}tik-tok-search
💎👑 • ${prefix}to-url
💎👑 • ${prefix}yt-list
💎👑 • ${prefix}yt-mp3
💎👑 • ${prefix}yt-mp4
💎👑 • ${prefix}yt-shorts
╰━━─              ─━━

👑━━━━━━━━━━━━👑
 🕹️・INTERACCIONES・🕹️
👑━━━━━━━━━━━━👑

💎👑 • ${prefix}abracar
💎👑 • ${prefix}beijar
💎👑 • ${prefix}dado
💎👑 • ${prefix}jantar
💎👑 • ${prefix}lutar
💎👑 • ${prefix}matar
💎👑 • ${prefix}socar
💎👑 • ${prefix}tapa
╰━━─                ─━━

👑━━━━━━━━━━━━👑
        💎・IA・💎
👑━━━━━━━━━━━━👑

💎👑 • ${prefix}deepseek
💎👑 • ${prefix}transcrever
💎👑 • ${prefix}tts
╰━━─                   ─━━

👑━━━━━━━━━━━━👑
      💎・LIENZO・💎
👑━━━━━━━━━━━━👑

💎👑 • ${prefix}blur
💎👑 • ${prefix}contraste
💎👑 • ${prefix}espelhar
💎👑 • ${prefix}gray
💎👑 • ${prefix}pixel
╰━━─                ─━━`;
}
