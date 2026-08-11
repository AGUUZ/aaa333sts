
const { EmbedBuilder, Role, Permissions, Client } = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, role) => {
  if (role.guild.id) return;

  /**
   @param {Role} role
   */

  //let cha = await db.get(`channel_${role.guild.id}_roles`);
  var logChannel = role.guild.channels.cache.find(channel => channel.name === "role-edit-all");

  if (!logChannel) return;

  const logs = await role.guild.fetchAuditLogs({
    limit: 1,
    type: 32
  });

  const log = logs.entries.first(); // Fetches the logs and takes the last entry

  const roleCreateEmbed = new EmbedBuilder()
    .setTitle("A Role Has Been Deleted")
    .setColor("Red")
    .setTimestamp()
    .setFooter({ text: role.guild.name })

  if (log) { // If entry first entry is existing executes code
    roleCreateEmbed.setDescription(`The role \`${role.name}\` has been deleted by \`${log.executor.tag}\``)
      .setTitle('ROLE DELETE')
      .setThumbnail(log.executor.avatarURL({ dynamic: true }))
      .addFields({ name: "Role Name:", value: `\`\`${role.name}\`\` (ID: ${role.id})` })
    await logChannel.send({ embeds: [roleCreateEmbed] })
  }
}