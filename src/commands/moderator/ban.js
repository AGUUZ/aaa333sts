const Command = require("../../Command");
const { EmbedBuilder } = require("discord.js");

module.exports = new Command({
    name: "ban",
    aliases: ["حظر", "طير", "بان"],
    description: "",
    usage: `{prefix}ban <mention/userID> [time (optional)] [reason (optional)]`,
    category: ["moderator"],
    memberPermissions: ["BanMembers"],
    botPermissions: ["Administrator"],
    ownerOnly: false,
    async run(client, message, args, db) {
        // نستخدم args التي تأتي من معالج الرسائل لتجنب المشاكل
        const [userID, time, ...reason] = message.content.startsWith(client.config.prefix)
            ? message.content.slice(client.config.prefix.length).trim().split(/ +/).slice(1)
            : message.content.trim().split(/ +/).slice(1);
            
        if (!userID) return message.channel.send(`**Please provide a user mention/ID**`);

        // طريقة أفضل وأكثر أمانًا لجلب المستخدم
        const userToBan = await client.users.fetch(userID.replace(/[<@!>]/g, '')).catch(() => null);
        if (!userToBan) return message.channel.send(`**🙄 I can't find this member.**`);

        if (userToBan.id === message.author.id) return message.channel.send(`**You can't ban yourself.**`);
        if (userToBan.id === client.user.id) return message.channel.send(`**You can't ban the bot.**`);

        const member = await message.guild.members.fetch(userToBan.id).catch(() => null);
        if (member) {
            if (!member.bannable) return message.channel.send(`**I cannot ban this member.**`);
            if (member.roles.highest.position >= message.member.roles.highest.position && message.guild.ownerId !== message.author.id) {
                return message.reply("🙄 **You cannot ban a member with an equal or higher role.**");
            }
        }

        const reasonText = reason.length > 0 ? reason.join(" ") : "No reason provided";

        // --- ⭐ بداية منطقة التصحيح ⭐ ---
        const guildIcon = message.guild.iconURL({ dynamic: true });
        const userAvatar = userToBan.displayAvatarURL({ dynamic: true });
        const authorAvatar = message.author.displayAvatarURL({ dynamic: true });

        const userBanEmbed = new EmbedBuilder()
            .setColor("DarkButNotBlack")
            .setTitle(`You were Banned`)
            .addFields(
                { name: `Banned by`, value: `${message.author.tag}` },
                { name: `Reason`, value: reasonText }
            )
            .setTimestamp();
        
        // التحقق من وجود أيقونة للسيرفر قبل إضافتها
        if (guildIcon) {
            userBanEmbed.setFooter({ text: message.guild.name, iconURL: guildIcon });
        } else {
            userBanEmbed.setFooter({ text: message.guild.name });
        }
        // --- نهاية منطقة التصحيح ⭐ ---

        const minutes = parseInt(time);
        if (time && !isNaN(minutes)) {
            const milliseconds = minutes * 60 * 1000;
            userBanEmbed.addFields({ name: "Duration", value: `${minutes} minute${minutes > 1 ? "s" : ""}` });
            setTimeout(() => {
                message.guild.members.unban(userToBan.id, "Temporary ban finished.").catch(console.error);
            }, milliseconds);
        } else {
            userBanEmbed.addFields({ name: "Duration", value: `Permanent` });
        }

        await userToBan.send({ embeds: [userBanEmbed] }).catch(() => {
            console.log(`Could not DM the user ${userToBan.tag}.`);
        });

        try {
            await message.guild.members.ban(userToBan, { reason: `By: ${message.author.tag} | Reason: ${reasonText}` });
            message.channel.send(`**${userToBan.tag}** has been banned from the server!`);

            const logChannel = message.guild.channels.cache.find(channel => channel.name === "ban-unban");
            if (logChannel) {
                const logBanEmbed = new EmbedBuilder()
                    .setTitle('Member Banned')
                    .setColor("DarkButNotBlack")
                    .setDescription(`**${userToBan.tag}** was banned from the server.`)
                    .addFields(
                        { name: `Banned By:`, value: `${message.author.tag}` },
                        { name: `User:`, value: `${userToBan.tag} - (${userToBan.id})` },
                        { name: `Reason:`, value: reasonText }
                    )
                    .setTimestamp();
                
                if (userAvatar) {
                    logBanEmbed.setThumbnail(userAvatar);
                }
                if (authorAvatar) {
                    logBanEmbed.setFooter({ text: message.author.tag, iconURL: authorAvatar });
                } else {
                    logBanEmbed.setFooter({ text: message.author.tag });
                }
                
                logChannel.send({ embeds: [logBanEmbed] });
            }
        } catch (err) {
            console.error(err);
            message.channel.send("🙄 An error occurred while trying to ban this user.");
        }
    },
});