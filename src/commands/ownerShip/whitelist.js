const Discord = require("discord.js");
const { EmbedBuilder, Color } = require("../../../config.js");
const Command = require("../../Command.js");
module.exports = new Command({
  name: "whitelist",
  description: "إضافة مستخدم إلى قائمة السماح",
  usage: ["whitelist"],
  category: ["ownerShip"],
  memberPermissions: ["SendMessages"],
  botPermissions: ["SendMessages"],
  ownerOnly: true,
  async run(client, message, args, db) {
    const guildId = message.guild.id;
    const authorId = message.author.id;

    let data = await db.get(`whitelist_${guildId}`);
    data = data || { worldWhitelist: [] };
    if (args[0] === "add") {
      const mention = message.mentions.members.first();
      const target = mention || message.guild.members.cache.get(args[1]) || message.guild.roles.cache.find(role => role.name === args[1]);

      if (!target) return message.reply(`يرجى التمييز عن مستخدم أو توفير معرف صحيح للمستخدم أو الدور.`);

      const existingEntry = data.worldWhitelist.find(c => c.type === target.id);
      if (!existingEntry) {
        data.worldWhitelist.push({ type: target.id.toString(), executor: authorId, targetType: mention ? 'user' : 'role' });
        await db.set(`whitelist_${guildId}`, data);
        message.reply(`تمت إضافة ${mention ? 'المستخدم' : 'الدور'} ${target.toString()} إلى قائمة السماح.`);

      } else {
        message.reply(`هذا ${mention ? 'المستخدم' : 'الدور'} مسجل بالفعل في قائمة السماح.`);
      }
    } else if (args[0] === "remove") {
      const mention = message.mentions.members.first();
      const target = mention || message.guild.members.cache.get(args[1]) || message.guild.roles.cache.find(role => role.name === args[1]);

      if (!target) return message.reply(`يرجى التمييز عن مستخدم أو توفير معرف صحيح للمستخدم أو الدور.`);

      const existingEntryIndex = data.worldWhitelist.findIndex(c => c.type === target.id);
      if (existingEntryIndex !== -1) {
        data.worldWhitelist.splice(existingEntryIndex, 1);
        await db.set(`whitelist_${guildId}`, data);
        message.reply(`تمت إزالة ${mention ? 'المستخدم' : 'الدور'} ${target.toString()} من قائمة السماح.`);
      } else {
        message.reply(`هذا ${mention ? 'المستخدم' : 'الدور'} غير مسجل في قائمة السماح.`);
      }
    } else if (!args[1]) {
      if (data.worldWhitelist.length === 0) return message.reply(`لم يتم العثور على أي إدخالات في قائمة السماح.`);

      let arrayOfCustomCommands = data.worldWhitelist.map(w => `⇰ ${w.targetType === 'user' ? '<@' : '<@&'}${w.type}> (تمت الإضافة بواسطة: <@${w.executor}>)`);

      let embed = new Discord.EmbedBuilder()
        .setDescription(arrayOfCustomCommands.slice(0, 15).join('\n'))
        .setColor(Color);

      message.channel.send({ embeds: [embed] });
    }
  }
});