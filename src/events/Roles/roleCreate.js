
const { EmbedBuilder, Role, Permissions, Client } = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();
module.exports = async (client, role) => {

  if (role.guild.id) return;


  /**
    @param {Role} role
    */
  //  let cha = await db.get(`channel_${role.guild.id}_roles`);

  var logChannel = role.guild.channels.cache.find(channel => channel.name === "role-edit-all");

  const logs = await role.guild.fetchAuditLogs({
    limit: 1,
    type: 30
  })
  const log = logs.entries.first(); // Fetches the logs and takes the last entry

  const roleCreateEmbed = new EmbedBuilder()
    .setTitle("A Role Has Been Created")
    .setColor("#70798c")
    .setTimestamp()
    .setFooter({ text: role.guild.name })


  if (log) { // If entry first entry is existing executes code
    roleCreateEmbed.setDescription(`⚙ The role \`${role.name}\` has been created by \`${log.executor.tag}\``)
      .addFields(
        {
          name: "Color",
          value: `\`${role.color}\``
        },
        {
          name: "Hoisted",
          value: `${role.hoist ? "\`Yes\`" : "\`No\`"}`
        },
        {
          name: "Mentionable",
          value: `${role.mentionable ? "\`Yes\`" : "\`No\`"}`
        },
        {
          name: "Position",
          value: `\`${role.position - 1}\``
        },
      )


    if (role.permissions.bitfield !== 0) {
      const p = role.permissions.toArray().map(permission => `\`${permission}\``).join(", ").toLowerCase().replaceAll("_", " ");
      // قم بالإجراء الذي ترغب به باستخدام الأذونات المحددة (مثل إضافتها إلى الـ Embed أو إجراءات أخرى)
      //  roleCreateEmbed.addField("Permissions", p)
    }
    await logChannel.send({ embeds: [roleCreateEmbed] })
  }
}