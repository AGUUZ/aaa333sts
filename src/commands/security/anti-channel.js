const Command = require("../../Command.js");
module.exports = new Command({
  name: "antichannel",
  aliases: ["anti-channel"],
  description: "منع الآخرين من إنشاء أو حذف القنوات",
  usage: ["antichannel [تشغيل/إيقاف] [عدد]"],
  category: ["security"],
  memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
  ownerOnly: true,
  cooldown: 3000,
  async run(client, message, args, db) {

    try {
      let guildData = await db.get(`guild_${message.guild.id}`);
      guildData.channel = guildData.channel || {};

      if (!args[0]) {
        return message.reply("**اختر الإجراء** \`تشغيل\` أو \`إيقاف\`");
      }

      if (args[0] === "تشغيل" || args[0] === "on") {
        let num = args[1];

        if (num && (isNaN(num) || parseInt(num) < 1)) {
          return message.reply(`الرجاء توفير عدد صحيح بعد 'تشغيل' لتحديد عدد القنوات المسموح به.`);
        }

        guildData.channel.onoff = "on";
        guildData.channel.lmite = num || 3;
        db.set(`guild_${message.guild.id}`, guildData);
        return message.reply(`:white_check_mark: **تم تمكين نظام AntiChannel بنجاح! القنوات المسموح بها: ${guildData.channel.lmite}**`);
      }
      else if (args[0] === "إيقاف" || args[0] === "off") {
        guildData.channel.onoff = "off";
        db.set(`guild_${message.guild.id}`, guildData);

        // يمكنك اختيار حذف بيانات الخادم بأكملها أو فقط البيانات المتعلقة بالقناة
        // في هذا المثال، أنا أقوم بحذف بيانات الخادم بأكملها
        db.delete(`guild_${message.guild.id}`);

        return message.reply(`:x: **تم تعطيل نظام AntiChannel بنجاح!**`);
      } else {
        return message.reply(`**خطأ :x: وسيط غير صالح. الاستخدام:** antichannel [تشغيل/إيقاف] [عدد]`);
      }
    } catch (error) {
      console.error('خطأ في أمر antichannel:', error);
      message.reply('حدث خطأ في أمر antichannel.');
    }
  }
});