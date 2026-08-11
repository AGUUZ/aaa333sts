const { Color } = require("../../../config.js");
const Discord = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, role) => {
    const guild = role.guild;

    const entry1 = await role.guild.fetchAuditLogs({
        limit: 1,
        type: 31
    }).then(audit => audit.entries.first());

    const user = entry1?.executor;
    const guildData = await db.get(`guild_${guild.id}`) || {};
    if (guildData.role.onoff === "off") {
        const whitelist = await db.get(`whitelist_${guild.id}`) || { whitelist: [] };
        if (whitelist?.worldWhitelist?.some(c => c.type === user.id) || user?.id === guild?.ownerId || client.config.owners.includes(user.id) || (guildData.protectionMembers && guildData.protectionMembers.ids.includes(user.id))) return;

        const logChannels = await db.get(`createdChannels_${guild.id}`);
        const channelName = 'role';
        if (!logChannels || !logChannels.includes(channelName)) { };
        const logChannel = guild.channels.cache.find((c) => c.name === channelName && c.type === 0);

        if (logChannel) { }

        const member = await guild.members.fetch(user.id);
        if (!member) return;

        const Update = new Discord.EmbedBuilder()
            .setColor(Color)
            .setTitle(`Actions in the server **${guild.name}**`)
            .setTimestamp()
            .setFooter({ text: user.globalName, iconURL: user.avatarURL({ dynamic: true, size: 256 }) })
            .setDescription(`${user.globalName} 🔄 Update roles`);
        const addedPermissions = role.permissions.toArray();
        if (addedPermissions.length > 0) {
            Update.addFields({ name: "Added Permissions", value: addedPermissions.join(", ") });
        } else {
            Update.addFields({ name: "Added Permissions", vlaue: ":x:" });

        }

    }


}