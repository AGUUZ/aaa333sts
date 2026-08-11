const Command = require("../../Command.js");
const Discord = require("discord.js");
const { warnings, saveWarnings } = require("./warningsData.js"); // استيراد التحذيرات من warningsData.js

module.exports = new Command({
    name: "warn",
    aliases: ["تحذير", "إنذار","انذار"],
    description: "إرسال تحذير إلى عضو عبر رسالة خاصة",
    usage: `{prefix}warnn <mention/userID> [reason]`,
    category: ["moderator"],
    memberPermissions: ["ManageMessages"],
    botPermissions: ["SendMessages"],
    ownerOnly: false,
    async run(client, message, args, db) {
        const [userID, ...reason] = args;
        if (!userID) return message.channel.send(`**Please provide a user mention/ID**`);

        const user = message.mentions.members.first() || await client.users.fetch(userID).catch(() => { });
        if (!user) return message.channel.send(`**🙄 لا أستطيع العثور على هذا العضو.**`);

        if (user.id === message.author.id || user.id === client.user.id) return message.channel.send(`**لا يمكنك تحذير نفسك أو البوت.**`);

        const member = message.guild.members.cache.get(user.id);
        if (member && !member.manageable) return message.channel.send(`**لا أستطيع تحذير هذا العضو.**`);
        if (member && (member.roles.highest.position >= message.guild.members.me.roles.highest.position || member.roles.highest.position >= message.member.roles.highest.position)) {
            return message.reply("🙄 **يرجى مراجعة الأذونات.**");
        }

        if (!reason.length) {
            return message.channel.send("**يجب عليك تقديم سبب للتحذير.**");
        }

        // حفظ التحذير في warnings.js
        if (!warnings[user.id]) warnings[user.id] = [];
        warnings[user.id].push({
            moderator: message.author.tag,
            reason: reason.join(" "),
            date: new Date().toLocaleString()
        });

        // حفظ التحذيرات في warningsData.js
        saveWarnings();

        const userWarnEmbed = new Discord.EmbedBuilder()
            .setColor("Red")
            .setTitle(`⚠ You have been warned!`)
            .setDescription(`${reason.join(" ")}`)
            .setFooter({ text: `${message.guild.name}`, iconURL: `${message.guild.iconURL({ dynamic: true, format: "png" })}` });

        user.send({ embeds: [userWarnEmbed] }).catch(() => {
            message.channel.send("🙄 **لا يمكن إرسال رسالة مباشرة لهذا العضو.**");
        });

        message.channel.send(`✅ **${user.user ? user.user.tag : user.tag}** warned!`);
    },
});
