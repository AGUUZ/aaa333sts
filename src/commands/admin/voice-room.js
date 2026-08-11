const Command = require("../../Command");
module.exports = new Command({
  name: "voice-room",
  aliases: ["bots"],
  description: "اظهار الاعضاء يلي بروم الصوتي",
  usage: `{prefix}adminroom [voice]`,
  category: ["admin"],
  memberPermissions: ["BanMembers"],
  botPermissions: ["BanMembers"],
  ownerOnly: true,
  async run(client, message, args, db) {

    let adminRole = message.guild.roles.cache.find(role => role.id === ""); // Change "Admin" to the name of your admin role
    if (!adminRole) return message.channel.send("رتبه الادمن مش موجوده");

    const membersWithAdminRole = message.guild.members.cache.filter(member => member.roles.cache.has(adminRole.id));

    if (membersWithAdminRole.size === 0) {
      return message.channel.send("No members with the specified admin role found.");
    }

    const membersNotInVoice = membersWithAdminRole.filter(member => !member.voice.channel && member.presence && ['online', 'idle', 'dnd'].includes(member.presence.status));

    let msg = "";

    if (membersNotInVoice.size > 0) {

      const mentions = membersNotInVoice.filter(member => member.id !== "699536220681666570").map(member => member.toString()).join(", ");
      msg += `**Online Members Not in Voice:**\n${mentions}`;
    } else {
      msg = "كل الاعضاء ب الرومات";
    }

    message.channel.send(msg);
  }
})