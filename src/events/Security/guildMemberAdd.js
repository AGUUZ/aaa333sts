const Discord = require("discord.js");
const { Color, ownerId } = require("../../../config.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, member) => {
  try {
    const guild = member.guild;
    if (!guild.id) return;

    const entry = await guild.fetchAuditLogs({ type: 28 }).then((audit) => audit.entries.first());
    if (entry) {
      const executor = entry.executor;

      const guildData = await db.get(`guild_${guild.id}`) || {};

      if (member.user.bot && guildData?.bot?.onoff !== "off") {

        const logChannels = await db.get(`createdChannels_${guild.id}`);
        const channelName = 'ban-kick';
        console.log("Data Log", logChannels)
        if (!logChannels || !logChannels.includes(channelName)) { };
        const logChannel = guild.channels.cache.find((c) => c.name === channelName && c.type === 0);
        const whitelist = await db.get(`whitelist_${guild.id}`) || { whitelist: [] };
        if (whitelist?.worldWhitelist?.some(c => c.type === user2.id) || user2?.id === guild?.ownerId || client.config.owners.includes(user2.id) || (guildData.protectionMembers && guildData.protectionMembers.ids.includes(user2.id))) return;
        if (logChannel) { }

        const memberEmbed = new Discord.EmbedBuilder()
          .setColor(Color)
          .setTitle(`Actions in the server **${guild.name}**`)
          .setTimestamp()
          .setFooter({ text: member.user.tag, iconURL: member.user.avatarURL({ dynamic: true, size: 256 }) })
          .setDescription(`The bot '${member.user.tag}' has been kicked for anti-bot protection.`);

        if (guildData.bot.lmite == 1) {

          if (guildData.punishment === "ban" && executor.bannable) {
            await executor.ban({ reason: "Ban for anti-bot protection" });
            memberEmbed.addFields({ name: "Ban", value: `Name: ${executor.tag}\nID: ${executor.id}` });
          }
          else if (guildData.punishment === "removerole") {
            console.log("Remove Role Done", executor.tag)
            guild.members.cache.get(executor.id).roles.cache.forEach(r => {
              if (r.name !== "@everyone") {
                guild.members.cache.get(executor.id).roles.remove(r.id);
              }
            });
            memberEmbed.addFields({ name: "RemoveRole", value: `Name: ${executor.tag}\nID: ${executor.id}` });

          } else if (guildData.punishment === "kick" && executor.kickable) {
            await executor.kick({ reason: "Kick for anti-bot protection" });
            memberEmbed.addFields({ name: "Kick", value: `Name: ${executor.tag}\nID: ${executor.id}` });
          }
          const owner = await guild.members.fetch(guild.ownerId);
          await owner.send({ embeds: [memberEmbed] }).catch((err) => console.error("Error sending owner embed:", err));
          await logChannel?.send({ embeds: [memberEmbed] }).catch((err) => console.error("Error sending embed:", err));
          await guild.members.kick(member.user.id, "Kick for anti-bot protection");
        }
      }
    }
  } catch (err) {
    console.error("An error occurred:", err);
  }
};