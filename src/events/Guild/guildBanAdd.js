const { Client, GuildBan, EmbedBuilder } = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, ban) => {

  //let cha = await db.get(`channel_${ban.guild.id}_GuildUser`);
  var logChannel = ban.guild.channels.cache.find(channel => channel.name === "ban-unban");
  if (!logChannel) return;

  const logs = await ban.guild.fetchAuditLogs({
    type: 22,
    limit: 1,
  });

  const log = logs.entries.first(); // Fetches the logs and takes the last entry of the type "MEMBER_BAN_ADD"

  if (log) { // If there is a corresponding entry creates the embed
    const memberBannedLogEmbed = new EmbedBuilder()
      .setTitle("A Member Has Been Banned From the guild")
      .setColor("#ef233c") // red
      .setThumbnail(log.executor.displayAvatarURL({ dynamic: true }))
      .setTimestamp()
      .setFooter({ text: ban.guild.name })
      .setDescription(`The member \`${log.target.tag}\` has been banned from this guild by \`${log.executor.tag}\``);

    if (log.reason) memberBannedLogEmbed.addFields({ name: "Reason:", value: log.reason }) // If there is a reason adds a field for it

    return await logChannel.send({ embeds: [memberBannedLogEmbed] }) // executes the function bellow with as parameter the embed name
  } else { // Else if nothing can be found in the audit logs executes code
    const memberBannedEmbed = new EmbedBuilder()
      .setTitle("A Member Has Been Banned From the guild")
      .setColor("Red")
      .setTimestamp()
      .setFooter({ text: ban.guild.name })
      .setDescription(`The member \`${ban.user.tag}\` has been banned from this guild`);
    await logChannel.send({ embeds: [memberBannedEmbed] })
  }
}