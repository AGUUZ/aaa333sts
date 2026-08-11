const Command = require("../../Command");
const Discord = require("discord.js");

module.exports = new Command({
    name: "vunmute",
    aliases: [],
    description: "Unmute users in voice channels.",
    usage: "{prefix}vunmute <user>",
    category: ["moderator"],
    memberPermissions: ["MuteMembers"],
    botPermissions: ["MuteMembers"],
    ownerOnly: false,
    async run(client, message, args, db) {
        let user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

        if (!user) return message.channel.send("**Please provide a user mention/ID.**");

        if (!user.voice.channel) return message.channel.send(`**${user.user.username}** is not in a voice channel.`);

        try {
            await user.voice.setMute(false);
            return message.channel.send(`✅ - **${user.user.username}** has been unmuted in the voice channel.`);
        } catch (error) {
            console.error("Error unmuting user:", error);
            return message.channel.send("An error occurred while unmuting the user.");
        }
    }
});
