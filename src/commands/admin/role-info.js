const { EmbedBuilder } = require("discord.js");
const Command = require("../../Command");
module.exports = new Command({
  name: "role-info",
  aliases: [],
  description: "معلومات الرتبه",
  usage: `{prefix}role-info [mention , id]`,
  category: ["admin"],
  memberPermissions: ["ManageRoles"],
  botPermissions: ["ManageRoles"],
  ownerOnly: true,
  async run(client, message, args, db) {


    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0])

    if (!role) return message.reply('**This role is not available**');
    let perm = role.permissions.toArray()
    perm = perm.map(c => `\`${c}\``).join(", ");


    let ottawa = new EmbedBuilder()
      .setTitle(message.guild.name)
      .setColor(role.hexColor)
      .setThumbnail(message.guild.iconURL({ dynamic: true }))
      .addFields(
        { name: 'Name Role', value: role.name, inline: true },
        { name: 'ID Role', value: role.id, inline: true },
        { name: 'Created Role', value: role.createdAt.toLocaleString(), inline: true },
        { name: 'Color Role', value: role.hexColor, inline: true },
        { name: 'Number memberbRole', value: `${role.members.size}`, inline: true },
        { name: 'permissions', value: `${perm}` || `Nothing permissions`, inline: true }
      )
      .setFooter({ text: message.author.tag, iconURL: message.author.avatarURL() });
    message.channel.send({ embeds: [ottawa] });
  }
})