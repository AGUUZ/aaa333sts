const Command = require("../../Command");
const Discord = require("discord.js");

module.exports = new Command({
    name: "kick",
    aliases: ["كيك", "طرد"],
    description: "Kick a user from the server.",
    usage: `{prefix}kick <mention/userID> [reason (optional)]`,
    category: ["moderator"],
    memberPermissions: ["KickMembers"], // صلاحية العضو
    botPermissions: ["KickMembers"],    // صلاحية البوت
    ownerOnly: false,
    async run(client, message, args, db) {

        const [userID, ...reason] = message.content.split(/ +/g).slice(1);
        if (!userID) return message.channel.send(`**Please provide a user mention/ID**`);

        if (message.reference) return message.channel.send(`🙄 **I can't find this member.**`);

        const user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

        if (!user) return message.channel.send(`**🙄 I can't find this member.**`);
        if (user.id === message.author.id) return message.channel.send(`**You can't kick yourself.**`);
        if (user.id === client.user.id) return message.channel.send(`**You can't kick me!**`);

        if (
            user.roles.highest.position >= message.guild.members.me.roles.highest.position ||
            user.roles.highest.position >= message.member.roles.highest.position
        ) {
            return message.reply("The user's position must be lower than mine and yours.");
        }

        if (!user.kickable) return message.channel.send(`**That user is not kickable.**`);

        await user.kick(reason.join(" ") || "No reason provided");
        message.channel.send(`✅ -  **${user.user.tag} kicked from the server!**`);

        const logChannel = message.guild.channels.cache.find(channel => channel.name === "ban-unban");
        if (logChannel) {
            const kickLogEmbed = new Discord.EmbedBuilder()
                .setTitle('Kick')
                .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
                .setColor("DarkButNotBlack")
                .setThumbnail(user.user.displayAvatarURL({ dynamic: true }))
                .addFields(
                    { name: `Kicked by`, value: `<@!${message.author.id}> - ${message.author.tag}` },
                    { name: `User`, value: `${user.user.tag} - ${user.user.id}` },
                    { name: `Reason`, value: reason.join(" ") || "No reason provided" }
                )
                .setTimestamp()
                .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL() });
            logChannel.send({ embeds: [kickLogEmbed] });
        }
    },
});
