const { QuickDB } = require("quick.db");
const db = new QuickDB();
const Discord = require("discord.js");
const { createCanvas, loadImage, registerFont } = require('canvas');
const path = require("path");
registerFont(path.resolve("./src/commands/fonts/arial.ttf"), { family: "Arial" });
module.exports = async (client, member) => {
  const logs = await member.guild.fetchAuditLogs({ limit: 1 });
  const log = logs.entries.first(); // Fetches the logs and takes the last entry
  const invites = await member.guild.invites.fetch();
  const oldInvites = await db.get(`invites_${member.guild.id}`) || {};
  const invite = invites.find(invite => oldInvites[invite.code] && oldInvites[invite.code] < invite.uses);

  await db.set(`invites_${member.guild.id}`, invites.reduce((acc, invite) => {
    acc[invite.code] = invite.uses;
    return acc;
  }, {}));

  const inviter = (invite && invite.inviter) ? invite.inviter : null;

  if (!member.guild.available && member.user.bot) return;

  const logChannel = member.guild.channels.cache.find(channel => channel?.name === "join-left");
  const createdDate = Math.floor(new Date(member.user.createdTimestamp).getTime() / 1000.0);
  const joinedDate = Math.floor(new Date(member.guild.members.cache.get(member.id).joinedTimestamp).getTime() / 1000.0);
  const memberJoin = new Discord.EmbedBuilder()
    .setTitle('User Join')
    .setColor("DarkButNotBlack")
    .setThumbnail(member.user.displayAvatarURL({ extension: "png" }))
    .setDescription(`• Username: \`${member.user.username}\` has joined ${member.guild.name}\n• Created: <t:${createdDate}:F> (<t:${createdDate}:R>)\n• Joined: <t:${joinedDate}:F> (<t:${joinedDate}:R>)\n• Invite: \`${inviter ? inviter.username : 'Unknown'}\`\n• Link: ${invite ? invite.url : 'Unknown'}\n• Code: ${invite ? invite.code : 'Unknown'}`)
    .setTimestamp()
    .setFooter({ text: `${member.guild.name}`, iconURL: `${member.guild.iconURL({ forceStatic: true })}` });

  logChannel?.send({ embeds: [memberJoin] });

  const leftrightw = await db.get(`welcomeImageleftright_${member.guild.id}`) ||  100;
  const upkdownw = await db.get(`welcomeImageupkdown_${member.guild.id}`) || 288;
  const ksizeimage = await db.get(`welcomeImageksizeimage_${member.guild.id}`) || 201;
  const nameleftrightw = await db.get(`welcomeImagenameleftright04_${member.guild.id}`) || 380;
  const namupdownw = await db.get(`welcomeImagenamupdown14_${member.guild.id}`) || 150;
  const welcometextsize = await db.get(`welcometextsize_${member.guild.id}`) || 40;
  const textcolor = await db.get(`welcometextcolor_${member.guild.id}`) || "#ffffff";

  const wlc = await db.get(`welcomeImage_${member.guild.id}`);

  if (wlc) {
    const on = await db.get(`togg_${member.guild.id}`);

    if (on) {
      const leftright = leftrightw;
      const upkdown = upkdownw;
      const ksize = ksizeimage;
      const namleftright04 = nameleftrightw;
      const namupdown14 = namupdownw;
      const textsize = welcometextsize;

      const defaultImageURL = 'https://media.discordapp.net/attachments/828548538732118036/938798323802964038/580.png?width=187&height=406';
      const imageSource = wlc.url || defaultImageURL;

      const canvas = createCanvas(wlc.width, wlc.height);
      const ctx = canvas.getContext("2d");
      const image = await loadImage(imageSource);

      // Clear the canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      ctx.font = `${textsize}px Arial, sans-serif`;
      ctx.shadowColor = 'rgba(22, 22, 22, 1)';
      ctx.shadowOffsetY = 2;
      ctx.shadowBlur = 5;
      ctx.fillStyle = textcolor;
      ctx.fillText(member.user.username, namleftright04, namupdown14);

      ctx.beginPath();
      ctx.arc(leftright + (ksize / 2), upkdown + (ksize / 2), ksize / 2, 0, Math.PI * 2, true);
      ctx.closePath();
      ctx.clip();
      const avatarUser = await loadImage(member.user.displayAvatarURL({ extension: "jpg" }));
      ctx.drawImage(avatarUser, leftright, upkdown, ksize, ksize);

      const attachment = new Discord.AttachmentBuilder(canvas.toBuffer(), { name: `wlc${member.user.username}.png` });
      const cha = await db.get(`channel_${member.guild.id}_wlc`);

      if (cha) {
        const channel = member.guild.channels.cache.find((ch) => ch.id === cha);

        if (channel) {
          const owner = client.users.cache.get(member.guild.ownerId);
          let words = await db.get(`messagew_${member.guild.id}`);
          if (!words) words = `Join:[user]\n𝚋𝚢:[inviter]`;
          let sowner = words.replace("[sowner]", member.guild.ownerId);
          let s = sowner.replace("[server]", member.guild.name);
          let u = s.replace("[user]", member);
          let n = u.replace("[username]", member.displayName);
          let h = n.replace("[inviter]", inviter ? `<@${inviter.id}>` : `<@${member.guild.ownerId}>`);
          let m = h.replace("[invitername]", inviter ? inviter.username : owner.username);
          let all = m.replace("[count]", member.guild.memberCount);

          // Send the image first
          await channel.send({ files: [attachment] });

          // Then send the text
          await channel.send({ content: all });
        }
      }
    }
  }

  const auto = await db.get(`autorole_${member.guild.id}`);
  console.log("auto role ", auto)
  if (auto) {
    const ro = member.guild.roles.cache.get(auto);
    if (ro) {
      member.roles.add(ro);
      const logChannel = member.guild.channels.cache.find(channel => channel.name === "role-update");
      if (logChannel) {
        const autolog = new Discord.EmbedBuilder()
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
          .setColor("Aqua")
          .setTitle("Auto Role")
          .setDescription(`Role: ${ro.name}\nUser: ${member.user.tag}`);
        logChannel.send({ embeds: [autolog] });
      }
    }
  }
};