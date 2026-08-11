const Command = require("../../Command");
const { QuickDB } = require('quick.db'); 
const dbq = new QuickDB(); 

module.exports = new Command({
    name: "color",
    aliases: ["لون", "اللون"],
    description: "Assign or remove a color role based on a color number.",
    usage: `{prefix}color [numberColor]`,
    category: ["general"],
    memberPermissions: [""],
    botPermissions: [""],
    ownerOnly: false,
    async run(client, message, db) {

        // ✅ القنوات اللي عايز تمنع فيها الأمر
        const blockedChannels = [
            "1412461641697595523", // ID الشات الأول
            "1416792415830020220",
            "1013502913374593084"  // ID الشات التاني
        ];

        // لو القناة الحالية من الممنوعين -> يخرج بدون أي رد
        if (blockedChannels.includes(message.channel.id)) return;

        let cha = await dbq.get(`channel_${message.guild.id}`); 
        if (cha && !cha.includes(message.channel.toString())) return;

        let args = message.content.split(" ").slice(1);
        if (!args[0]) return message.channel.send("أدخل رقم اللون الذي تريده!");

        const colorNumber = parseInt(args[0]);
        if (isNaN(colorNumber) || colorNumber < 1 || colorNumber > 120)
            return message.channel.send("اللون الذي تم اختياره غير موجود أو الرتبة غير مسموح بها!");
        
        const roleName = colorNumber.toString();
        let role = message.guild.roles.cache.find((r) => r.name === roleName);
        if (!role) return message.channel.send("لم يتم العثور على تلك الرتبة!");

        if (!role.editable)
            return message.channel.send("لا يمكنني تعديل / إعطاء تلك الرتبة!");

        const memberRoles = message.member.roles.cache;

        if (memberRoles.some((r) => r.name === roleName)) {
            await message.member.roles.remove(role);
            message.reply(`**تم حذف اللون بنجاح.**`);
        } else {
            memberRoles.forEach((r) => {
                if (!isNaN(Number(r.name))) message.member.roles.remove(r).catch(console.error);
            });

            await message.member.roles.add(role);
            message.reply(`**تم تغيير اللون بنجاح.**`);
        }
    }
});
