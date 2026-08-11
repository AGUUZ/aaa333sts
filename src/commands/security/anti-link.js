const Command = require("../../Command.js");
module.exports = new Command({
  name: "antilink",
  aliases: ["anti-link"],
  description: "Prevent others from mass banning your members",
  usage: ["antilink [on/off]"],
  category: ["security"],
  memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
  ownerOnly: true,
  async run(client, message, args, db) {

    try {
      let guildData = await db.get(`guild_${message.guild.id}`);
      guildData.link = guildData.link || {};

      if (!args[0]) {
        return message.reply("**اختر الإجراء** \`تشغيل\` أو \`إيقاف\`");
      }

      if (args[0] === "تشغيل" || args[0] === "on") {
        guildData.link.onoff = "on";
        db.set(`guild_${message.guild.id}`, guildData);
        return message.reply(`:white_check_mark: **تم تمكين نظام AntiLink بنجاح!**`);
      }
       else if (args[0] === "إيقاف" || args[0] === "off") {
        guildData.link.onoff = "off";
        db.set(`guild_${message.guild.id}`, guildData);

        // لا حاجة لحذف بيانات الخادم بأكملها، فقط قم بتحديث البيانات المتعلقة بالرابط
        db.delete(`guild_${message.guild.id}`);

        return message.reply(`:x: **تم تعطيل نظام AntiLink بنجاح!**`);
      } else {
        return message.reply(`**خطأ :x: وسيط غير صالح. الاستخدام:** AntiLink [تشغيل/إيقاف]`);
      }
    } catch (error) {
      console.error('خطأ في أمر antilink:', error);
      message.reply('حدث خطأ في أمر antilink.');
    }

  }
});