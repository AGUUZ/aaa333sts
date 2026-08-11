const { EmbedBuilder } = require("discord.js")
const Command = require("../../Command");
module.exports = new Command({
  name: "icolors",
  aliases: [],
  description: "اضافه وحذف خلفيه علبه اللوان",
  usage: `{prefix}icolors add [imageURL]`,
  category: ["admin"],
  memberPermissions: ["ManageRoles"],
  botPermissions: ["ManageRoles"],
  ownerOnly: true,
  async run(client, message, args, db) {

    let dogeguild = args[0];
    if (!dogeguild) return message.channel.send({
      embeds: [new EmbedBuilder()
        .setDescription(`❌ **Please Provide Me add Or delete**`)
        .setColor('Red')
      ]
    })

    if (dogeguild == "add") {
      const img = message.attachments.first() ? message.attachments.first().url : args[1];
      if (!img) return message.channel.send("Add image")

      await db.set(`img_${message.guild.id}_colors`, img) // add image colors
      return message.channel.send(`Done add image colors`)
    }
    else if (dogeguild == "delete") {

      await db.delete(`img_${message.guild.id}_colors`) // delete image colors
      return message.channel.send(`Done delete image colors`)

    }

  }
});