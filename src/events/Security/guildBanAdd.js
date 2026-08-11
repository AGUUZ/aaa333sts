const Discord = require("discord.js");
const { Color, ownerId } = require("../../../config.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, guild, user) => {
  try {
    if (!guild.guild.id) return;

    const auditLog = await guild.guild.fetchAuditLogs({ type: 22 }).then(audit => audit.entries.first());
    if (!auditLog) {
      console.log("No audit log entry found.");
      return;
    }
    const user2 = auditLog.executor;
    const guildData = await db.get(`guild_${guild.guild.id}`) || {};

    const userServerKey = `${user2.id}_${guild.guild.id}`;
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

    if (guildData.channel.onoff === "off") {
      console.log("Channel restoration is turned off.");
    } else {
      // Rest of the code here
      const whitelist = await db.get(`whitelist_${guild.guild.id}`) || { whitelist: [] };
      if (whitelist?.worldWhitelist?.some(c => c.type === user2.id) || user2?.id === guild.guild?.ownerId || client.config.owners.includes(user2.id) || (guildData.protectionMembers && guildData.protectionMembers.ids.includes(user2.id))) return;


      const logChannels = await db.get(`createdChannels_${guild.guild.id}`);
      const channelName = 'ban-kick';
      if (!logChannels || !logChannels.includes(channelName)) { };

      const logChannel = guild.guild.channels.cache.find((c) => c.name === channelName && c.type === 0);

      memberData.ban = parseInt(memberData.ban) + 1;
      await db.set(`user_${userServerKey}`, memberData);
      const startTime = Date.now();
      setTimeout(async () => {
        const currentTime = Date.now();
        if (memberData.ban !== 0 && currentTime - startTime >= 600) {
          memberData.ban = 0;
          await db.set(`user_${userServerKey}`, memberData);
        }
      }, 6000 * 60 * 60);

      if (memberData.ban >= guildData.ban.lmite) {

        const member = await guild.guild.members.fetch(user2.id);
        if (!member) return;

        const memberEmbed = new Discord.EmbedBuilder()
          .setColor(Color)
          .setTitle(`Actions in the server **${guild.guild.name}**`)
          .setTimestamp()
          .setFooter({ text: user2.globalName, iconURL: user2.avatarURL({ dynamic: true, size: 256 }) })
          .setDescription(`${user2.globalName} ban ${memberData.ban} members`);


        if (guildData.punishment === "ban" && member.bannable) {
          await member.ban({ reason: `ban ${memberData.ban} members` })
          memberEmbed.addFields({ name: "Ban", value: `Name: ${user2.globalName}\nID: ${user2.id}` })
          await logChannel.send({ embeds: [memberEmbed] }).catch(err => { })

        } else if (guildData.punishment === "removerole") {
          guild.guild.members.cache.get(user2.id).roles.cache.forEach(r => {
            if (r.name !== "@everyone") {
              guild.guild.members.cache.get(user2.id).roles.remove(r.id);
            }
          })
          memberEmbed.addFields({ name: "RemoveRole", value: `Name: ${user2.globalName}\nID: ${user2.id}` });

        } else if (guildData.punishment === "kick" && member.kickable) {
          await member.kick({ reason: `Ban ${memberData.ban} members` })
          memberEmbed.addFields({ name: "Kick", value: `Name: ${user2.globalName}\nID: ${user2.id}` })
        }
        const owner = await guild.guild.members.fetch(guild.guild.ownerId);
        console.log(owner)
        await owner.send({ embeds: [memberEmbed] }).catch((err) => console.error("Error sending owner embed:", err));
        await logChannel?.send({ embeds: [memberEmbed] }).catch(err => { });

      }
      await db.set(`user_${userServerKey}`, { ...memberData });
    }

  } catch (err) {
    console.error("An error occurred:", err);
    return;
  }
}