const Discord = require('discord.js');
const mongoose = require('mongoose');

const pointsSchema = new mongoose.Schema({
    user: String,
    points: { type: Number, default: 0 }
});

const Points = mongoose.model('Points', pointsSchema);

const Command = require("../../Command");
module.exports = new Command({
    name: "points11",
    aliases: [],
    description: "إدارة نقاط الأعضاء",
    usage: `{prefix}points @user +<number>\n{prefix}points @user -<number>`,
    category: ["admin"],
    memberPermissions: ["ManageRoles"],
    botPermissions: ["ManageRoles"],
    ownerOnly: true,
    async run(client, message, args) {
        const user = message.mentions.users.first();
        if (!user) return message.reply('يرجى ذكر مستخدم لإدارة النقاط.');

        try {
            let doc = await Points.findOne({ user: user.id });
            if (!doc) {
                // إذا لم يوجد مستخدم ، إنشاء نقاط جديدة للمستخدم
                doc = new Points({ user: user.id });
            }

            let response = '';
            if (args[1] === 'rest') {
                // إعادة ضبط النقاط
                doc.points = 0;
                response = `تم إعادة نقاط ${user.username} إلى 0.`;
            } else if (args[1].startsWith('+')) {
                // إضافة النقاط للمستخدم
                const pointsToAdd = parseInt(args[1].slice(1), 10);
                if (!isNaN(pointsToAdd)) {
                    doc.points += pointsToAdd;
                    response = `تم إضافة ${pointsToAdd} نقاط إلى ${user.username}.`;
                } else {
                    response = 'يرجى تحديد قيمة صحيحة لإضافة النقاط.';
                }
            } else if (args[1].startsWith('-')) {
                // سحب النقاط من المستخدم
                const pointsToSubtract = parseInt(args[1].slice(1), 10);
                if (!isNaN(pointsToSubtract)) {
                    if (doc.points >= pointsToSubtract) {
                        doc.points -= pointsToSubtract;
                        response = `تم خصم ${pointsToSubtract} نقاط من ${user.username}. النقاط المتبقية: ${doc.points}.`;
                    } else {
                        doc.points = 0; // إذا كانت النقاط أقل من المطلوبة
                        response = `نقاط ${user.username} أقل من ${pointsToSubtract}. تم ضبط النقاط إلى 0.`;
                    }
                } else {
                    response = 'يرجى تحديد قيمة صحيحة لسحب النقاط.';
                }
            } else {
                return message.reply('يرجى استخدام +<number> أو -<number> لتعديل النقاط.');
            }

            await doc.save();
            message.channel.send(response);
        } catch (err) {
            console.error(err);
            message.channel.send('حدث خطأ أثناء إدارة النقاط.');
        }
    }
});
