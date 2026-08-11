
const { QuickDB } = require("quick.db");
const db = new QuickDB();
const { EmbedBuilder } = require("discord.js")
module.exports = async (client, emoji) => {

  // let cha = await db.get(`channel_${emoji.guild.id}_emojis`);
  var logChannel = emoji.guild.channels.cache.find(channel => channel.name === "edit-emojis");
  if (!logChannel) return;

  const fetchedLogs = await emoji.guild.fetchAuditLogs({
    limit: 1,
    type: 62
  });
  const Link = `https://cdn.discordapp.com/emojis/${emoji.id}.${emoji.animated ? "gif" : "png"}`
  const updateLog = fetchedLogs.entries.first();
  const emojilog = new EmbedBuilder()
    .setTitle('Emoji Logs Remove')
    .setColor("Blue")
    .setThumbnail(updateLog.executor.avatarURL({ dynamic: true }))
    .addFields({
      name: `By`,
      value: `${updateLog.executor.tag}`
    },
      {
        name: `name Emoji`,
        value: `:${emoji.name}:`
      },
      {
        name: `link`,
        value: Link
      })
    .setImage(Link)
  logChannel.send({ embeds: [emojilog] })
}