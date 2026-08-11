const { QuickDB } = require("quick.db");
const db = new QuickDB();
const { EmbedBuilder } = require("discord.js");

module.exports = async (client, oldMessage, newMessageContent) => {
    if (oldMessage.author.bot) return;
    if (oldMessage.channel.type === 'dm') return;
    
  const logs = await oldMessage.guild.fetchAuditLogs({
    limit: 1,
  });

  const log = logs.entries.first(); // Fetches the logs and takes the last entry of the type "MEMBER_BAN_ADD"

  if (log) { // If there is a corresponding entry creates the embed

    var logChannel = oldMessage.guild.channels.cache.find(channel => channel?.name === "message-delete-edit");
 
    let messageUpdate = new EmbedBuilder()
      .setAuthor({ name: oldMessage.author.tag, iconURL: oldMessage.author.displayAvatarURL({ dynamic: true }) })
      .setThumbnail(oldMessage.author.displayAvatarURL({ dynamic: true }))
      .setColor("#495057")
      .setDescription(`ارسلت رسالة من ${oldMessage.author.tag} وحذفت من شات ${oldMessage.channel}`)
      .addFields(
        { name: `الرسالة القديمه`, value: `${oldMessage}` },
        { name: `الرسالة الجديده`, value: `${newMessageContent}` }
      )
      .setTimestamp()
      .setFooter({ text: "MESSAGE EDIT" });
    
    logChannel?.send({ embeds: [messageUpdate] });
  }
}