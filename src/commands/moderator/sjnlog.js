const Command = require("../../Command");
const Discord = require("discord.js"); // استيراد مكتبة Discord

module.exports = new Command({
    name: "sjnlog",
    aliases: [],
    description: "Set jail log channel for users.",
    usage: "{prefix}sjnlog <channel>",
    category: ["moderator"],
    memberPermissions: ["Administrator"],
    botPermissions: ["MuteMembers"],
    ownerOnly: false,
    async run(client, message, args, db) {
        const channel = message.mentions.channels.first() || message.guild.channels.cache.get(args[0]);

        if (!channel) return message.reply("❌ You must mention the channel/id.");
        if (channel.type !== Discord.ChannelType.GuildText) return message.reply("❌ Only `GuildText` channel is supported.");

        await db.set(`jailChannel_${message.guild.id}`, channel.id);

        message.reply(`✅ Changed the jail logs to ${channel}.`);
    }
});
