const Command = require("../../Command");
const Discord = require("discord.js");
const { QuickDB } = require('quick.db'); // تأكد من أنك تستورد مكتبة قاعدة البيانات
const dbq = new QuickDB(); // تعريف dbq

module.exports = new Command({
    name: "unsjn",
    aliases: ["عفو","افراج"],
    description: "Release users from jail.",
    usage: "{prefix}unsjn <user>",
    category: ["moderator"],
    memberPermissions: ["ManageMessages"],
    botPermissions: ["MuteMembers"],
    ownerOnly: false,
    async run(client, message, args, db) {
        const jailRoleId = await db.get(`jailRole_${message.guild.id}`);
        const jailLogId = await db.get(`jailChannel_${message.guild.id}`);
        const jailRole = message.guild.roles.cache.get(jailRoleId);
        const jailLog = message.guild.channels.cache.get(jailLogId);

        if (!jailRoleId) return message.reply(`❌ There is no jail role id.`);
        if (!jailRole) return message.reply(`❌ The jail role is invalid.`);

        const user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

        if (!user) return message.reply(`❌ You must mention a member/id.`);
        if (user.user.bot) return message.reply(`❌ You cannot mention bots.`);
        if (user.id == message.author.id) return message.reply(`❌ You cannot mention yourself.`);

        const JailData = await dbq.get(`${user.id}_${message.guild.id}_jail`);
        if (!JailData) return message.reply("❌ This user isn't imprisoned.");

        if (user.roles.highest.position >= message.guild.members.me.roles.highest.position) return message.reply("❌ The user position must be lower than mine.");
        if (user.roles.highest.position >= message.member.roles.highest.position) return message.reply("❌ The user position must be lower than yours.");

        await user.roles.remove(jailRole).catch(console.log);
        await user.roles.add(JailData.roles).catch(console.log);

        await db.delete(`${user.id}_${message.guild.id}_jail`);

        const JailDataEmbed = new Discord.EmbedBuilder()
            .setColor("Green")
            .setTitle("A prisoner has been released")
            .setThumbnail(user.user.displayAvatarURL({ forceStatic: true }))
            .addFields([
                {
                    name: "User",
                    value: user.toString(),
                    inline: true
                },
                {
                    name: "Reason",
                    value: JailData.reason,
                    inline: true
                },
                {
                    name: "Ends Since",
                    value: `<t:${parseInt(JailData.time / 1000)}>`,
                    inline: true
                },
                {
                    name: "Roles",
                    value: `${JailData.roles.map(r => `<@&${r}>`).join(" | ") || "None"}`,
                    inline: true
                },
            ])
            .setFooter({ text: `Released by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ forceStatic: true }) })
            .setTimestamp()

        jailLog?.send({ embeds: [JailDataEmbed] })

        message.reply(`✅ ${user} was released from prison.`);
    }
})