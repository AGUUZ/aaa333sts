const Discord = require("discord.js");
const Command = require("../../Command");

module.exports = new Command({
    name: "reply",
    aliases: ["autoreply"],
    description: "Manage auto-replies",
    usage: "{prefix}reply <subcommand> [args]",
    category: ["admin"],
    memberPermissions: ["MuteMembers"],
    botPermissions: ["MuteMembers"],
    ownerOnly: true,
    async run(client, message, args,db) {
        const subcommand = args.shift();

        switch (subcommand) {
            case "add":
                const keyword = args.shift();
                const keywordToLower = keyword.toLowerCase();
                let reply = args.join(" "); // Join remaining args into a single string
                reply = reply.replace(/\\n/g, '\n'); // Replace '\n' with actual newline character
            
                try {
                    const existingReply = await db.get(`autoreplies.${keywordToLower}`);
                    if (existingReply) {
                        message.channel.send(`The keyword "${keyword}" already exists in the auto-replies.`);
                        return;
                    }
            
                    await db.set(`autoreplies.${keywordToLower}`, reply);
                    message.channel.send(`Auto-reply added for keyword "${keyword}"\n${reply}`);
                } catch (error) {
                    console.log('Error saving auto-reply: ', error);
                    message.channel.send('Failed to add auto-reply');
                }
                break;

            case "edit":
                const keywordToEdit = args.shift();
                const keywordToEditLower = keywordToEdit.toLowerCase();
                const newReply = args.join(" "); // Join remaining args into a single string

                try {
                    const existingReply = await db.get(`autoreplies.${keywordToEditLower}`);
                    if (!existingReply) {
                        message.channel.send(`The keyword "${keywordToEdit}" does not exist in the auto-replies.`);
                        return;
                    }

                    await db.set(`autoreplies.${keywordToEditLower}`, newReply);
                    message.channel.send(`Auto-reply for keyword "${keywordToEdit}" has been updated with the new reply: "${newReply}"`);
                } catch (error) {
                    console.log('Error updating auto-reply:', error);
                    message.channel.send('Failed to update auto-reply');
                }
                break;

            case "delete":
                const keywordToDelete = args.shift().toLowerCase();

                try {
                    const existingReply = await db.get(`autoreplies.${keywordToDelete}`);
                    if (!existingReply) {
                        message.channel.send(`Auto-reply for keyword "${keywordToDelete}" not found`);
                        return;
                    }

                    await db.delete(`autoreplies.${keywordToDelete}`);
                    message.channel.send(`Auto-reply for keyword "${keywordToDelete}" deleted successfully`);
                } catch (error) {
                    console.log('Error deleting auto-reply:', error);
                    message.channel.send('Failed to delete auto-reply');
                }
                break;

            case "list":
                try {
                    const autoReplies = await db.all();
                    if (autoReplies.length === 0) {
                        message.channel.send('There are no auto-replies saved.');
                        return;
                    }
                    const embed = new Discord.EmbedBuilder()
                        .setColor('#0099ff')
                        .setTitle('Auto-Replies')
                        .setDescription('List of all auto-replies');
                    autoReplies.forEach((entry) => {
                        const key = entry.id;
                        const value = entry.value;
                        if (value && key.startsWith('autoreplies.')) {
                            embed.addFields({
                                name: key.replace('autoreplies.', ''),
                                value: value,
                                inline: false,
                            });
                        }
                    });
                    message.channel.send({ embeds: [embed] });
                } catch (error) {
                    console.log('Error fetching auto-replies:', error);
                    message.channel.send('Failed to fetch auto-replies');
                }
                break;

            default:
                message.channel.send(`Invalid subcommand "${subcommand || 'No command'}". type "reply" and: add, edit, delete, list`);
                break;
        }
    }
});
