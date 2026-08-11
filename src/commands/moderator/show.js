const Command = require("../../Command");

module.exports = new Command({
    name: "show",
    aliases: ["اظهار"],
    description: "show users or channels.",
    usage: "{prefix}show [user/all]",
    category: ["moderator"],
    memberPermissions: ["ManageChannels"],
    botPermissions: ["MuteMembers"],
    ownerOnly: false,
    async run(client, message, args, db) {

        const target = message.mentions.users.first() || await client.users.fetch(args[0]).catch(() => null);

        if (!target) {
            return message.reply("Please provide a valid user ID or mention a user.");
        }

        const channel = message.channel;

        const permissions = {
            ViewChannel: true
        };

        await channel.permissionOverwrites.create(target, permissions);
        message.channel.send(`**Done! Showing user ${target.tag} in channel ${message.channel}.**`);


        const dogeGuild = args[0];
        if (dogeGuild && dogeGuild.toLowerCase() === "all") {
            const everyoneRole = guild.roles.everyone;
            guild.channels.cache.forEach(async (channel) => {
                const permissions = {
                    ViewChannel: true
                };
                await channel.permissionOverwrites.create(everyoneRole, permissions);
            });

            return message.reply("Done! show all rooms.");
        }
    }
});
