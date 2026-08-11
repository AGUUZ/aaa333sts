const Command = require("../../Command");
const { EmbedBuilder } = require("discord.js");
const { QuickDB } = require('quick.db'); // تأكد من أنك تستورد مكتبة قاعدة البيانات
const dbq = new QuickDB(); // تعريف dbq تأكد من تحديث هذا المسار ليشير إلى ملف قاعدة البيانات لديك

module.exports = new Command({
    name: "points",
    aliases: ["add-points", "remove-points"],
    description: "إضافة أو خصم النقاط من الأعضاء",
    usage: `{prefix}points @user [number]`,
    category: ["admin"],
    memberPermissions: ["ManageMessages"], // تأكد من أن لديك الأذونات اللازمة
    botPermissions: ["SendMessages"],
    ownerOnly: false,
    async run(client, message, args) {
        const user = message.mentions.members.first();
        const points = parseInt(args[1]);

        if (!user) {
            return message.channel.send("🙄 **يرجى تحديد عضو.**");
        }

        if (isNaN(points)) {
            return message.channel.send("🙄 **يرجى إدخال عدد صحيح من النقاط.**");
        }

        // الحصول على بيانات النقاط الحالية من قاعدة البيانات
        let currentPoints = await dbq.get(`${user.id}_points`) || 0;

        // إضافة أو خصم النقاط بناءً على قيمة points
        if (points < 0) {
            // خصم النقاط
            currentPoints += points; // خصم النقاط
            currentPoints = currentPoints < 0 ? 0 : currentPoints; // إذا كانت النقاط أقل من 0 اجعلها صفر
        } else {
            // إضافة النقاط
            currentPoints += points; // إضافة النقاط
        }

        // تحديث النقاط في قاعدة البيانات
        await dbq.set(`${user.id}_points`, currentPoints);

        // إنشاء رسالة الرد
        const embed = new EmbedBuilder()
            .setColor('Green')
            .setTitle(`نقاط العضو ${user.user.tag}`)
            .setDescription(`${points > 0 ? "✅ تم إضافة" : "❌ تم خصم"} **${Math.abs(points)}** نقطة(s) لـ ${user.user.tag}.`)
            .addFields(
                { name: "النقاط الحالية", value: `${currentPoints}`, inline: true },
            )
            .setFooter({ text: `${message.guild.name}`, iconURL: `${message.guild.iconURL({ dynamic: true, format: "png" })}` });

        await message.reply({ embeds: [embed] });
    }
});
