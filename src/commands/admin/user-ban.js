const { EmbedBuilder } = require("discord.js");
const Command = require("../../Command");
module.exports = new Command({
  name: "user-ban",
  aliases: ["bots"],
  description: "اظهار باند العضو",
  usage: `{prefix}user-ban [id]`,
  category: ["admin"],
  memberPermissions: ["BanMembers"],
  botPermissions: ["BanMembers"],
  ownerOnly: true,
  async run(client, message, args, db) {


    let [userID, ...reason] = message.content.split(/ +/g).slice(1);
    if (!userID) return message.channel.send("add user command")
    let user = message.mentions.users.first() || await client.users.fetch(userID).catch(() => { });
    message.guild.bans.fetch(user.id).then(ban => {
      let banslist = new EmbedBuilder()
        .setColor("DarkButNotBlack")
        .setDescription(`User: ${user.username}\nReason: ${ban.reason || "No Reason"}`)
      message.channel.send({ embeds: [banslist] })
    }).catch(err => message.channel.send("Nothing ban user"))
  }
})