const Command = require("../../Command.js");
module.exports = new Command({
  name: "antilinkserver",
  aliases: ["anti-server"],
  description: "حفظ رابط الخادم",
  usage: ["antilinkserver [تشغيل/إيقاف]"],
  category: ["security"],
  memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
  ownerOnly: true,
  async run(client, message, args, db) {
    try {
      let guildData = await db.get(`guild_${message.guild.id}`);
      guildData.url = guildData.url || {};

      if (!args[0]) {
        return message.reply("**اختر الإجراء** \`تشغيل\` أو \`إيقاف\`");
      }

      if (args[0] === "تشغيل" || args[0] === "on") {
        guildData.url.onoff = "on";
        db.set(`guild_${message.guild.id}`, guildData);

        return message.reply(`:white_check_mark: **تم تمكين نظام AntiServer بنجاح!**`);
      } else if (args[0] === "إيقاف" || args[0] === "off") {
        guildData.url.onoff = "off";
        db.set(`guild_${message.guild.id}`, guildData);

        return message.reply(`:x: **تم تعطيل نظام AntiServer بنجاح!**`);
      } else {
        return message.reply(`**خطأ :x: وسيط غير صالح. الاستخدام:** antilinkserver [تشغيل/إيقاف]`);
      }
    } catch (error) {
      console.error('خطأ في أمر antilinkserver:', error);
      message.reply('حدث خطأ في أمر antilinkserver.');
    }
  }
});