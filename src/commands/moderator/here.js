const Command = require("../../Command");

module.exports = new Command({
    name: "here",
    aliases: ["هير"],
    description: "Clear messages in the server.",
    usage: "{prefix}here <@user>",
    category: ["moderator"],
    memberPermissions: ["ManageRoles"],
    botPermissions: ["Administrator"],
    async run(client, message, args, db) {
        const hereRoleID = await db.get(`role_${message.guild.id}_here`); // دور
        if (!hereRoleID) {
            return message.reply("لم يتم تحديد دور لهذا الأمر بعد.");
        }

  
        let targetMember = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

        if (!targetMember) {
            return message.reply("الرجاء تحديد عضو بواسطة الإشارة أو الهوية.");
        }

        if (targetMember.roles.cache.has(hereRoleID)) {
            await targetMember.roles.remove(hereRoleID);
            return message.reply(`:white_check_mark: تم إزالة الدور بنجاح من ${targetMember.user.tag}.`);
        } else {
            await targetMember.roles.add(hereRoleID);
            return message.reply(`:white_check_mark: تمت إضافة الدور بنجاح لـ ${targetMember.user.tag}.`);
        }
    }
});
