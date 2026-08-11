const Command = require("../../Command");

module.exports = new Command({
  name: "big",
  aliases: [],
  description: "تكبير الإيموجي",
  usage: `{prefix}big [emoji/sticker]`,
  category: ["admin"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: true,
  async run(client, message, args, db) {
    if (!args[0]) return message.channel.send("الرجاء توفير إيموجي أو ستيكر.");

    let msg = "";
    args.forEach(async a => {
      if (a.startsWith("<:") || a.startsWith("<a:")) {
        // Custom Emoji
        const emojiRegex = /<a?:\w+:(\d+)>/;
        const match = a.match(emojiRegex);
        if (match) {
          const emojiId = match[1];
          const animated = a.startsWith("<a:");
          const emoji = client.emojis.cache.get(emojiId);
          if (emoji) {
            msg += `${emoji.name}\n https://cdn.discordapp.com/emojis/${emojiId}.${animated ? "gif" : "png"}\n`;
          } else {
            // Use external URL for emojis in other servers
            msg += `https://cdn.discordapp.com/emojis/${emojiId}.${animated ? "gif" : "png"}\n`;
          }
        }
      } else if (a.includes("sticker")) {
        // Sticker
        const stickerRegex = /sticker\/(\d+)/;
        const match = a.match(stickerRegex);
        if (match) {
          const stickerId = match[1];
          const stickerURL = `https://cdn.discordapp.com/stickers/${stickerId}.png`;
          msg += `Sticker URL: ${stickerURL}\n`;
        }
      } else {
        // Standard Emoji
        const emojiName = encodeURIComponent(a.replace(/:/g, ""));
        const emojiURL = `https://cdn.discordapp.com/emojis/${emojiName}.png`;
        msg += `${a}\n ${emojiURL}\n`;
      }
    });

    if (msg.trim() === "") {
      return message.channel.send("لم يتم العثور على إيموجي أو ستيكر بهذا الاسم.");
    }

    message.channel.send(`${msg}`);
  }
});
