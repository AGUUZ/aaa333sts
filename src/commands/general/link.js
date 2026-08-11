const Discord = require("discord.js");
const Command = require("../../Command");

const linkCooldowns = new Map(); // تخزين معلومات مهلة الروابط لكل عضو

module.exports = new Command({
    name: "link",
    aliases: ["رابط"],
    description: "send link server Dm",
    usage: `{prefix}link`,
    category: ["general"],
    memberPermissions: [""],
    botPermissions: [""],
    ownerOnly: false,
    async run(client, message, args, db) {


        const authorId = message.author.id;

        if (linkCooldowns.has(authorId)) {
            const cooldown = linkCooldowns.get(authorId);
            const currentTime = Date.now();

            if (currentTime < cooldown) {

                const remainingTime = cooldown - currentTime;
                const remainingTimeString = ms(remainingTime, { long: true });
                message.reply(`مهلة الروابط قيد العمل. يرجى الانتظار لمدة ${remainingTimeString} قبل طلب رابط جديد.`);
                return;
            }
        }

        var invite = await message.channel.createInvite({
            maxAge: 43200,
            maxUses: 5,
            unique: true
        });

        message.react('✅').catch(() => { }).catch(() => {
            return message.react('❌').catch(() => { });
        });

        message.author.send(`**User** : 5\n**Time** : 12h\n**Link** ${invite.url}`);

        const cooldownTime = Date.now() + ms('12h'); // مدة مهلة الروابط بعد إرسالها (هنا 5 دقائق)
        linkCooldowns.set(authorId, cooldownTime);


    }
})