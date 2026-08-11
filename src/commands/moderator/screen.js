const Command = require("../../Command");

module.exports = new Command({
    name: "العاب",
    aliases: ["لعب","ألعاب"],
    description: "Assign or remove a role for members.",
    usage: "{prefix}screen <@user>",
    category: ["moderator"],
    memberPermissions: ["ManageRoles"],
    botPermissions: ["Administrator"],
    async run(client, message, args, db) {
        const screenRoleID = await db.get(`role_${message.guild.id}_screen`); // دور
        if (!screenRoleID) {
            return message.reply("لم يتم تحديد دور لهذا الأمر بعد.");
        }


        let targetMember = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

        if (!targetMember) {
            return message.reply("الرجاء تحديد عضو بواسطة الإشارة أو الهوية.");
        }

        if (targetMember.roles.cache.has(screenRoleID)) {
            await targetMember.roles.remove(screenRoleID);
            return message.reply(`:white_check_mark: تمت إزالة الدور بنجاح من ${targetMember.user.tag}.`);
        } else {
            await targetMember.roles.add(screenRoleID);
            return message.reply(`:white_check_mark: تمت إضافة الدور بنجاح لـ ${targetMember.user.tag}.`);
        }
    }
});
