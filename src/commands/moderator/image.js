const Command = require("../../Command");

module.exports = new Command({
    name: "صوره",
    aliases: ["صور","صورة"],
    description: "تعيين أو إزالة دور للأعضاء.",
    usage: "{prefix}image <@user>",
    category: ["moderator"],
    memberPermissions: ["ManageRoles"],
    botPermissions: ["Administrator"],
    async run(client, message, args, db) {
        const imageRoleID = await db.get(`role_${message.guild.id}_image`); // دور
        if (!imageRoleID) {
            return message.reply("لم يتم تحديد دور لهذا الأمر بعد.");
        }

        const imageRole = message.guild.roles.cache.get(imageRoleID);

        let targetMember = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

        if (!targetMember) {
            return message.reply("الرجاء تحديد عضو بواسطة الإشارة أو الهوية.");
        }

        if (targetMember.roles.cache.has(imageRoleID)) {
            // إذا كان العضو يمتلك الدور بالفعل، قم بإزالته
            await targetMember.roles.remove(imageRoleID);
            return message.reply(`:white_check_mark: تمت إزالة الدور بنجاح من ${targetMember.user.tag}.`);
        } else {
            await targetMember.roles.add(imageRoleID);
            return message.reply(`:white_check_mark: تمت إضافة الدور بنجاح لـ ${targetMember.user.tag}.`);
        }
    }
});
