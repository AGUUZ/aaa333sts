const pretty = require("pretty-ms");
const { EmbedBuilder } = require("discord.js")
const Command = require("../../Command");
module.exports = new Command({
  name: "mute-user",
  aliases: ["usermute", "muteuser"],
  description: "اظهار ميوت العضو",
  usage: `{prefix}mute-user\n{prefix}mute-user [@user/id]`,
  category: ["admin"],
  memberPermissions: ["MuteMembers"],
  botPermissions: ["MuteMembers"],
  ownerOnly: true,
  async run(client, message, args, db) {

    let [userID, time = 0, ...reason] = message.content.split(/ +/g).slice(1);
    let user = message.mentions.members.first() || message.guild.members.cache.get(userID);
    if (!userID) return message.channel.send(`🙄 **Please provide a user mention/ID**`)
    if (!user) return message.channel.send("مش ملاقيه")
    const MuteData = await dbq.get(`${user.id}_${message.guild.id}_mute`);
    if (!MuteData) return message.reply(`❌ This user \`${user.user.tag}\` isn't mute data`);

    const embed = new EmbedBuilder()
      .setColor('Blue')
      .setTitle(`Mute Info \`${user.user.tag}\``)
      .setFooter({ text: `${message.guild.name}`, iconURL: `${message.guild.iconURL({ dynamic: true, format: "png" })}` })
      .addFields(
        {
          name: `**Muted by**`,
          value: `${message.author.tag}`
        }, {
        name: `**Reason**`,
        value: MuteData.reason.split(' ').slice(2).join(' ')
      }, {
        name: `**Duration**`,
        value: `${time === 0 ? "Permanently" : pretty(ms(time), { verbose: true })}`
      }, {
        name: `**Time Mute**`,
        value: `End Time: <t:${parseInt(MuteData.time / 1000)}>`
      })

    await message.reply({ embeds: [embed] })

  }
})