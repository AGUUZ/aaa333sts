const { EmbedBuilder, Client, VoiceState } = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();

module.exports = async (client, oldState, newState) => {
  if (oldState.channel === null && newState.channel === null) return;

  const logChannel = oldState.guild.channels.cache.find(channel => channel?.name === "voice-log");

  const logs = await oldState.guild.fetchAuditLogs({
    limit: 1,
  })

  const log = logs.entries.first();

  const muteEmbed = new EmbedBuilder().setColor("Red").setTimestamp().setTitle("Member Muted");
  const unmuteEmbed = new EmbedBuilder().setColor("Green").setTimestamp().setTitle("Member Unmuted");
  const deafenEmbed = new EmbedBuilder().setColor("Red").setTimestamp().setTitle("Member Deafened");
  const undeafenEmbed = new EmbedBuilder().setColor("Green").setTimestamp().setTitle("Member Undeafened");
  const streamStartEmbed = new EmbedBuilder().setColor("Green").setTimestamp().setTitle("Member Started Streaming");
  const streamStopEmbed = new EmbedBuilder().setColor("Red").setTimestamp().setTitle("Member Stopped Streaming");
  const joinChannelEmbed = new EmbedBuilder().setColor("Aqua").setTitle("Member Joined A Channel").setTimestamp();
  const leaveChannelEmbed = new EmbedBuilder().setColor("Red").setTitle("Member Left A Channel").setTimestamp();
  const moveChannelEmbed = new EmbedBuilder().setColor("Navy").setTitle("Member Moved").setTimestamp();
  const switchChannelEmbed = new EmbedBuilder().setColor("Orange").setTitle("Member Switched Channels").setTimestamp();

  if (!oldState.serverMute && newState.serverMute) {
    muteEmbed.setDescription(`${oldState.member} is now muted on the server (voice channels) by ${log.executor}`);
    await logChannel?.send({ embeds: [muteEmbed] });
  } else if (oldState.serverMute && !newState.serverMute) {
    unmuteEmbed.setDescription(`${oldState.member} is now unmuted on the server (voice channels) by ${log.executor}`);
    await logChannel?.send({ embeds: [unmuteEmbed] });
  }

  if (!oldState.serverDeaf && newState.serverDeaf) {
    deafenEmbed.setDescription(`${oldState.member} is now deafened on the server (voice channels) by ${log.executor}`);
    await logChannel?.send({ embeds: [deafenEmbed] });
  } else if (oldState.serverDeaf && !newState.serverDeaf) {
    undeafenEmbed.setDescription(`${oldState.member} is now undeafened on the server (voice channels) by ${log.executor}`);
    await logChannel?.send({ embeds: [undeafenEmbed] });
  }

  if (!oldState.streaming && newState.streaming) {
    streamStartEmbed.setDescription(`${oldState.member} has started streaming in \`${newState.channel.name}\``);
    await logChannel?.send({ embeds: [streamStartEmbed] });
  } else if (oldState.streaming && !newState.streaming) {
    streamStopEmbed.setDescription(`${oldState.member} has stopped streaming in \`${newState.channel.name}\``);
    await logChannel?.send({ embeds: [streamStopEmbed] });
  }

  if (!oldState.channelId && newState.channelId && !oldState.channel && newState.channel) {
    joinChannelEmbed.setDescription(`The member ${oldState.member} has joined a channel`).addFields({ name: "Channel joined", value: `${newState.channel.name}` });
    await logChannel?.send({ embeds: [joinChannelEmbed] });
  }

  if (oldState.channelId && !newState.channelId && oldState.channel && !newState.channel) {
    if (!log || log.action !== 27) {
      leaveChannelEmbed.setDescription(`The member ${oldState.member} has left a channel`).addFields({ name: "Channel left", value: oldState.channel.name });
      await logChannel?.send({ embeds: [leaveChannelEmbed] });
    }
  }

  if (oldState.channelId && newState.channelId && oldState.channel && newState.channel) {
    if (oldState.channelId !== newState.channelId) {
      if (log.action == 26) {
        moveChannelEmbed.setDescription(`The member ${oldState.member} has been moved by \`${log.executor.tag}\``).addFields({ name: "Old channel", value: `\`${oldState.channel.name}\`` }, { name: "New channel", value: `\`${newState.channel.name}\`` });
        await logChannel?.send({ embeds: [moveChannelEmbed] });
      } else {
        switchChannelEmbed.setDescription(`The member ${oldState.member} has changed channels`).addFields({ name: "Old channel", value: `\`${oldState.channel.name}\`` }, { name: "New channel", value: `\`${newState.channel.name}\`` });
        await logChannel?.send({ embeds: [switchChannelEmbed] });
      }
    }
  }

  if (!oldState.channel || !newState.channel) {
    await db.delete(`${newState.guild.id}_${newState.member.id}_Voice`);
    await db.set(`${newState.guild.id}_${newState.member.id}_Voice`, {
      time: Date.now(),
      channel: newState.channel?.id || oldState.channel?.id || null
    });
  }


  const guildId = newState.guild.id;

  const onlineVoiceChannelId = await db.get(`voiceRoom_${guildId}_online`);
  if (!onlineVoiceChannelId || newState.channelId !== onlineVoiceChannelId) {
    return;
  }

  const newName = await db.get(`voiceRoom_${guildId}_nameEdit`);

  const memberCount = newState.channel.members.filter((member) => !member.user.bot).size;

  await newState.channel.setName(`${newName || 'Voice Room'} [${memberCount}]`);
};

