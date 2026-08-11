const { GuildMemberFlagsBitField } = require("discord.js");
const Command = require("../../Command");

module.exports = new Command({
    name: "hid",
    aliases: ["اخفاء"],
    description: "Hide users or channels.",
    usage: "{prefix}hid [user/all]",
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
            ViewChannel: GuildMemberFlagsBitField
        };

        await channel.permissionOverwrites.create(target, permissions);
        message.channel.send(`**Done! hiding user ${target.tag} in channel ${message.channel}.**`);


        const dogeGuild = args[0];
        if (dogeGuild && dogeGuild.toLowerCase() === "all") {
            const everyoneRole = guild.roles.everyone;
            guild.channels.cache.forEach(async (channel) => {
                const permissions = {
                    ViewChannel: false
                };
                await channel.permissionOverwrites.create(everyoneRole, permissions);
            });

            return message.reply("Done! hid all rooms.");
        }
    }
});