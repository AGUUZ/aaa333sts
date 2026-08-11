const Command = require("../../Command.js");
module.exports = new Command({
  name: "antikick",
  aliases: ["AntiKick", "Antikick"],
  description: "منع الآخرين من طرد أعضاء خادمك بشكل جماعي",
  usage: ["antikick [تشغيل/إيقاف] [عدد]"],
  category: ["security"],
  memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
  ownerOnly: true,
  async run(client, message, args, db) {
    try {
      let guildData = await db.get(`guild_${message.guild.id}`);
      guildData.kick = guildData.kick || {};

      if (!args[0]) {
        return message.reply("**اختر الإجراء** \`تشغيل\` أو \`إيقاف\`");
      }

      if (args[0] === "تشغيل" || args[0] === "on") {
        let num = args[1];

        if (num && (isNaN(num) || parseInt(num) < 1)) {
          return message.reply(`الرجاء توفير عدد صحيح بعد 'تشغيل' لتحديد عدد الطرد المسموح به.`);
        }

        guildData.kick.onoff = "on";
        guildData.kick.lmite = num || 3;
        db.set(`guild_${message.guild.id}`, guildData);
        return message.reply(`:white_check_mark: **تم تمكين نظام AntiKick بنجاح! الطرد المسموح به: ${guildData.kick.lmite}**`);
      } else if (args[0] === "إيقاف" || args[0] === "off") {
        guildData.kick.onoff = "off";
        // لا حاجة لحذف بيانات الخادم بأكملها، فقط قم بتحديث البيانات المتعلقة بالطرد
        db.set(`guild_${message.guild.id}`, guildData);
        return message.reply(`:x: **تم تعطيل نظام AntiKick بنجاح!**`);
      } else {
        return message.reply(`**خطأ :x: وسيط غير صالح. الاستخدام:** AntiKick [تشغيل/إيقاف] [عدد]`);
      }
    } catch (error) {
      console.error('خطأ في أمر antikick:', error);
      message.reply('حدث خطأ في أمر antikick.');
    }
  }
});