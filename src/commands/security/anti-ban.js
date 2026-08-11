const Command = require("../../Command.js");

module.exports = new Command({
  name: "antiban",
  aliases: ["anti-ban"],
  description: "منع الآخرين من حظر أعضاء خادمك بشكل جماعي",
  usage: ["antiban [تشغيل/إيقاف] [عدد]"],
  category: "security",
  memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
   ownerOnly: true,
  cooldown: 3000,
  async run(client, message, args, db) {

    try {
      let guildData = await db.get(`guild_${message.guild.id}`);
      guildData.ban = guildData.ban || {};


      if (!args[0]) {
        return message.reply("**اختر الإجراء** \`تشغيل\` أو \`إيقاف\`");
      }

      if (args[0] === "تشغيل" || args[0] === "on") {
        let num = args[1];

        if (num && (isNaN(num) || parseInt(num) < 1)) {
          return message.reply(`الرجاء توفير عدد صحيح بعد 'تشغيل' لتحديد عدد الحظر المسموح به.`);
        }

        guildData.ban.onoff = "on";
        guildData.ban.lmite = num || 3;
        db.set(`guild_${message.guild.id}`, guildData);
        return message.reply(`:white_check_mark: **تم تمكين نظام AntiBan بنجاح! الحظر المسموح به: ${num}**`);
      }
      else if (args[0] === "إيقاف" || args[0] === "off") {
        guildData.ban.onoff = "off";
        db.set(`guild_${message.guild.id}`, guildData);

        // يمكنك اختيار حذف بيانات الخادم بأكملها أو فقط البيانات المتعلقة بالقناة
        // في هذا المثال، أنا أقوم بحذف بيانات الخادم بأكملها
        db.delete(`guild_${message.guild.id}`);

        return message.reply(`:x: **تم تعطيل نظام AntiBan بنجاح!**`);
      } else {
        return message.reply(`**خطأ :x: وسيط غير صالح. الاستخدام:** antiban [تشغيل/إيقاف] [عدد]`);
      }
    } catch (error) {
      console.error('خطأ في أمر antiban:', error);
      message.reply('حدث خطأ في أمر antichannel.');
    }
  }
});
