const Discord = require("discord.js");
const { Color, ownerId } = require("../../../config.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, channel) => {
  const { guild } = channel;
  if (!guild.id) return;

  const entry1 = await guild.fetchAuditLogs({ type: 10 }).then(audit => audit.entries.first());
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
    if (guildData.channel.onoff === "off") {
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

      memberData.channelC = parseInt(memberData.channelC) + 1;
      await db.set(`user_${userServerKey}`, memberData);
      const startTime = Date.now();
      setTimeout(async () => {
        const currentTime = Date.now();
        if (memberData.channelC !== 0 && currentTime - startTime >= 600) {
          memberData.channelC = 0;
          await db.set(`user_${userServerKey}`, memberData);
        }
      }, 6000 * 60 * 60);
      if (memberData.channelC >= guildData.channel.lmite) {
        const member = await guild.members.fetch(user2.id);
        if (!member) return;
        const memberEmbed = new Discord.EmbedBuilder()
          .setColor(Color)
          .setTitle(`Actions in the server **${guild.name}**`)
          .setTimestamp()
          .setFooter({ text: user2.globalName, iconURL: user2.avatarURL({ dynamic: true, size: 256 }) })
          .setDescription(`${user2.globalName} deleted ${memberData.channelD} channels\nName Channel: ${channel.name}`);

          if (guildData.punishment === "ban") {
            if (member.bannable) {
              await member.ban({ reason: `Create ${memberData.channelD} channel` });
              memberEmbed.addFields({ name: "Ban", value: `Name: ${user2.globalName}\nID: ${user2.id}` });
              await logreply({ embeds: [memberEmbed] });
              const position = channel.position;
              const newChannel = await channel.clone();
              newChannel.setPosition(position);
            } else {
              memberEmbed.addFields({ name: "Can't ban", value: `Name: ${user2.globalName}\nID: ${user2.id}` });
            }
          } else if (guildData.punishment === "removerole") {
            channel.guild.members.cache.get(user2.id).roles.cache.forEach(r => {
              if (r.name !== "@everyone") {
                channel.guild.members.cache.get(user2.id).roles.remove(r.id);
              }
            });
            memberEmbed.addFields({ name: "RemoveRole", value: `Name: ${user2.globalName}\nID: ${user2.id}` });
          } else if (guildData.punishment === "kick") {
            if (member.kickable) {
              await member.kick({ reason: `Create ${memberData.channelD} channel` });
              memberEmbed.addFields({ name: "Kick", value: `Name: ${user2.globalName}\ID: ${user2.id}` });
              const position = channel.position;
              const newChannel = await channel.clone();
              newChannel.setPosition(position);
            } else {
              memberEmbed.addFields({ name: "Can't kick", value: `Name: ${user2.globalName}\nID: ${user2.id}` });
              await logChannel?.send({ embeds: [memberEmbed] }).catch(err => { });
            }
            const owner = await guild.members.fetch(guild.ownerId);
            await owner.send({ embeds: [memberEmbed] }).catch((err) => console.error("Error sending owner embed:", err));
            await logChannel?.send({ embeds: [memberEmbed] }).catch(err => { });

          }
          db.set(`user_${userServerKey}`, { ...memberData, channelD: 0 });
      }
    }


  } catch (err) {
    console.error("An error occurred:", err);
    return;
  }
};
