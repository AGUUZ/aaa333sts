const Command = require("../../Command");
const Discord = require("discord.js");

module.exports = new Command({
    name: "move",
    aliases: ["سحب","اسحب"],
    description: "Move users between voice channels.",
    usage: `{prefix}move <user/all> [channel]`,
    category: ["moderator"],
    memberPermissions: ["MoveMembers"],
    botPermissions: ["Administrator"],
    ownerOnly: false,
    async run(client, message, args, db) {
        try {
            if (!message.channel.guild || message.author.bot) return;

            const channelToMove = message.member.voice.channel;

            if (!channelToMove) {
                return message.channel.send("**You are not in a voice channel!**");
            }

            const [userParam, channelParam, ...restArgs] = args;
            const membersMentions = message.mentions.members;

            if (!userParam) {
                return message.channel.send("Please provide a user or 'all' to move.");
            }

            if (userParam.toLowerCase() === "all") {
                const membersInVoice = message.guild.members.cache.filter((m) => m.voice.channel && m.id !== message.author.id);
                if (membersInVoice.size < 1) {
                    return message.channel.send("**No other users in voice channels to move.**");
                }

                membersInVoice.forEach((member) => {
                    member.voice.setChannel(channelToMove);
                });

                return message.channel.send(`✅ Successfully moved ${membersInVoice.size} members to **${channelToMove.name}**`);
            }

            let user = membersMentions.first();

            if (!user) {
                user = await message.guild.members.fetch(userParam);
            }

            if (!user.voice.channel) {
                return message.channel.send(`> ${user.user.username} is not in a voice channel.`);
            }

            const targetChannel = channelParam
                ? message.guild.channels.cache.find((c) => c.type === "voice" && (c.name === channelParam || c.id === channelParam))
                : channelToMove;

            if (!targetChannel) {
                return message.channel.send(`I couldn't find a voice channel with the name or id ${channelParam}`);
            }

            user.voice.setChannel(targetChannel);

            return message.channel.send(`✅ Successfully moved ${user.user.username} to ${targetChannel.name}`);
        } catch (error) {
            console.error("Error in move command:", error);
            return message.channel.send("❌ An error occurred while processing the command.");
        }
    },
});
