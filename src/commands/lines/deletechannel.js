const Command = require("../../Command");
module.exports = new Command({
    name: "deletechannel",
    aliases: [],
    description: "",
    usage: `{prefix}deletechannel [channel]`,
    category: ["ownerShip"],
    memberPermissions: [""],
    botPermissions: [""],
    ownerOnly: true,
    async run(client, message, args, db) {

        if (args[0] && args[0].toLowerCase() === "all") {
            try {
                await db.delete(`emojiData_${message.guild.id}_${message.channel.id}`);
                message.channel.send("All data has been deleted from the database.");
            } catch (error) {
                console.error(`Failed to delete all data from the database for ${message.guild.name}: ${error}`);
                message.channel.send(`Failed to delete all data from the database: ${error}`);
            }
            return;
        }

        let mentionedChannels = message.mentions.channels;
        if (mentionedChannels && mentionedChannels.size > 0) {
            mentionedChannels.forEach(async (channel) => {
                try {
                    await db.delete(`emojiData_${message.guild.id}_${message.channel.id}`);
                } catch (error) {
                    console.error(`Failed to delete data for channel ${channel.name} from the database: ${error}`);
                }
            });

            message.channel.send("The mentioned channels' data has been deleted from the database.");
        } else if (args[0]) {
            let channelID = args[0];
            try {
                await db.delete(`emojiData_${message.guild.id}_${message.channel.id}`);
                message.channel.send(`The data for channel with ID \`${channelID}\` has been deleted from the database.`);
            } catch (error) {
                console.error(`Failed to delete data for channel with ID ${channelID} from the database: ${error}`);
                message.channel.send(`Failed to delete data for channel with ID \`${channelID}\` from the database: ${error}`);
            }
        } else {
            message.channel.send("Please mention a valid channel, provide a valid channel ID, or use `all` to delete all data.");
        }
    }
})