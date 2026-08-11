const Command = require("../../Command.js");

module.exports = new Command({
  name: "toggle",
  description: "تشغيل وايقاف الترحيب",
  aliases: ["tog"],
  usage: `{prefix}toggle`,
  category: ["welcome"],
  memberPermissions: ["MuteMembers"],
  botPermissions: ["MuteMembers"],
  ownerOnly: true,
  async run(client, message, args, db) {

    let on = await db.get(`togg_${message.guild.id}`);
    message.channel.send(`> Welcome Mood : ${on ? '`Closed`' : '`Activated`'}`)
    await db.set(`togg_${message.guild.id}`, on ? false : true);

  }
})