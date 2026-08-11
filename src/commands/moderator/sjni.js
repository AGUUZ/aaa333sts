const Command = require("../../Command");

module.exports = new Command({
    name: "sjni",
    aliases: ["سجني"],
    description: "Set jail role for users.",
    usage: "{prefix}sjnrole <role>",
    category: ["moderator"],
    memberPermissions: ["Administrator"],
    botPermissions: ["MuteMembers"],
    ownerOnly: false,
    async run(client, message, args, db) {

        const user = message.mentions.members.first() || message.guild.members.cache.get(args[0]) || message.member;
        const uu = await db.get(`jailRole_${message.guild.id}`);

        if (!user) return message.reply(`❌ You must mention a member/id.`);
        if (user.user.bot) return message.reply(`❌ You cannot mention bots.`);
        if (user.id == message.author.id) return message.reply(`❌ You cannot mention yourself.`);

        if (user.id !== message.author.id && !uu && !message.member.permissions.has("ManageMessages")) return message.reply(`❌ You must have \`ManageMessages\` permission to see ${user}'s prison status.`);

        const JailData = await db.get(`${user.id}_${message.guild.id}_jail`);

        if (!JailData) return message.reply(`❌ ${user} isn't imprisoned.`);

        const moderator = await client.users.fetch(JailData.moderatorId);
     
        const JailDataEmbed = new Discord.EmbedBuilder()
            .setColor("#2f3136")
            .setTitle("Imprisoned User")
            .setThumbnail(user.displayAvatarURL({ forceStatic: true }))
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
            .setFooter({ text: `Imprisoned by ${moderator?.tag || "Unknown"}`, iconURL: moderator?.displayAvatarURL({ forceStatic: true }) })
            .setTimestamp()

        message.reply({ embeds: [JailDataEmbed] });


    }
})
