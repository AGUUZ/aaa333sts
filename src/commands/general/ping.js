const { EmbedBuilder } = require("discord.js")
const Command = require("../../Command");
module.exports = new Command({
  name: "ping",
  aliases: ["بنق"],
  description: "بنق البوت وسرعه الاستجابه",
  usage: `{prefix}ping`,
  category: ["general"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: false,
  async run(client, message, args, db) {

    var ping = `${Date.now() - message.createdTimestamp}`
    var api = `${Math.round(client.ws.ping)}`

    message.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle("Loading...")
          .setColor("DarkAqua")
      ]
    }).then((m) => {

      let embed = new EmbedBuilder()
        .setDescription(`\`Speed message: ${Date.now() - message.createdTimestamp}ms\`\n\`Discord Api: ${api}ms\`\n\`ping Bot: ${ping}ms\``)
        .setColor("DarkButNotBlack");
      m.edit({ embeds: [embed] }).catch((e) => message.reply(e));
    });
  }
});