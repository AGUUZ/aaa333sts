const Command = require("../../Command.js");
const Discord = require("discord.js");
const { warnings } = require("./warningsData.js"); // استيراد التحذيرات من warningsData.js

module.exports = new Command({
    name: "warnlist",
    aliases: ["تحذيرات", "قائمة-التحذيرات","انذارات"],
    description: "عرض قائمة بالتحذيرات التي تم إصدارها للأعضاء",
    usage: `{prefix}warn-list`,
    category: ["moderator"],
    memberPermissions: ["ManageMessages"],
    botPermissions: ["SendMessages"],
    ownerOnly: false,
    async run(client, message, args, db) {
        let warnListEmbed = new Discord.EmbedBuilder()
            .setColor("Yellow")
            .setTitle("📜 قائمة التحذيرات")
            .setFooter({ text: `${message.guild.name}`, iconURL: `${message.guild.iconURL({ dynamic: true, format: "png" })}` });

        if (Object.keys(warnings).length === 0) {
            return message.channel.send("**لا توجد تحذيرات تم إصدارها.**");
        }

        for (const [userID, warnArray] of Object.entries(warnings)) {
            const user = await client.users.fetch(userID).catch(() => null);
            if (user) {
                let warnDetails = warnArray.map((warn, index) => `**${index + 1}.** بواسطة: ${warn.moderator} | السبب: ${warn.reason} | التاريخ: ${warn.date}`).join("\n");
                warnListEmbed.addFields({ name: `تحذيرات لـ ${user.tag}`, value: warnDetails });
            }
        }

        message.channel.send({ embeds: [warnListEmbed] });
    },
});
