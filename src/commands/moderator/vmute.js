const Command = require("../../Command");
const Discord = require("discord.js");

module.exports = new Command({
    name: "vmute",
    aliases: [],
    description: "Mute users in voice channels.",
    usage: "{prefix}vmute <user>",
    category: ["moderator"],
    memberPermissions: ["MuteMembers"],
    botPermissions: ["MuteMembers"],
    ownerOnly: false,
    async run(client, message, args, db) {
        let user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

        if (!user) return message.channel.send("**Please provide a user mention/ID.**");

        if (!user.voice.channel) return message.channel.send(`**${user.user.username}** is not in a voice channel.`);

        try {
            await user.voice.setMute(true);
            return message.channel.send(`✅ - **${user.user.username}** has been muted in the voice channel.`);
        } catch (error) {
            console.error("Error muting user:", error);
            return message.channel.send("An error occurred while muting the user.");
        }
    }
});
