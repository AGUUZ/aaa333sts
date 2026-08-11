const { Color, ownerId } = require("../../../config.js");
const Discord = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, channel) => {
    const { guild } = channel;
    if (!guild.id) return;

    const auditLogs = await guild.fetchAuditLogs({ limit: 1, type: 50 });
    console.log(auditLogs)
    const webhookLog = auditLogs.entries.first();
    const webhooks = await guild.fetchWebhooks();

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

    console.log("Delete Webhook Data", memberData);
    await db.delete(`user_${userServerKey}`)
    try {
        // Check the condition here
        if (guildData.webhook.onoff === "off") {
            console.log("Channel restoration is turned off.");
        } else {
            const whitelist = await db.get(`whitelist_${guild.id}`) || { whitelist: [] };
            if (whitelist?.worldWhitelist?.some(c => c.type === user2.id) || user2?.id === guild.guild?.ownerId || client.config.owners.includes(user2.id) || (guildData.protectionMembers && guildData.protectionMembers.ids.includes(user2.id))) return;

            const logChannels = await db?.get(`createdChannels_${guild.id}`);
            const channelName = 'webhook';
            let logChannel;
            if (!logChannels || !logChannels?.includes(channelName)) { }
            // else {
            //     // Find the channel with the specified name and type
            //     logChannel = guild.channels.cache.find((c) => c.name === channelName && c.type === 0);
            // }

            memberData.URL = parseInt(memberData.URL) + 1;
            const startTime = Date.now();
            setTimeout(() => {
                const currentTime = Date.now();
                if (memberData.URL !== 0 && currentTime - startTime >= 600) {
                    memberData.URL = 0;
                    db.set(`user_${userServerKey}`, memberData);
                }
            }, 6000 * 60 * 60);


            if (memberData.URL >= 1) {

                const nameChange = auditLogs?.changes?.find(change => change.key === 'name');
                const newName = nameChange?.new;

                if (webhooks.size && originalWebhookData && (originalWebhookData.name || originalWebhookData.avatarURL())) {


                    restoredWebhook = await channel.createWebhook({
                        name: newName && originalWebhookData && originalWebhookData.name ? originalWebhookData.name : "Restored Webhook",
                        avatar: originalWebhookData && originalWebhookData.avatarURL() ? originalWebhookData.avatarURL() : null,
                    });
                }

                const member = await channel.guild.members.fetch(webhookLog.executor.id);
                if (!member) return;
                const memberEmbed = new Discord.EmbedBuilder()
                    .setColor(Color)
                    .setTitle(`Restored Webhook`)
                    .setTimestamp()
                    .setDescription(`The webhook has been deleted and restored by ${webhookLog.executor.tag}.`)
                // .addFields([
                //     { name: "Bot Name", value: restoredWebhook?.name },
                //     { name: "Bot Image", value: restoredWebhook?.avatarURL() },
                //     { name: "Channel", value: `<#${channel.id}>` },
                // ]);

                if (guildData.punishment === "ban" && webhookLog.executor.bannable) {
                    await webhookLog.executor.ban({ reason: "Using deleted and restored webhooks." });
                    memberEmbed.addFields({ name: "Ban", value: `Name: ${user2.tag}\nID: ${user2.id}` });

                } if (guildData.punishment === "removerole" && webhookLog.executor && webhookLog.executor.roles) {
                    webhookLog.executor.roles.cache.forEach(r => {
                        if (r.name !== "@everyone") {
                            webhookLog.executor.roles.remove(r.id);
                            memberEmbed.addFields({ name: "RemoveRole", value: `Name: ${user2.tag}\nID: ${user2.id}` });
                        }
                    });
                } else if (guildData.punishment === "kick" && webhookLog.executor.kickable) {
                    await webhookLog.executor.kick({ reason: "Using deleted and restored webhooks." });
                    memberEmbed.addFields({ name: "Kick", value: `Name: ${user2.tag}\nID: ${user2.id}` });
                }

                await logChannel?.send({ embeds: [memberEmbed] }).catch((err) => { });
                const owner = await guild.members.fetch(guild.ownerId);
                await owner.send({ embeds: [memberEmbed] }).catch((err) => console.error("Error sending owner embed:", err));
                await db.set(`user_${userServerKey}`, { ...memberData });
            }
        }
    } catch (err) {
        console.error("Error:", err);
    }
};
