const Command = require("../../Command.js");
module.exports = new Command({
  name: "antibot",
  aliases: ["anti-bot"],
  description: "منع الآخرين ب ادخال البوتات",
  usage: ["antibot [تشغيل/إيقاف]"],
  category: ["security"],
  memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
  ownerOnly: true,
  async run(client, message, args, db) {
    let guildData = await db.get(`guild_${message.guild.id}`);
    guildData.bot = guildData.bot || {};

    if (!args[0]) {
      return message.reply("**اختر الإجراء** \`تشغيل\` أو \`إيقاف\`");
    }

    if (args[0] === "تشغيل" || args[0] === "on") {

      guildData.bot.onoff = "on";
      guildData.bot.lmite = 1;
      db.set(`guild_${message.guild.id}`, guildData);
      return message.reply(`:white_check_mark: **تم تمكين نظام AntiBots بنجاح**`);
    }
    else if (args[0] === "إيقاف" || args[0] === "off") {
      guildData.bot.onoff = "off";
      db.set(`guild_${message.guild.id}`, guildData);

      db.delete(`guild_${message.guild.id}`);

      return message.reply(`:x: **تم تعطيل نظام AntiBot بنجاح!**`);
    } else {
      return message.reply(`**خطأ :x: وسيط غير صالح. الاستخدام:** antibot [تشغيل/إيقاف]`);
    }
  }
});
