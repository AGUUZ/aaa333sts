const Command = require("../../Command");
module.exports = new Command({
  name: "ch",
  aliases: [],
  description: "تحديد شات الحذف التلقائي",
  usage: `{prefix}ch [add,delete + #chat]`,
  category: ["ownerShip"],
  memberPermissions: ["Administration"],
  botPermissions: ["Administration"],
  ownerOnly: true,
  async run(client, message, args, db) {

    let dogeguild = args[0];
    if (!dogeguild) return message.channel.send(`❌ **Please Provide Me add Or delete**`)

    if (dogeguild == "add") {
      let args = message.content.split(" ");
      let channel = message.mentions.channels.first() || message.guild.channels.cache.get(args[0]);

      if (channel?.length == 0) {
        return message.channel.send(`Please Mention the channel first`)

      }
      await db.set(`channel_${message.guild.id}_clear`, channel);

      message.channel.send(`Channel is setup as <#${channel.id}>`)
    }
    if (dogeguild == "delete") {
      await db.delete(`channel_${message.guild.id}_clear`);
      message.react("✅")
    }
  }
})