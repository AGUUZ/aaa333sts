const Command = require("../../Command");
const { QuickDB } = require('quick.db'); // تأكد من أنك تستورد مكتبة قاعدة البيانات
const dbq = new QuickDB(); // تعريف dbq

module.exports = new Command({
    name: "color",
    aliases: ["لون", "اللون"],
    description: "Assign or remove a color role based on a color number.",
    category: ["general"],
    memberPermissions: [""],
    botPermissions: [""],
    ownerOnly: false,
    async run(client, message, db) {
        let cha = await dbq.get(`channel_${message.guild.id}`); // استخدم dbq هنا
        if (cha && !cha.includes(message.channel.toString())) return;

        // تحقق مما إذا كانت الرسالة تتضمن الكلمة "color" أو "لون" أو "اللون"
        if (!message.content.startsWith("color") && !message.content.startsWith("لون") && !message.content.startsWith("اللون")) return;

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
