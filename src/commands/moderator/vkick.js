const Command = require("../../Command");
const Discord = require("discord.js");

module.exports = new Command({
    name: "vkick",
    aliases: ["طرد"],
    description: "Move users between voice channels.",
    usage: `{prefix}vkick <user/all> [channel]`,
    category: ["moderator"],
    memberPermissions: ["KickMembers"],
    botPermissions: ["Administrator"],
    ownerOnly: false,
    async run(client, message, args, db) {
        // تحقق من أن الأمر تم استخدامه في قناة صوتية
        if (!message.member.voice.channel) {
            return message.reply("You need to be in a voice channel to use this command.");
        }

        // تحديد المستخدم
        let user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

        if (!user) {
            return message.reply("Please mention a user or provide their ID.");
        }

        // تحقق مما إذا كان المستخدم في قناة صوتية
        if (!user.voice.channel) {
            return message.channel.send(`**${user.user.username}** is not in a voice channel.`);
        }

        try {
            // إخراج المستخدم من القناة الصوتية
            await user.voice.disconnect();
            message.channel.send(`✅ - **${user.user.username} has been kicked out of the voice channel.**`);
        } catch (error) {
            console.error('Error while kicking user from voice channel:', error);
            message.channel.send('An error occurred while trying to kick the user from the voice channel.');
        }
    }
});
