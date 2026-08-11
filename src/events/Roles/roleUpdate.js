const { EmbedBuilder, Role, Client } = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();
module.exports = async (client, oldRole, newRole) => {


  /**
    * @param {Role} oldRole
    * @param {Role} newRole
    * @param {Client} client
    */
  if (!oldRole.guild.id || newRole.guild.id) return;
  var logChannel = oldRole.guild.channels.cache.find(channel => channel.name === "role-edit-all");

  const logs = await oldRole.guild.fetchAuditLogs({
    limit: 1,
    type: 31
  });

  const log = logs.entries.first();

  const roleUpdateEmbed = new EmbedBuilder()
    .setTitle('A Role Has Been Updated')
    .setColor("#252323")
    .setThumbnail(log.executor.avatarURL({ dynamic: true }))
    .setTimestamp()
    .setFooter({ text: oldRole.guild.name, iconURL: oldRole.guild.iconURL({ dynamic: true }) })

  if (log) { // If entry first entry is existing executes code

    if (oldRole && oldRole.permissions) {
      const addedPermissions = newRole.permissions.toArray().filter(perm => !oldRole?.permissions?.has(perm));
      const removedPermissions = oldRole.permissions.toArray().filter(perm => !newRole?.permissions?.has(perm));

      const addedPermissionsFormatted = addedPermissions.map(perm => `${perm}`).join(", ");
      const removedPermissionsFormatted = removedPermissions.map(perm => `${perm}`).join(", ");

      roleUpdateEmbed.setDescription(`Role permissions for ${newRole.name} have been changed by \`${log.executor.tag}\``);

      if (addedPermissions.length > 0) {
        roleUpdateEmbed.addFields({ name: "Added Permissions :white_check_mark:", value: addedPermissionsFormatted });
      }

      if (removedPermissions.length > 0) {
        roleUpdateEmbed.addFields({ name: "Removed Permissions ❌", value: removedPermissionsFormatted });
      }
    }
    logChannel?.send({ embeds: [roleUpdateEmbed] });




    if (oldRole.name !== newRole.name) { // If name changed executes code
      roleUpdateEmbed.setDescription(`<:Discord_settings:907011748425502720> The name of ${newRole} has been updated by \`${log.executor.tag}\``)
        .addFields({ name: "Old name", value: `${oldRole.name}` })
        .addFields({ name: "New name", value: `${newRole.name}` })


      if (oldRole.color !== newRole.color) { // If color changed executes code
        roleUpdateEmbed.setDescription(`<:Discord_settings:907011748425502720> The color of ${newRole} has been updated by \`${log.executor.tag}\``)
          .addFields({ name: "Old color", value: `${oldRole.color}` })
          .addFields({ name: "New color", value: `${newRole.color}` })
      }
      if (oldRole.icon !== newRole.icon) { // If icon changed executes code
        roleUpdateEmbed.setDescription(`<:Discord_settings:907011748425502720> The icon of ${newRole} has been changed by \`${log.executor.tag}\``)
          .setImage(newRole.iconURL())
          .addFields({ name: "Old icon", value: `${oldRole.icon ? `${oldRole.iconURL()}` : "No icon before"}` })
          .addFields({ name: "New icon", value: `${newRole.icon ? `${newRole.iconURL()}` : "No new icon"}` })
      }
    }
    await logChannel?.send({ embeds: [roleUpdateEmbed] })

  }
}