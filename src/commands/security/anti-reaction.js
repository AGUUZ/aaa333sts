const reactions = [
    { emoji: "❤️", action: "Reaction 1" },
];
const Command = require("../../Command.js");
module.exports = new Command({
    name: "antireaction",
    aliases: ["anti-reaction"],
    description: "منع الآخرين من إنشاء أو حذف القنوات",
    usage: ["antireaction [تشغيل/إيقاف]"],
   category: ["security"],
   memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
    ownerOnly: true,
    async run(client, message, args, db) {
        try {
            let guildData = await db.get(`guild_${message.guild.id}`);
            guildData.reaction = guildData.reaction || {};

            if (!args[0]) {
                return message.reply("**اختر الإجراء** \`تشغيل\` أو \`إيقاف\`");
            }

            if (args[0] === "تشغيل" || args[0] === "on") {
                const confirmMessage = await message.reply("رد على هذه الرسالة للتأكيد.");

                for (const reaction of reactions) {
                    await confirmMessage.react(reaction.emoji);
                }

                const filter = (reaction, user) => reactions.map(r => r.emoji).includes(reaction.emoji.name) && user.id === message.author.id;
                const collected = await confirmMessage.awaitReactions({ filter, max: 1, time: 30000 });

                if (collected.size === 0) {
                    return message.reply("لم يتم استلام أي رد. تم إلغاء الإجراء.");
                }

                const userReaction = collected.first();
                const selectedReaction = reactions.find(r => r.emoji === userReaction.emoji.name);

                if (selectedReaction) {
                    guildData.reaction.onoff = "on";
                    guildData.reaction.selectedReaction = selectedReaction.action; // حفظ الإجراء المحدد في قاعدة البيانات
                    db.set(`guild_${message.guild.id}`, guildData);
                    return message.reply(`:white_check_mark: **تم تمكين نظام AntiReaction بنجاح وتكوينه بشكل صحيح لـ ${selectedReaction.emoji}!**`);
                } else {
                    return message.reply("تم اختيار رد غير صالح.");
                }
            } else if (args[0] === "إيقاف" || args[0] === "off") {
                guildData.reaction.onoff = "off";
                guildData.reaction.selectedReaction = null; // مسح الإجراء المحدد عند إيقاف التشغيل
                db.set(`guild_${message.guild.id}`, guildData);

                return message.reply(`:x: **تم تعطيل نظام AntiReaction بنجاح!**`);
            } else {
                return message.reply(`**خطأ :x: وسيط غير صالح. الاستخدام:** antireaction [تشغيل/إيقاف]`);
            }
        } catch (error) {
            console.error('خطأ في أمر antireaction:', error);
            message.reply('حدث خطأ في أمر antireaction.');
        }
    }
});