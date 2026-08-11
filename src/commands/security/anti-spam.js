const Command = require("../../Command.js");
module.exports = new Command({
  name: "antispam",
  aliases: ["Antispam", "AntiSpam"],
  description: "مع نظام الكشف عن السبام الجديد لدينا، منع أي شخص من محاولة التسلل إلى خادمك",
  usage: ["antispam [تشغيل/إيقاف]"],
  category: ["security"],
  memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
  ownerOnly: true,
  prime: false,
  async run(client, message, args, db) {

    try {
      let guild = await db.get(`guild_${message.guild.id}`);
      guild.spam = guild.spam || {};

      if (args[0] === "تشغيل" || args[0] === "on") {
        guild.spam.onoff = "on";
        db.set(`guild_${message.guild.id}`, guild);
        return message.reply(`:white_check_mark: **تم تمكين نظام AntiSpam بنجاح!**`);
      } else if (args[0] === "إيقاف" || args[0] === "off") {
        guild.spam.onoff = "off";
        db.set(`guild_${message.guild.id}`, guild);

        return message.reply(`:x: **تم تعطيل نظام AntiSpam بنجاح!**`);
      }

      return message.reply(`**:x: وسيط غير صالح. الاستخدام:** antispam [تشغيل/إيقاف]`);
    } catch (error) {
      console.error('خطأ في أمر antispam:', error);
      message.reply('حدث خطأ في أمر antispam.');
    }
  }
});