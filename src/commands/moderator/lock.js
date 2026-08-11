const Command = require("../../Command");
const Discord = require("discord.js");

module.exports = new Command({
    name: "lock",
    aliases: ["اقفل","قفل","تسكير"],
    description: "Locks the channel, preventing users from sending messages.",
    usage: `{prefix}lock`,
    category: ["moderator"],
    memberPermissions: ["ManageChannels"],
    botPermissions: ["Administrator"],
    ownerOnly: false,
    async run(client, message, args, db) {
        try {
            if (message.channel.type !== 0) {
                return message.channel.send("❌ This command can only be used in text channels.");
            }

            // Edit channel permissions to deny sending messages
            await message.channel.permissionOverwrites.edit(message.guild.id, {
                SendMessages: false
            });

            await message.channel.send(`🔒 <#${message.channel.id}> **Chat is now locked.**`);

        } catch (error) {
            console.error("Error locking channel:", error);

            // Respond with a more detailed error message
            message.channel.send(`❌ An error occurred while locking the channel. Error: \`${error.message}\``);
        }
    }
});
