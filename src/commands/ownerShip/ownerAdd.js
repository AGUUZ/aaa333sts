const { EmbedBuilder } = require("discord.js");
const Command = require("../../Command");

module.exports = new Command({
  name: 'owner',
  aliases: [],
  description: 'add user command owner',
  usage: `{prefix}owner [add - remove]`,
  category: ["ownerShip"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: true,
  async run(client, message, args, db) {
    const guildId = message.guild.id;
    const authorId = message.author.id;

    // التأكد من وجود بيانات للسيرفر
    let data = await db.get(`ownerData_${guildId}`);
    if (!data) {
      // إذا لم توجد بيانات، قم بإنشاء بيانات افتراضية
      data = { worldWhitelist: [] };
      await db.set(`ownerData_${guildId}`, data);
      return message.reply("تم إنشاء بيانات المالك للسيرفر.");
    }

    data.worldWhitelist = data.worldWhitelist || [];

    if (args[0] === "add") {
      const user = message.mentions.members.first() || message.guild.members.cache.get(args[1]);
      if (!user) return message.reply(`Mention someone`);

      const existingUser = data.worldWhitelist.find(c => c.type === user.id);
      if (!existingUser) {
        data.worldWhitelist.push({ type: user.id.toString(), executor: authorId }); // حفظ معرّف المستخدم الحالي
        await db.set(`ownerData_${guildId}`, data);
        message.reply(`Done Add User ${user.user.tag}`);
      } else {
        message.reply(`This user is already whitelisted`);
      }

    } else if (args[0] === "remove") {
      const user = message.mentions.members.first() || message.guild.members.cache.get(args[1]);
      if (!user) return message.reply(`Mention someone`);

      const existingUserIndex = data.worldWhitelist.findIndex(c => c.type === user.id);
      if (existingUserIndex !== -1) {
        data.worldWhitelist.splice(existingUserIndex, 1);
        await db.set(`ownerData_${guildId}`, data);
        message.reply(`Done remove User ${user.user.tag}`);
      } else {
        message.reply(`This user is not whitelisted`);
      }
    } else if (!args[1]) {
      if (data.worldWhitelist.length === 0) return message.reply(`no owner list`);
      let arrayOfCustomCommands = data.worldWhitelist.map(w => `⇰ <@${w.type}> (Added by: <@${w.executor}>) - ${w.type}`);

      let embed = new EmbedBuilder()
        .setDescription(arrayOfCustomCommands.slice(0, 15).join('\n'));
      message.channel.send({ embeds: [embed] });
    }
  }
});
