const { QuickDB } = require("quick.db");
const db = new QuickDB();
const Discord = require("discord.js");

module.exports = async (client, guild) => {

    const subscription = await client.db.select("subscriptions", { billId: client.config.billId });
    if (subscription && guild.id !== subscription.bill.guildId || !subscription) {
        guild.leave();
        client.config.log(`Left from ${guild.name}`);
    };
    
    const guildData = await db.get(`guild_${guild.id}`);
    if (!guildData) {
        await db.set(`guild_${guild.id}`, {
            channel: { onoff: "on", lmite: 3 },
            role: { onoff: "on", lmite: 3 },
            ban: { onoff: "on", lmite: 3 },
            bot: { onoff: "on", lmite: 1 },
            kick: { onoff: "on", lmite: 3 },
            link: { onoff: "on" },
            url: { onoff: "on" },
            spam: { onoff: "on" },
            reaction: { onoff: "on", selectedReaction: null },
            webhook: { onoff: "on", lmite: 1 },
            punishment: "removerole",
        });

        console.log(`Updated data for the new server: ${guild.name}`);

        // Get the owner of the guild
        const owner = await guild.members.fetch(guild.ownerId);

        const welcomeEmbed = new Discord.EmbedBuilder()
            .setColor("#0099ff")
            .setTitle("Server Security Settings")
            .setTimestamp()
            .setDescription("Thank you for adding me to your server! Here are the default security settings:")
            .addFields(
                { name: "Channel Security", value: `Status: ${guildData.channel.onoff}, Limit: ${guildData.channel.lmite}` },
                { name: "Role Security", value: `Status: ${guildData.role.onoff}, Limit: ${guildData.role.lmite}` },
                { name: "Ban Security", value: `Status: ${guildData.ban.onoff}, Limit: ${guildData.ban.lmite}` },
                { name: "Bot Security", value: `Status: ${guildData.bot.onoff}, Limit: ${guildData.bot.lmite}` },
                { name: "Kick Security", value: `Status: ${guildData.kick.onoff}, Limit: ${guildData.kick.lmite}` },
                { name: "Link Security", value: `Status: ${guildData.link.onoff}` },
                { name: "URL Security", value: `Status: ${guildData.url.onoff}` },
                { name: "Spam Security", value: `Status: ${guildData.spam.onoff}` },
                { name: "Reaction Security", value: `Status: ${guildData.reaction.onoff}, Selected Reaction: ${guildData.reaction.selectedReaction || "None"}` },
                { name: "Webhook Security", value: `Status: ${guildData.webhook.onoff}, Limit: ${guildData.webhook.lmite}` },
                { name: "Punishment", value: `Default Punishment: ${guildData.punishment}` },
            );

        owner.send({ embeds: [welcomeEmbed] })
            .then(() => console.log(`Welcome message sent to ${owner.user.tag}`))
            .catch((error) => console.error(`Error sending welcome message: ${error}`));
    }
};
