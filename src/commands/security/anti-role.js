const Command = require("../../Command.js");
module.exports = new Command({
  name: "antirole",
  aliases: ["Antirole", "AntiRole"],
  description: "منع الآخرين من إنشاء أو حذف الأدوار",
  usage: ["antirole [تشغيل/إيقاف] [عدد]"],
  category: ["security"],
  memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
  ownerOnly: true,
  async run(client, message, args, db) {
    try {
      let guildData = await db.get(`guild_${message.guild.id}`);
      guildData.role = guildData.role || {};

      if (!args[0]) {
        return message.reply("**اختر الإجراء** \`تشغيل\` أو \`إيقاف\`");
      }

      if (args[0] === "تشغيل" || args[0] === "on") {
        let num = args[1];

        if (num && (isNaN(num) || parseInt(num) < 1)) {
          return message.reply(`الرجاء توفير رقم صحيح بعد 'تشغيل' لتحديد عدد الأدوار المسموح به.`);
        }

        guildData.role.onoff = "on";
        guildData.role.lmite = num || 3;
        db.set(`guild_${message.guild.id}`, guildData);
        return message.reply(`:white_check_mark: **تم تمكين نظام Antirole بنجاح! الأدوار المسموح بها: ${guildData.role.lmite}**`);
      } else if (args[0] === "إيقاف" || args[0] === "off") {
        guildData.role.onoff = "off";
        db.set(`guild_${message.guild.id}`, guildData);
        return message.reply(`:x: **تم تعطيل نظام Antirole بنجاح!**`);
      } else {
        return message.reply(`**خطأ :x: وسيط غير صالح. الاستخدام:** Antirole [تشغيل/إيقاف] [رقم]`);
      }
    } catch (error) {
      console.error('خطأ في أمر antirole:', error);
      message.reply('حدث خطأ في أمر antirole.');
    }
  }
});