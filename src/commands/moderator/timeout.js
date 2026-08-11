const Command = require("../../Command");
const Discord = require("discord.js");
const ms = require("ms");
const fetch = require("node-fetch"); // لو مش معرفها لازم تثبتها

module.exports = new Command({
    name: "timeout",
    aliases: ["تايم"],
    description: "Timeout users in the server.",
    usage: "{prefix}timeout <user> <time/off>",
    category: ["moderator"],
    memberPermissions: ["ModerateMembers"], // ✅ التصحيح هنا
    botPermissions: ["ModerateMembers"],    // ✅ والتصحيح هنا
    ownerOnly: false,
    async run(client, message, args, db) {
        if (message.reference) return message.channel.send("🙄 **I can't find this member**");

        let member = message.mentions.members.first();
        let timeoutTime = args[1];

        if (!member) return message.channel.send('**Please mention the member first!**');
        if (member.id === message.author.id) return message.channel.send(`**You cannot timeout yourself.**`);
        if (member.id === client.user.id) return message.channel.send(`**You can't timeout me!**`);
        if (!args[1]) return message.channel.send('**Please type the time or put "off" to remove!**');
        if (!member.moderatable) return message.channel.send(`**🙄 You can't timeout \`${member.user.tag}\`.**`);
        if (member.roles.highest.position >= message.member.roles.highest.position)
            return message.channel.send(`🙄 **Review the permissions.**`);

        // إزالة التايم اوت
        if (timeoutTime.toLowerCase() === 'off') {
            await fetch(`https://discord.com/api/v9/guilds/${message.guild.id}/members/${member.id}`, {
                method: 'PATCH',
                headers: { 
                    "Authorization": "Bot " + client.token, 
                    "Content-Type": "application/json" 
                },
                body: JSON.stringify({ 'communication_disabled_until': null }),
            });

            return message.channel.send(`**Done! I have removed the timeout for ${member.user.tag}!**`);
        }

        // إضافة تايم اوت
        const timeInMillis = ms(timeoutTime);
        if (!timeInMillis) return message.channel.send("**Please provide a valid time (e.g. 10m, 1h, 1d).**");
        if (timeInMillis <= 9999) return message.channel.send('**You can\'t timeout for less than 10 seconds!**');
        if (timeInMillis > 2332800000) return message.channel.send('**This time is above 27 days!**');
        
        const newDate = new Date(Date.now() + timeInMillis).toISOString();

        await fetch(`https://discord.com/api/v9/guilds/${message.guild.id}/members/${member.id}`, {
            method: 'PATCH',
            headers: { 
                "Authorization": "Bot " + client.token, 
                "Content-Type": "application/json" 
            },
            body: JSON.stringify({ 'communication_disabled_until': `${newDate}` }),
        });

        return message.channel.send(`**Done! I have timed out ${member.user.tag} for ${ms(timeInMillis)}!**`);
    }
});
