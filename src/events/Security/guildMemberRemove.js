const Discord = require("discord.js");
const { Color, ownerId } = require("../../../config.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, member) => {
  if (!member.guild) return;
  const { guild } = member;
  const entry1 = await guild.fetchAuditLogs({ type: 20 }).then(audit => audit.entries.first());
  if (!entry1) return;

  if (entry1 && entry1.target.id === member.id) {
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

    console.log("Kick User Data", memberData);

    try {
      // Check the condition here
      if (guildData.kick.onoff === "off") {
        console.log("Channel restoration is turned off.");
      } else {
        // Rest of the code here
        const whitelist = await db.get(`whitelist_${guild.id}`) || { whitelist: [] };
        if (whitelist?.worldWhitelist?.some(c => c.type === user2.id) || user2?.id === guild?.ownerId || client.config.owners.includes(user2.id) || (guildData.protectionMembers && guildData.protectionMembers.ids.includes(user2.id))) return;

        const logChannels = await db.get(`createdChannels_${guild.id}`);
        const channelName = 'ban-kick';
        if (!logChannels || !logChannels.includes(channelName)) { };
        const logChannel = guild.channels.cache.find((c) => c.name === channelName && c.type === 0);

        if (logChannel) { }

        memberData.kick = parseInt(memberData.kick) + 1;
        await db.set(`user_${userServerKey}`, memberData);
        const startTime = Date.now();
        setTimeout(async () => {
          const currentTime = Date.now();
          if (memberData.kick !== 0 && currentTime - startTime >= 600) {
            memberData.kick = 0;
            await db.set(`user_${userServerKey}`, memberData);
          }
        }, 6000 * 60 * 60);

        if (memberData.kick >= guildData.kick.lmite) {
          const member = await guild.members.fetch(user2.id);
          if (!member) return;

          const memberEmbed = new Discord.EmbedBuilder()
            .setColor(Color)
            .setTitle(`Actions in the server **${guild.name}**`)
            .setTimestamp()
            .setFooter({ text: user2.globalName, iconURL: user2.avatarURL({ dynamic: true, size: 256 }) })
            .setDescription(`The User '${user2.globalName}' has been kicked for anti-kick protection \nkick ${memberData.kick} members`);

          if (guildData.punishment === "ban" && user2.bannable) {
            await user2.ban({ reason: "Ban for anti-kick protection" });
            memberEmbed.addFields({ name: "Ban", value: `Name: ${user2.tag}\nID: ${user2.id}` });
          }
          else if (guildData.punishment === "removerole") {
            console.log("Remove Role Done", user2.tag)
            guild.members.cache.get(user2.id).roles.cache.forEach(r => {
              if (r.name !== "@everyone") {
                guild.members.cache.get(user2.id).roles.remove(r.id);
              }
            });
            memberEmbed.addFields({ name: "RemoveRole", value: `Name: ${user2.tag}\nID: ${user2.id}` });

          } else if (guildData.punishment === "kick" && user2.kickable) {
            await user2.kick({ reason: "Kick for anti-kick protection" });
            memberEmbed.addFields({ name: "Kick", value: `Name: ${user2.tag}\nID: ${user2.id}` });
          }
          const owner = await guild.members.fetch(guild.ownerId);
          await owner.send({ embeds: [memberEmbed] }).catch((err) => console.error("Error sending owner embed:", err));
          await logChannel?.send({ embeds: [memberEmbed] }).catch((err) => console.error("Error sending embed:", err));
        }

        await db.set(`user_${userServerKey}`, { ...memberData });
      }

    } catch (err) {
      return;
    }
  }
}
