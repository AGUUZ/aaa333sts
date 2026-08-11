const Command = require("../../Command.js");
module.exports = new Command({
    name: "antiwebhook",
    aliases: ["antiWebhook", "AntiWebhook"],
    description: "منع الآخرين من إنشاء أو حذف الويب هوك",
    usage: ["e!antiwebhook [تشغيل/إيقاف]"],
    category: ["security"],
    memberPermissions: ["administrator"],
    botPermissions: ["administrator"],
    ownerOnly: true,
    async run(client, message, args, db) {
        try {

            let guildData = await db.get(`guild_${message.guild.id}`);
            guildData.webhook = guildData.webhook || {};

            if (args[0] === "تشغيل" || args[0] === "on") {

                guildData.webhook.onoff = "on";
                guildData.webhook.lmite = 1;

                db.set(`guild_${message.guild.id}`, guildData);

                return message.reply(":white_check_mark: - **تم تمكين نظام AntiWebhook بنجاح!**");

            } else if (args[0] === "إيقاف" || args[0] === "off") {
                guildData.webhook.onoff = "off";
                db.set(`guild_${message.guild.id}`, guildData);

                return message.reply(":x: **تم تعطيل نظام AntiWebhook بنجاح!**");
            }

            return message.reply(`**:x: وسيط غير صالح. الاستخدام:** antiwebhook [تشغيل/إيقاف]`);
        } catch (error) {
            console.error('خطأ في أمر antiwebhook:', error);
            message.reply('حدث خطأ في أمر antiwebhook.');
        }
    }
});