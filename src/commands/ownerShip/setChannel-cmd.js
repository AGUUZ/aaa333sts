const { prefix } = require("../../../config.js");
const { EmbedBuilder } = require('discord.js');
const Command = require("../../Command");
module.exports = new Command({
     name: "set",
     aliases: [],
     description: "تحديد شات الاوامر العامه",
     usage: `{prefix}set #chat`,
     category: ["ownerShip"],
     memberPermissions: ["Administration"],
     botPermissions: ["Administration"],
     ownerOnly: true,
     async run(client, message, args, db) {

          let dogeguild = args[0];
          if (!dogeguild) return message.channel.send({
               embeds: [new EmbedBuilder()
                    .setTitle(`> ${prefix}set cmd \`[chat]\``)
                    .setColor('Red')
               ]
          });

          if (dogeguild == "cmd") {

               let channel = [...message.mentions.channels.values()]

               if (channel.length == 0) {
                    return message.channel.send(`Please Mention the channel first`)

               }
               await db.set(`channel_${message.guild.id}`, channel.toString());
               message.channel.send(`Channel is setup as ${channel.join(", ")}`)

          } else if (dogeguild == "delete") {
               const de = await db.delete(`channel_${message.guild.id}`);
               return message.react("✅")

          }
     }
})