const { EmbedBuilder } = require("discord.js")
const { prefix } = require("../../../config.js");
const Command = require("../../Command.js");

module.exports = new Command({
    name: "message",
    description: "تحديد رساله الترحيب",
    aliases: [],
    usage: `{prefix}message [message welcome]`,
    category: ["welcome"],
    memberPermissions: ["MuteMembers"],
    botPermissions: ["MuteMembers"],
    ownerOnly: true,
    async run(client, message, db) {

        let msg = message.content.split(' ').slice(1).join(' ');
        const mssg = new EmbedBuilder()
            .setTitle(`**Type the welcome message**`)
            .setColor("DarkButNotBlack")
            .setDescription('[user] : \`Mentions The User\`\n[username] : \`No Mentions The User\`\n[inviter] : \`Mentions The Inviter\`\n[invitername] : \`No Mentions The invite\`\n[sowner] : \`Mentions The Ownership\`\n[server] : \`Type The Server Name\`\n[count] : \`Shows the number of members\`')
            .addFields({ name: 'Example', value: `${prefix}massage wlc [user], invite: [inviter]` })
        if (!msg) return message.channel.send({ embeds: [mssg] });

        const c = new EmbedBuilder()
            .setColor("DarkButNotBlack")
            .setDescription(`✅ -  Welcome message selected :\n${msg}`)
        await message.channel.send({ embeds: [c] })
        await db.set(`messagew_${message.guild.id}`, msg);
    }
})