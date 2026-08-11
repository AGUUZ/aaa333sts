const Command = require("../../Command");
const Discord = require("discord.js");

module.exports = new Command({
    name: "unban",
    aliases: ["ارجاع"],
    description: "Unban a user from the server.",
    usage: `{prefix}unban <mention/userID/all> [reason (optional)]`,
    category: ["moderator"],
    memberPermissions: ["BanMembers"],
    botPermissions: ["Administrator"],
    ownerOnly: false,
    async run(client, message, args, db) {

        const [userID, ...reason] = message.content.split(/ +/g).slice(1);
        if (!userID) return message.channel.send(`**Please provide a user mention/ID**`);

        let user;
        if (args[1] === "all") {
            message.guild.bans.fetch().then(bans => {
                if (!bans.size) return message.channel.send('No members banned!');
                bans.forEach(b => message.guild.members.unban(b.user));
                return message.channel.send(`✅ -  **Unbanned everyone ${bans.size > 1 ? 'users' : 'user'}**.`);
            });
            return;
        } else {
            user = message.mentions.members.first() || await client.users.fetch(userID).catch(() => { });
        }

        if (!user) return message.channel.send(`**🙄 I can't find this member.**`);

        if (user.id === message.author.id || user.id === client.user.id) return message.channel.send(`**You can't unban yourself or the bot.**`);

        try {
            await message.guild.members.unban(user);
            message.channel.send(`✅ -  **${user.tag}** has been unbanned.`);
        } catch (err) {
            message.channel.send(`**🙄 The user \`${args}\` is not in the ban list.**`);
        }

        const logChannel = message.guild.channels.cache.find(channel => channel.name === "ban-unban");
        if (logChannel) {
            const logUnbanEmbed = new Discord.EmbedBuilder()
                .setTitle('UnBan')
                .setColor("DarkButNotBlack")
                .setThumbnail(user.avatarURL({ dynamic: true }))
                .setDescription(`تم فك الحظر عن هذا العضو **${user.user ? user.user.tag : user.tag}** من السيرفر`)
                .addFields(
                    { name: `By unban:`, value: `${message.author.tag}` },
                    { name: `User`, value: `${user.user ? user.user.tag : user.tag} - ${user.id}` },
                    { name: `Reason`, value: `${reason.length ? reason.join(" ") : "لا يوجد سبب"}` }
                )
                .setFooter({ text: `${message.author.tag}`, iconURL: `${message.author.displayAvatarURL({ dynamic: true })}` })
                .setTimestamp();
            logChannel.send({ embeds: [logUnbanEmbed] });
        }
    },
});