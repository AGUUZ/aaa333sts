const { EmbedBuilder, GuildMember } = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();
const Discord = require("discord.js")
module.exports = async (client, member) => {

  //let cha = await db.get(`channel_${member.guild.id}_GuildUser`);
  var logChannel = member.guild.channels.cache.find(channel => channel.name === "ban-unban");
  if (!logChannel) return;

  const logs = await member.guild.fetchAuditLogs({
    limit: 1,
  })
  const log = logs.entries.first(); // Fetches the logs and takes the last entry


  var logChannel = member.guild.channels.cache.find(channel => channel?.name === "join-left");
  const user = member.user;

  let createdDate = Math.floor(new Date(user.createdTimestamp).getTime() / 1000.0)
  let joineddate = parseInt(member.joinedTimestamp / 1000)
  let memberleft = new Discord.EmbedBuilder()
    .setTitle('User left')
    .setColor("Default")
    .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
    .setDescription(` • Username: <@!${member.user.id}> - \`${member.user.tag}\` Has left  \n • Created: <t:${createdDate}:F> (<t:${createdDate}:R>) \n • Joined: <t:${joineddate}:F> (<t:${joineddate}:R>)`)
    .setTimestamp()
    .setFooter({ text: `${member.guild.name}`, iconURL: `${member.guild.iconURL({ dynamic: true })}` })
  logChannel?.send({ embeds: [memberleft] });


  const memberLeftEmbed = new EmbedBuilder()
    .setTitle("A Member Left the guild")
    .setColor("Red")
    .setTimestamp()
    .setFooter({ text: member.guild.name })

  if (log.action == 20) { // If the last entry fetched is of the type "MEMBER_KICK" it means the member got prunned out of the server
    memberLeftEmbed.setDescription(`The member \`${log.target.tag}\` has been kicked from this guild by \`${log.executor.tag}\``)
    if (log.reason) memberLeftEmbed.addFields({ name: "Reason:", value: `\`${log.reason}\`` })

  } else if (log.action == 21) { // If the last entry fetched is of the type "MEMBER_PRUNE" it means the member got prunned out of the server
    memberLeftEmbed.setDescription(`The member \`${log.target.tag}\` has been prunned from this guild by \`${log.executor.tag}\``)
    if (log.reason) memberLeftEmbed.addFields({ name: "Reason:", value: `\`${log.reason}\`` })
    return await logChannel.send({ embeds: [memberLeftEmbed] })
  } else {

    // Guild Server Remove Command Guild.js
    if (member.user.bot) {
      // حذف سجل البوت من الداتابيس
      await db.delete(`server_${member.guild.id}`);
    }
  }

}