const { EmbedBuilder } = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, oldMember, newMember) => {
  const logChannel = client.channels.cache.find(channel => channel?.name === "nickname-edit");
  const updateLog = client.channels.cache.find(channel => channel?.name === "role-update");

  if (!logChannel || !updateLog) return;

  const logs = await oldMember.guild.fetchAuditLogs({ limit: 1 });
  const log = logs.entries.first();

  if (log.action == 25) { // If the last entry fetched is of the type "MEMBER_ROLE_UPDATE" execute code
    if (oldMember.roles.cache.size == newMember.roles.cache.size) return // If number of roles member has didnt change return
    const memberRoleUpdateEmbed = new EmbedBuilder()
      .setAuthor({ name: oldMember.user.tag, iconURL: oldMember.user.displayAvatarURL() })
      .setDescription(`Following roles have been added/removed to ${oldMember} by \`${log.executor.username}\``)
      .setTimestamp()
      .setFooter({ text: "Member Role Update" })

    if (oldMember.roles.cache.size > newMember.roles.cache.size) { // If newMember has more roles it means roles were added
      const p = log.changes?.find(x => x.key === "$remove")?.new?.map(e => `<@&${e.id}>`).join(" ");
      memberRoleUpdateEmbed.addFields({ name: "Removed role(s) 📛", value: p })
        .setColor("Red")
    };
    if (oldMember.roles.cache.size < newMember.roles.cache.size) { // If oldMember has more roles it means roles were removed
      const p = log.changes.find(x => x.key == "$add").new.map(e => `<@&${e.id}>`).join(" ") // maps roles by their id to mention them
      memberRoleUpdateEmbed.addFields({ name: "Added role(s) ✅", value: p })
        .setColor("#99d98c")
    }
    await updateLog.send({ embeds: [memberRoleUpdateEmbed] }) // executes the function bellow with as parameter the embed name

  } else if (log.action === 24) {
    const memberUpdateEmbed = new EmbedBuilder()
      .setAuthor({ name: log.executor.tag, iconURL: log.executor.displayAvatarURL() })
      .setColor("#99d98c")
      .setThumbnail(oldMember.user.displayAvatarURL())
      .setTimestamp()
      .setFooter({ text: "UPDATE MEMBER NICKNAME" });

    if (oldMember.nickname !== newMember.nickname) {
      memberUpdateEmbed.setDescription(`${oldMember}'s nickname has been updated by \`${log.executor.tag}\``)
        .addFields(
          { name: "Old nickname", value: `${oldMember.nickname ? `\`${oldMember.nickname}\`` : `${oldMember.user.tag}`}` },
          { name: "New nickname", value: `${newMember.nickname ? `\`${newMember.nickname}\`` : `${newMember.user.tag}`}` })

    }

    if (!oldMember.premiumSince && newMember.premiumSince) {
      memberUpdateEmbed.setDescription(`${oldMember} started boosting this server`);
    }

    await logChannel?.send({ embeds: [memberUpdateEmbed] });
  }
};
