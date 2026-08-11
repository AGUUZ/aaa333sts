
const { QuickDB } = require("quick.db");
const db = new QuickDB();
const { EmbedBuilder } = require("discord.js")
module.exports = async (client, oldEmoji, newEmoji) => {

  //let cha = await db.get(`channel_${oldEmoji.guild.id}_emojis`);
  var logChannel = oldEmoji.guild.channels.cache.find(channel => channel.name === "edit-emojis");
  if (!logChannel) return;

  const fetchedLogs = await oldEmoji.guild.fetchAuditLogs({
    limit: 1,
    type: 61
  });
  const Link = `https://cdn.discordapp.com/emojis/${oldEmoji.id}.${oldEmoji.animated ? "gif" : "png"}`

  const updateLog = fetchedLogs.entries.first();
  const emojilog = new EmbedBuilder()
    .setTitle('Emoji Logs Update')
    .setColor("Blue")
    .setThumbnail(updateLog.executor.avatarURL({ dynamic: true }))

    .addFields({
      name: `By`,
      value: `${updateLog.executor.tag}`
    }, {
      name: `Name Emoji`,
      value: `:${oldEmoji.name}:`
    }, {
      name: `Old Emoji`,
      value: `:${updateLog?.changes[0]?.old}:`
    }, {
      name: `New Emoji`,
      value: `:${updateLog?.changes[0]?.new}:`
    }, {
      name: `link`,
      value: Link
    })
    .setImage(Link)

  logChannel.send({ embeds: [emojilog] })
}


