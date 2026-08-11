const Discord = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, oldMember, newMember) => {
    if (!oldMember.guild) return;

    const entry1 = await oldMember.guild.fetchAuditLogs({ type: 20 }).then(audit => audit.entries.first());
    const user2 = entry1.executor;

    const guildData = await db.get(`guild_${oldMember.id}`) || {};

    const logChannels = await db.get(`createdChannels_${oldMember.id}`);
    const channelName = 'guild';
    if (!logChannels || !logChannels.includes(channelName)) { }
    const logChannel = oldMember.guild.channels.cache.find((c) => c.name === channelName && c.type === 0);
    if (!logChannel) { }

    const botProtectionRole = newMember.guild.roles.cache.find(role => role.name === guildData.protectionbot);


    const addrole = new Discord.EmbedBuilder()
        .setColor("#38b000")
        .setFooter({ text: user2?.tag, iconURL: user2?.avatarURL({ dynamic: true, size: 256 }) })
        .setTimestamp()
    // if (botProtectionRole) {
    // //     if (newMember.user.bot) {
    //         newMember.roles.add(botProtectionRole);
    //         addrole
    //             .setTitle(`Update Role Add or Remove Bot **${oldMember.guild.name}**`)
    //             .addFields({ name: "Add Role by bot", value: newMember.user.tag });
    //     } else {
    //         const removedRole = oldMember.roles.cache.find(role => !newMember.roles.cache.has(role.id));

    //         if (removedRole && removedRole.name === guildData.protectionbot) {
    //             oldMember.roles.remove(removedRole);
    //             addrole
    //                 .setTitle(`Update Role Add or Remove Bot **${oldMember.guild.name}**`)
    //                 .addFields({ name: "Remove Role by bot", value: newMember.user.tag });
    //         }
    //     }
    // }

    // const owner = await oldMember.guild.members.fetch(oldMember.guild.ownerId);
    //     owner.send({ embeds: [addrole] }).catch((err) => console.error("Error sending owner embed:", err));
    //     logChannel?.send({ embeds: [addrole] }).catch((err) => console.error("Error sending embed:", err));

    if (guildData && guildData.role && guildData.role.onoff === "off") {
        const addedRole = newMember.roles.cache.find(role => !oldMember.roles.cache.has(role.id));
        if (addedRole) {
            await oldMember.roles.set([]);
            await newMember.roles.set([]);
            addrole
                .setTitle(`Update Role Add or Remove User **${oldMember.guild.name}**`)
                .addFields({ name: "Remove Role by User", value: newMember.user.tag });

            logChannel.send({ embeds: [addrole] }).catch((err) => console.error("Error sending embed:", err));
        }
    }
};