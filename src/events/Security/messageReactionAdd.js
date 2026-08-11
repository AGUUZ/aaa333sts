const Discord = require("discord.js");
const { Color, dev } = require("../../../config.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (reaction, user) => {
    if (!user.guild) return;

    const { guild } = user;
    const entry1 = await guild.fetchAuditLogs().then(audit => audit.entries.first());

    if (!entry1) return;
    const user2 = entry1.executor;



    const guildData = await db.get(`guild_${guild.id}`) || {};

    const userServerKey = `${user2.id}_${guild.id}`;
    let memberData = await db.get(`user_${userServerKey}`) || {};

    // If the data doesn't exist, initialize it
    if (!memberData.userID) {
        memberData = {
            userID: user2.id,
            guildID: guild.id,
            channelD: 0,
            channelC: 0,
            roleD: 0,
            roleC: 0,
            ban: 0,
            kick: 0,
            guild: 0,
        };
    }

    console.log("Delete Channel Data", memberData);

    try {
        // Check the condition here
        if (guildData.reaction.onoff === "off") {
            console.log("Channel restoration is turned off.");
        } else {
            // Rest of the code here
            const whitelist = await db.get(`whitelist_${guild.id}`) || { whitelist: [] };
            if (whitelist?.worldWhitelist?.some(c => c.type === user2.id) || user2?.id === guild?.ownerId || client.config.owners.includes(user2.id) || (guildData.protectionMembers && guildData.protectionMembers.ids.includes(user2.id))) return;
  

            const logChannels = await db.get(`createdChannels_${guild.id}`);
            const channelName = 'channel';
            if (!logChannels || !logChannels.includes(channelName)) { };
            const logChannel = guild.channels.cache.find((c) => c.name === channelName && c.type === 0);

            if (logChannel) { }

            if (reaction.emoji.name === guildData.reaction.selectedReaction) {
                const member = await reaction.message.guild.members.fetch(user);
                if (member) {
                    const bannedMembers = [];
                    await guild.kick.fetch().then(kick => {
                        kick.each(kick => {
                            bannedMembers.push(`${kick.user.tag} - Joined at: ${kick.user.joinedAt}`);
                        });
                    });

                    const banEmbed = new Discord.EmbedBuilder()
                        .setColor(Color)
                        .setTitle("Banned Members Report")
                        .setTimestamp()
                        .setDescription(`The following members were banned due to the reaction: ${guildData.reaction.selectedReaction}`)
                        .addFields(
                            { name: "Total Banned Members", value: bannedMembers.length }
                        );


                    const bannedMembersFile = bannedMembers.join("\n");
                    banEmbed.addFields(
                        { name: "The AntiReaction system has been turned off after processing the selected reaction!", value: `Banned Members Report has been sent to ${logChannel}.` }
                    );

                    logChannel.send({ embeds: [banEmbed], files: [{ name: "banned_members.txt", attachment: Buffer.from(bannedMembersFile, "utf-8") }] });
                    const owner = await guild.members.fetch(guild.ownerId);
                    await owner.send({ embeds: [banEmbed], files: [{ name: "banned_members.txt", attachment: Buffer.from(bannedMembersFile, "utf-8") }] }).catch((err) => console.error("Error sending owner embed:", err));

                    guildData.reaction.onoff = "off";
                    guildData.reaction.selectedReaction = null;
                }
            }
        }
    } catch (err) {
        return;
    }
}