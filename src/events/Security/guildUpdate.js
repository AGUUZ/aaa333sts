const Discord = require("discord.js");
const { Color } = require("../../../config");
const { QuickDB } = require("quick.db");
const db = new QuickDB();
const serverIconsMap = new Map();

module.exports = async (client, oldGuild, newGuild) => {
    if (!oldGuild.id) return;

    try {
        const entry1 = await oldGuild.fetchAuditLogs({ type: 1 }).then(audit => audit.entries.first());
        if (!entry1) return;

        const user2 = entry1.executor;
        const vanityChange = entry1.changes.find(change => change.key === 'vanity_url_code');
        const nameChange = entry1.changes.find(change => change.key === 'name');
        const iconChange = entry1.changes.find(change => change.key === 'icon_hash');
        if (vanityChange || nameChange || iconChange) {
            const guildData = await db.get(`guild_${oldGuild.id}`) || {};


            const logChannels = await db.get(`createdChannels_${oldGuild.id}`);
            const channelName = 'guild';
            if (!logChannels || !logChannels.includes(channelName)) { }
            const logChannel = oldGuild?.guild?.channels?.cache.find((c) => c.name === channelName && c.type === 0);
            if (!logChannel) {
                console.error("Log channel not found.");
            }
            const userServerKey = `${user2.id}_${oldGuild.id}`;
            let memberData = await db.get(`user_${userServerKey}`) || {};

            if (!memberData.userID) {
                memberData = {
                    userID: user2.id,
                    guildID: oldGuild.id,
                    channelD: 0,
                    channelC: 0,
                    roleD: 0,
                    roleC: 0,
                    ban: 0,
                    kick: 0,
                    guild: 0,
                };
            }

            // Check if channel restoration is turned off
            if (guildData.url.onoff === "off") {
            } else {
                const whitelist = await db.get(`whitelist_${oldGuild.id}`) || { whitelist: [] };
                if (user2.bot ||  // Check if the executor is a bot
                    whitelist?.worldWhitelist?.some(c => c.type === user2.id) ||
                    user2?.id === oldGuild.guild?.ownerId ||
                    client.config.owners.includes(user2.id) ||
                    (guildData.protectionMembers && guildData.protectionMembers.ids.includes(user2.id))
                ) return;
                let targetMember;
                targetMember = await oldGuild.members.fetch(user2.id);
                // Handle Vanity URL change
                if (vanityChange) {
                    const oldVanityCode = vanityChange.old;
                    const newVanityCode = vanityChange.new;

                    const embedInfo = new Discord.MessageEmbed()
                        .setColor(Color)
                        .setTitle("Vanity URL Change Information")
                        .setFooter({ text: user2.tag, iconURL: user2.avatarURL({ dynamic: true, size: 256 }) })
                        .setTimestamp()
                        .setDescription(`The Vanity URL of the server **${oldGuild.name}** has been changed.\n\nExecutor: ${user2.tag}\nURL Old: ${oldVanityCode}\nUpdated URL: ${newVanityCode}`);

                    if (guildData.punishment === "ban" && targetMember.bannable) {
                        await targetMember.ban({ reason: `Ban User ${guildData.guild.lmite} Edit URL Server` });
                        embedInfo.addFields({ name: "Ban", value: `Name: ${user2.tag}\nID: ${user2.id}` });

                    } else if (guildData.punishment === "removerole") {
                        targetMember.roles.cache.forEach(r => {
                            if (r.name !== "@everyone") {
                                targetMember.roles.remove(r.id);
                            }
                        });
                        embedInfo.addFields({ name: "RemoveRole", value: `Name: ${user2.tag}\nID: ${user2.id}` });

                    } else if (guildData.punishment === "kick" && targetMember.kickable) {
                        await targetMember.kick({ reason: `Kick User ${guildData.guild.lmite} Edit URL Server` });
                        embedInfo.addFields({ name: "Kick", value: `Name: ${user2.tag}\nID: ${user2.id}` });
                    }

                    await newGuild.setVanityCode(client.vanityURLsMap.get(newGuild.id, newVanityCode)).catch(console.error);

                    await logChannel?.send({ embeds: [embedInfo] }).catch(err => { });
                    const owner = await guild.members.fetch(oldGuild.guild.ownerId);
                    await owner.send({ embeds: [embedInfo] }).catch((err) => console.error("Error sending owner embed:", err));

                }

                // Handle Server Name change
                if (nameChange) {
                    const oldName = nameChange.old;
                    const newName = nameChange.new;

                    const embedInfo1 = new Discord.EmbedBuilder()
                        .setColor(Color)
                        .setTitle("Vanity URL Change Information")
                        .setFooter({ text: user2.tag, iconURL: user2.avatarURL({ dynamic: true, size: 256 }) })
                        .setTimestamp()
                        .setDescription(`The Vanity Name of the server **${oldGuild.name}** has been changed.\n\nExecutor: ${user2.tag}\nName Old: ${oldName}\nName New: ${newName}`);

                    if (guildData.punishment === "ban" && targetMember.bannable) {
                        await targetMember.ban({ reason: `Ban User ${guildData.guild.lmite} Edit Name Server` });
                        embedInfo1.addFields({ name: "Ban", value: `Name: ${user2.tag}\nID: ${user2.id}` });

                    } else if (guildData.punishment === "removerole") {
                        targetMember.roles.cache.forEach(r => {
                            if (r.name !== "@everyone") {
                                targetMember.roles.remove(r.id);
                            }
                        });
                        embedInfo1.addFields({ name: "RemoveRole", value: `Name: ${user2.tag}\nID: ${user2.id}` });

                    } else if (guildData.punishment === "kick" && targetMember.kickable) {
                        await targetMember.kick({ reason: `Kick User ${guildData.guild.lmite} Edit Name Server` });
                        embedInfo1.addFields({ name: "Kick", value: `Name: ${user2.tag}\nID: ${user2.id}` });
                    }

                    await newGuild.setName(oldGuild.name).catch(console.error);

                    await logChannel?.send({ embeds: [embedInfo1] }).catch(err => { });
                    const owner = await oldGuild.guild && oldGuild.guild.members && oldGuild.guild.members.fetch(oldGuild.guild.ownerId);
                    if (owner) {
                        await owner.send({ embeds: [embedInfo1] }).catch((err) => console.error("Error sending owner embed:", err));
                    }
                }


                // Handle Server Icon change
                if (iconChange) {
                    const oldIcon = iconChange.old;
                    const newIcon = iconChange.new;

                    const embedInfo2 = new Discord.EmbedBuilder()
                        .setColor(Color)
                        .setTitle("Vanity URL Change Information")
                        .setFooter({ text: user2.tag, iconURL: user2.avatarURL({ dynamic: true, size: 256 }) })
                        .setTimestamp()
                        .setDescription(`The Vanity URL of the server **${oldGuild.name}** has been changed.\n\nExecutor: ${user2.tag}\nURL Old: ${oldIcon}\nUpdated URL: ${newIcon}`);

                    if (guildData.punishment === "ban" && targetMember.bannable) {
                        await targetMember.ban({ reason: `Ban User ${guildData.guild.lmite} Edit Icon Server` });
                        embedInfo2.addFields({ name: "Ban", value: `Name: ${user2.tag}\nID: ${user2.id}` });

                    } else if (guildData.punishment === "removerole") {
                        targetMember.roles.cache.forEach(r => {
                            if (r.name !== "@everyone") {
                                targetMember.roles.remove(r.id);
                            }
                        });
                        embedInfo2.addFields({ name: "RemoveRole", value: `Name: ${user2.tag}\nID: ${user2.id}` });

                    } else if (guildData.punishment === "kick" && targetMember.kickable) {
                        await targetMember.kick({ reason: `Kick User ${guildData.guild.lmite} Edit Icon Server` });
                        embedInfo2.addFields({ name: "Kick", value: `Name: ${user2.tag}\nID: ${user2.id}` });
                    }

                    const iconURL = serverIconsMap.get(newGuild.id);

                    if (iconURL) {
                        console.log("serverIconsMap", iconURL);
                        await newGuild.setIcon(iconURL).catch(console.error);
                    }


                    await logChannel?.send({ embeds: [embedInfo2] }).catch(err => { });
                    const owner = await oldGuild.guild.members && oldGuild.guild.members.fetch(oldGuild.guild.ownerId);
                    if (owner) {
                        await owner.send({ embeds: [embedInfo2] }).catch((err) => console.error("Error sending owner embed:", err));
                    }

                    console.log(`Server name and icon restored to previous values.`);
                }

                const startTime = Date.now();
                setTimeout(async () => {
                    const currentTime = Date.now();
                    if (memberData.guild !== 0 && currentTime - startTime >= 600) {
                        memberData.guild = 0;
                        await db.set(`user_${userServerKey}`, memberData);
                    }
                }, 6000 * 60 * 60);

                await db.set(`user_${userServerKey}`, { ...memberData });
            }
        }
    } catch (err) {
        console.error("An error occurred:", err);
    }
};