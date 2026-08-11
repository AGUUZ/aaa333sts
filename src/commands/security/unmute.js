const Command = require("../../Command.js");

module.exports = new Command({
    name: "unmute",
    aliases: ["احكي","فك", "تكلم"],
    description: "إلغاء ميوت لعضو في السيرفر",
    usage: ["unmute <العضو المستهدف>"],
    category: ["security"],
    memberPermissions: ["MuteMembers", "SendMessages"],
    botPermissions: ["MuteMembers", "SendMessages"],
    ownerOnly: false,
    async run(client, message, args, db) {
        try {
            // جلب هوية المستخدم أو الإشارة إليه
            let [userID] = message.content.split(/ +/g).slice(1);
            let user = message.mentions.members.first() || message.guild.members.cache.get(userID);
            if (!user) return message.channel.send("Please provide a user mention/ID");

            // استبدال 'ROLE_ID' بالـ ID الخاص برتبة "MutedSecurity"
            let role = message.guild.roles.cache.get('1291927700122112020'); 
            if (!role) return message.channel.send("دور الكتم غير موجود في السيرفر");

            // التأكد من أن المستخدم مكتوم
            if (!user.roles.cache.has(role.id)) return message.channel.send("**العضو ليس مكتومًا**");

            // التأكد من صلاحيات المستخدم والـ bot
            if (user.id === message.author.id || user.id === client.user.id) return message.channel.send("**لا يمكنك فعل ذلك بنفسك أو بالنسبة لي.**");
            if (user.roles.highest.position >= message.guild.members.me.roles.highest.position || user.roles.highest.position >= message.member.roles.highest.position || !user.moderatable) {
                return message.reply("لا يمكنك فك الكتم عن هذا العضو بسبب تداخل الصلاحيات.");
            }

            // إزالة دور الكتم
            await user.roles.remove(role, `بواسطة: ${message.author.tag}`);
            message.channel.send(`✅ ${user.user.username} unmuted!`);
        } catch (error) {
            console.error(error);
            message.reply("حدث خطأ أثناء تنفيذ الأمر.");
        }
    }
});
