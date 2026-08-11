const { EmbedBuilder } = require('discord.js');
const moment = require("moment")
const Command = require("../../Command");
module.exports = new Command({
  name: "server",
  aliases: ["سيرفر"],
  description: "اظهار معلومات السيرفر",
  usage: `{prefix}server`,
  category: ["general"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: false,
  async run(client, message, args, db) {
    var Bots = message.guild.members.cache.filter(Mem => Mem.user.bot)
    var roles = message.guild.roles.cache.map(r => `<@&${r.id}>`)

    var emojissize = message.guild.emojis.cache.size;

    const members = message.guild.members.cache.filter(member => !member.user.bot);
    const numMembers = members.size;

    let embed = new EmbedBuilder()

      .setThumbnail(message.guild.iconURL({ forceStatic: true }))
      .setColor('DarkButNotBlack')
      .addFields(
        {
          name: `Server Name`,
          value: message.guild.name
        }, {
        name: `Server Owner`,
        value: `<@!${message.guild.ownerId}>`
      }, {
        name: `Server ID`,
        value: `\`${message.guild.id}\``
      }, {
        name: `Server Members [${message.guild.memberCount}]`,
        value: `\`Members: [${numMembers}] | Bots: ${Bots.size}\``
      }, {
        name: `Server Emojis [${emojissize}]`,
        value: `\`Animated: ${message.guild.emojis.cache.filter((e) => e.animated).size} | Normal: ${message.guild.emojis.cache.filter((e) => !e.animated).size} | Stickers: ${message.guild.stickers.cache.size}\``
      }, {
        name: `Server Cateogory and Channels [${message.guild.channels.cache.size}]`,
        value: `\`Cateogory: ${message.guild.channels.cache.filter(c => c.type === 4).size} | Text: ${message.guild.channels.cache.filter(c => c.type === 0).size} | Voice ${message.guild.channels.cache.filter(c => c.type === 2).size} | Stages: ${message.guild.channels.cache.filter((c) => c.type === 13).size}\``
      }, {
        name: `Server Boost Level`,
        value: `\`${message.guild.premiumTier}\``
      }, {
        name: `Server Boosts Amount`,
        value: `\`${message.guild.premiumSubscriptionCount}\``
      }, {
        name: `Verification Level`,
        value: `\`${message.guild.verificationLevel}\``
      }, {
        name: `Roles`,
        value: `\`${message.guild.roles.cache.size}\``
      }, {
        name: `Created At`,
        value: `\`${message.guild.createdAt.toLocaleString()} (${moment(message.guild.createdAt).fromNow()})\``
      },
      )
      .setFooter({ text: `Requested ${message.author.tag}`, iconURL: message.author.avatarURL() })
      .setTimestamp()
    return message.channel.send({ embeds: [embed] });
  }
});