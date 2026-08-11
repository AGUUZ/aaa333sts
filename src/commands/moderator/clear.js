const Command = require("../../Command");
const Discord = require("discord.js");
const discordTranscripts = require("discord-transcripts"); // Make sure to install this package

module.exports = new Command({
    name: "clear",
    aliases: ["مسح"],
    description: "Clear messages in the server.",
    usage: `{prefix}clear <amount> [@user]`,
    category: ["moderator"],
    memberPermissions: ["ManageMessages"], // صلاحيات العضو
    botPermissions: ["ManageMessages"],    // صلاحيات البوت
    async run(client, message, args, db) {
        let messageCount = parseInt(args[0]) || 100;
        let targetUser = message.mentions.users.first();

        if (messageCount > 100) {
            return message.channel.send("You can only clear up to 100 messages at a time.")
                .then(m => m.delete({ timeout: 5000 }))
                .catch(() => {});
        }

        let messages;
        if (targetUser) {
            messages = await message.channel.messages.fetch({ limit: messageCount });
            messages = messages.filter(m => m.author.id === targetUser.id);
            await message.channel.bulkDelete(messages, true);
        } else {
            messages = await message.channel.bulkDelete(messageCount, true);
        }

        const logChannel = message.guild.channels.cache.find(channel => channel?.name === "message-delete-file");
        const deletionLog = generateDeletionLog(message, messages, targetUser);

        message.channel.send(`Cleared ${messages.size} messages${targetUser ? ` from ${targetUser.tag}` : ""}.`)
            .then(msg => msg.delete({ timeout: 2000 }))
            .catch(() => {});

        if (logChannel) {
            const transcript = await discordTranscripts.createTranscript(message.channel, {
                limit: messages.size,
                fileName: `MessageDelete-Transcript.html`,
                returnBuffer: false
            });

            await logChannel.send({
                content: deletionLog,
                files: [transcript]
            });
        }
    }
});

function generateDeletionLog(message, deletedMessages, targetUser) {
    const deletionTime = new Date(message.createdTimestamp).toLocaleString();
    const logContent = `
    <#${message.channel.id}> - ${message.channel.name} (${message.channel.id})
    Deleted By : ${message.author.tag} (${message.author.id})
    Deleted At : ${deletionTime}
    Deleted Messages Count: ${deletedMessages.size}
    Filtered User: ${targetUser ? `Yes, user: ${targetUser.tag}` : "No"}
    `;

    return logContent;
}
