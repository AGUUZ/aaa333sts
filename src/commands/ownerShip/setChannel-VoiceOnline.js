const { EmbedBuilder } = require("discord.js");
const Command = require("../../Command");

module.exports = new Command({
   name: "set-channel",
   aliases: ["set"],
   description: "تحديد شات الفويس اونلاين",
   usage: `{prefix}set voice" [voiceChannel, ID] | {prefix}set delete | {prefix}set name" [voiceChannel, ID] [newName]`,
   category: ["ownerShip"],
   memberPermissions: ["Administration"],
   botPermissions: ["Administration"],
   ownerOnly: true,
   async run(client, message, args, db) {
    
      let dogeguild = args[0];
      if (!dogeguild) {
         return message.channel.send({
            embeds: [
               new EmbedBuilder()
                  .setTitle(`> ${client.config.prefix}set voice \`[ID / #voice]\` | ${prefix}set delete | ${prefix}set name" \`[ID / #voice] [newName]\``)
                  .setColor('Red')
            ]
         });
      }

      if (dogeguild === "voice") {
         const room = message.mentions?.channels?.first() || client.channels.cache.get(args[1]);
         if (!room || room.type !== 2) return;
         if (await db.get(`voiceRoom_${message.guild.id}_online`) === room.id) return;
         await db.set(`voiceRoom_${message.guild.id}_online`, room.id);
         return message.channel.send(`set Room Done <#${room.id}>`);
      } else if (dogeguild === "delete") {
         await db.delete(`voiceRoom_${message.guild.id}_online`);
         return message.react("✅");
      } else if (dogeguild === "name") {
         const room = message.mentions?.channels?.first() || client.channels.cache.get(args[1]);
         if (!room || room.type !== 2) return;
         const dis = args.slice(2).join(" ");
         if (!dis) return message.reply(`Add edit room voice name`);
         if (db.get(`voiceRoom_${message.guild.id}_nameEdit`) === dis) return;
         await db.set(`voiceRoom_${message.guild.id}_nameEdit`, dis);
         await room.setName(`${dis} [00]`);
         return message.reply(`Done Edit Name Voice <#${room.id}> \`${dis}\``);
      } else {
         return message.channel.send(`> **${prefix}set \`voice - delete - name\`**`);
      }
   }
});
