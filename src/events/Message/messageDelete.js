const { QuickDB } = require("quick.db");
const db = new QuickDB();
const { EmbedBuilder } = require("discord.js");

module.exports = async (client, message) => {
  const logChannel = message.guild.channels.cache.find(channel => channel.name === "message-delete-edit");
  if (!logChannel) return;

  const fetchedLogs = await message.guild.fetchAuditLogs({ limit: 1 });
  const deletionLog = fetchedLogs.entries.first();
  let deletedBy = message.author;

  const embed = new EmbedBuilder()
    .setColor("#6c757d")
    .setAuthor({
      name: message.author.tag,
      iconURL: message.author.displayAvatarURL({ dynamic: true })
    })
    .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
    .setTimestamp()
    .setFooter({ text: "MESSAGE DELETE 🗑" });

  if (deletionLog && deletionLog.action === 72) deletedBy = deletionLog.executor;

  embed.setDescription(`تم حذف رسالة بواسطة ${deletedBy} في الشات ${message.channel}`)
    .addFields(
      { name: "الرسالة المحذوفة", value: message.content.length ? message.content : "No Message" },
      { name: "تم حذفها بواسطة", value: deletedBy.username }
    );

  if (message.embeds.length) {
    const oldEmbed = message.embeds[0];
    const newEmbed = new EmbedBuilder()
      .setTitle(oldEmbed.title)
      .setDescription(oldEmbed.description)
      .setURL(oldEmbed.url)
      .setColor(oldEmbed.color)
      .addFields(oldEmbed.fields)
      .setAuthor({
        name: oldEmbed.author?.name,
        iconURL: oldEmbed.author?.iconURL
      })
      .setThumbnail(oldEmbed.thumbnail?.url)
      .setImage(oldEmbed.image?.url)
      .setFooter(oldEmbed.footer?.text)
      .setTimestamp();

    logChannel.send({ embeds: [newEmbed], files: message.attachments.map(a => a) });
  } else {
    logChannel.send({ embeds: [embed], files: message.attachments.map(a => a) });
  }
};
