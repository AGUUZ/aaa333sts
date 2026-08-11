const { EmbedBuilder, ChannelType } = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();
module.exports = async (client, channel) => {
  
 // let cha = await db.get(`channel_${channel.guild.id}_channels`);
  var logChannel = channel.guild.channels.cache.find(channel => channel?.name === "channel-edit-all");
if(!logChannel) return;

    if (channel.type == 1 || channel.type == 3) return

    const logs = await channel.guild.fetchAuditLogs({
      limit: 1,
      type: 10
    })
    const log = logs.entries.first(); // Fetches the audit logs and takes the last entry of type "CHANNEL_CREATE"

    if (log) { // If log exists executes code and creates embed
      const channelCreateembed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle(`A Channel Has Been Created`)
      .setTimestamp()
      .setFooter({ text: channel.guild.name })
      .setDescription(`The channel ${channel.name} has been created by \`${log.executor.tag}\``)
      .addFields({ name: "Type", value: `\`${channel.type === 0 ? 'text' : channel.type === 2 ? 'voice': 'unknown'}\`` });

      if (channel.type !== 4) { // If type is different than category adds the parent
        channelCreateembed.addFields({name: "Parent category", value: channel.parentId ? `\`${channel.parent.name}\`` : "No parent channel" })
    }
      await logChannel?.send({embeds: [channelCreateembed]})
    }
}
   