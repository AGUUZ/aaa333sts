const { OAuth2Scopes, Client } = require("discord.js");
const config = require("../../../config.js");
require("colors");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client) => {
    config.log(`${client.user.tag} is ready`.green);
    config.log(`${client.generateInvite({ scopes: [OAuth2Scopes.Bot, OAuth2Scopes.ApplicationsCommands], permissions: "Administrator" })}`.blue);

    client.guilds.cache.forEach(async (guild) => {
        const serverIconURL = guild.iconURL({ dynamic: true, size: 4096 });
        const vanityURL = guild.vanityURLCode;

        if (serverIconURL) {
            client.serverIconsMap.set(guild.id, serverIconURL);
            console.log(`Server ID: ${guild.id}, Server Name: ${guild.name}, Icon URL: ${serverIconURL}`);
        }

        if (vanityURL) {
            client.vanityURLsMap.set(guild.id, vanityURL);
            console.log(`Server ID: ${guild.id}, Server Name: ${guild.name}, Vanity URL: ${vanityURL}`);
        }

        const onlineVoiceChannelId = await db.get(`voiceRoom_${guild.id}_online`);
        if (!onlineVoiceChannelId) {
            return;
        }

        const newName = await db.get(`voiceRoom_${guild.id}_nameEdit`);
        const voiceChannel = guild.channels.cache.get(onlineVoiceChannelId);

        if (voiceChannel && voiceChannel.type === 'voice') {
            const memberCount = voiceChannel.members.filter((member) => !member.user.bot).size;
            await voiceChannel.setName(`${newName || 'Voice Room'} [${memberCount}]`);
        }
    });

    client.on("voiceStateUpdate", async (oldState, newState) => {
        if ((!oldState.channelID && newState.channelID) || (oldState.channelID && newState.channelID && oldState.channelID !== newState.channelID)) {
            updateVoiceChannel(client, newState.guild);
        }
    });

    updateVoiceChannel(client, client.guilds.cache.first()); // Use the first guild as an example

    setInterval(() => {
        updateVoiceChannel(client, client.guilds.cache.first()); // Use the first guild as an example
    }, 120000); // Run every 2 minutes (120,000 milliseconds)

};

async function updateVoiceChannel(client, guild) {
    const targetVoiceChannelId = await db.get(`voiceRoom_${guild.id}_online`);
    if (!targetVoiceChannelId) {
        return;
    }

    const newName = await db.get(`voiceRoom_${guild.id}_nameEdit`);

    client.guilds.cache.forEach(async (guild) => {
        await guild.members.fetch(); // Fetch all members to ensure accurate count

        const voiceChannels = guild.channels.cache.filter(channel => channel.type === 2);
        let totalMemberCount = 0;

        voiceChannels.forEach(voiceChannel => {
            totalMemberCount += voiceChannel.members.size;
        });

        const targetVoiceChannel = guild.channels.cache.get(targetVoiceChannelId);

        if (targetVoiceChannel && targetVoiceChannel.type === 'voice') {
            console.log(totalMemberCount);
            await targetVoiceChannel.setName(`${newName || 'Voice Room'} ${totalMemberCount}`);
        }
    });
}
