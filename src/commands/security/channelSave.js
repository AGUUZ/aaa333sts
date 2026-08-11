const Command = require("../../Command.js");
module.exports = new Command({
  name: "channelsave",
  aliases: ["channel-save"],
  description: "استرجاع الشاتات لما تنحذف",
  usage: ["channelsave [تشغيل/إيقاف]"],
  category: ["security"],
  enabled: true,
  memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
  ownerOnly: true,
  cooldown: 3000,
  async run(client, message, args, db) {

    try {
      let guildData = await db.get(`guild_${message.guild.id}`);
      guildData.channelOn = guildData.channelOn || {};

      if (!args[0]) {
        return message.reply("**اختر الإجراء** \`تشغيل\` أو \`إيقاف\`");
      }

      if (args[0] === "تشغيل" || args[0] === "on") {
        guildData.channelOn.onoff = "on";
        db.set(`guild_${message.guild.id}`, guildData);
        return message.reply(`:white_check_mark: - **تم تمكين نظام AntiChannel بنجاح**`);
      } else if (args[0] === "إيقاف" || args[0] === "off") {
        guildData.channelOn.onoff = "off";
        db.set(`guild_${message.guild.id}`, guildData);
        return message.reply(`:x: - **تم تعطيل نظام AntiChannel بنجاح!**`);
      } else {
        return message.reply(`**خطأ :x: وسيط غير صالح. الاستخدام:** antichannel [تشغيل/إيقاف] [عدد]`);
      }
    } catch (error) {
      console.error('خطأ في أمر channelsave:', error);
      message.reply('حدث خطأ في أمر channelsave.');
    }
  }
});