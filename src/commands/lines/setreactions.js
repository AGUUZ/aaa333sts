const Command = require("../../Command");
module.exports = new Command({
  name: "setreactions",
  aliases: [],
  description: "Set Reaction channel and send line image",
  usage: "{prefix}setreactions <#channel> <emojis> [image]",
  category: ["ownerShip"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: true,
  async run(client, message, args, db) {
    const mentionedChannels = message.mentions.channels;

    if (mentionedChannels.size === 0) {
      return message.channel.send("Please mention valid channels.");
    }

    const emojis = message.content.includes("http") ? args.slice(1, -1) : args.slice(1);
    const img = message.attachments.first() ? message.attachments.first().url : (args.slice(-1)[0].split("http").map(x => `http${x}`)[1] || null);

    if (!emojis.length) {
      return message.channel.send("Please provide valid emojis.");
    }

    for (const [_, channel] of mentionedChannels) {
      let data = await db.get(`emojiData_${message.guild.id}_${channel.id}`);

      if (!data) {
        data = {
          GuildID: message.guild.id,
          channelID: channel.id,
          emojis: emojis,
          imgline: img
        };
        await db.set(`emojiData_${message.guild.id}_${channel.id}`, data);
      } else {
        data.emojis = [...new Set([...data.emojis, ...emojis])];
        if (img && img.startsWith("http")) {
          data.imgline = img;
        }
        await db.set(`emojiData_${message.guild.id}_${channel.id}`, data);
      }
    }

    message.channel.send(`Reactions are set to ${emojis.join(", ")} in the specified channels.`);
  }
});