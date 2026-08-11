const Command = require("../../Command");
const Discord = require("discord.js");
const ms = require("ms");
const prettyMs = require("pretty-ms");

module.exports = new Command({
    name: "unnnmute",
    aliases: ["فك"],
    description: "Unmute a user in the server.",
    usage: `{prefix}unmute <mention/userID> [reason]`,
    category: ["moderator"],
    memberPermissions: ["MuteMembers"],
    botPermissions: ["Administrator"],
    async run(client, message, args, dbq) {



        let [userID, ...reason] = message.content.split(/ +/g).slice(1);
        let user = message.mentions.members.first() || message.guild.members.cache.get(userID);
        if (!userID) return message.channel.send("Please provide a user mention or id");

        let role = message.guild.roles.cache.find(role => role.name === "Muted");
        if (!user) return message.channel.send(`:rolling_eyes: **I can't find this member**`)

        if (!user) return message.channel.send(`:rolling_eyes: **I can't find this member**`);
        if (user.id === message.author.id) return message.channel.send(`**You can not do yourself**`);
        if (user.id === client.user.id) return message.channel.send(`**You can't work for me mute.**`);

        if (user.roles.highest.position >= message.guild.members.me.roles.highest.position) return message.reply("The user position must be lower than mine.");
        if (user.roles.highest.position >= message.member.roles.highest.position) return message.reply("The user position must be lower than yours.");
        if (!user.moderatable) return message.reply("Cannot mute this member.")

        if (!role || !user.roles.cache.has(role.id)) return message.channel.send("**The user is not muted**")

        const MuteData = await dbq.get(`${user.id}_${message.guild.id}_mute`);
        if (!MuteData) return message.reply("❌ This user isn't mute data.");

        await user.roles.remove(role, `by: ${message.author.tag} - reasone: ازاله رول الميوت`).catch(console.log);
        await db.delete(`${user.id}_${message.guild.id}_mute`);

        message.channel.send(`${user.user.tag} **unmuted from the text!**`);

        // loog
        var logChannel = message.guild.channels.cache.find(channel => channel.name === "mute-unmute");
        if (!logChannel) return
        const logmute = new Discord.EmbedBuilder()
            .setTitle('UnMute')
            .setColor("DarkButNotBlack")
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .addFields(
                {
                    name: "**User**",
                    value: `${user.user ? user.user.tag : user.tag} - ${user.id}`
                }, {
                name: `**UnMuted by**`,
                value: `${message.author.tag}`
            }, {
                name: `**Reason**`,
                value: MuteData.reason
            }, {
                name: "Duration",
                value: prettyMs(MuteDataForBase.time - Date.now(), { verbose: true }),
                inline: true
            }, {
                name: `**Time Mute**`,
                value: `End Time: <t:${parseInt(MuteData.time / 1000)}>`
            })
            .setFooter({ text: `${message.author.tag}`, iconURL: `${message.author.displayAvatarURL({ dynamic: true })}` })
            .setTimestamp()
        logChannel.send({ embeds: [logmute] })
    }

})