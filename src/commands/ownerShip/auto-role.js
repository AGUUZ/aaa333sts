const Command = require("../../Command");
module.exports = new Command({
  name: "auto-role",
  aliases: [],
  description: "اوتو رول",
  usage: `{prefix}auto-role role`,
  category: ["ownerShip"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: true,
  async run(client, message, args, db) {

    const role = await message.mentions.roles.first() || message.guild.roles.cache.get(args[0])
    if (!role) return message.channel.send("Add role")
    await db.set(`autorole_${message.guild.id}`, role.id)
    message.reply(`Auto Role is now ${role.name}`)
  }
});