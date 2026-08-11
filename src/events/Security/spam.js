const { QuickDB } = require("quick.db");
const db = new QuickDB();
const Discord = require("discord.js");
const ms = require("ms");

const usersMap = new Map();
const linkCount = new Map();
const mutedRoleName = "MutedSecurity";

module.exports = async (client, message) => {
    const guildData = await db.get(`guild_${message?.guild?.id}`);
    console.log(guildData)
     if (guildData?.link && guildData?.link.onoff) {
        const link = ["discord.gg/"];
        const antilinkregex = /((([(https)(http)]{3,9}:(?:\/\/)?)(?:[\-;:&=\+\$,\w]+@)?[A-Za-z0-9\.\-]+|(?:www\.|[\-;:&=\+\$,\w]+@)[A-Za-z0-9\.\-]+)((?:\/[\+~%\/\.\w\-_]*)?\??(?:[\-\+=&;%@\.\w_]*)#?(?:[\.\!\/\\\w]*))?)/;

        const whitelist = await db.get(`whitelist_${message.guild.id}`) || { whitelist: [] };

        if (
            whitelist?.worldWhitelist?.some(c => c.type === message.author.id) ||
            message.author.id === message.guild?.ownerId ||
            client.config.owners.includes(message.author.id) ||
            (guildData.protectionRoles && message.guild.members.cache.get(message.author.id)?.roles.cache.has(guildData.protectionRoles.roleId)) ||
            (guildData.protectionMembers && guildData.protectionMembers.ids.includes(message.author.id))
        ) return;

        if (message.author.bot) {
            return; // Ignore messages coming from bots
        }

        if (link.some(l => message.content.toLowerCase().includes(l.toLowerCase())) || antilinkregex.test(message.content)) {
            // Check if the user is already muted
            if (!message.member.roles.cache.some(role => role.name === mutedRoleName)) {
                let mutedRole = message.guild.roles.cache.find(role => role.name === mutedRoleName);
                if (!mutedRole) {
                    mutedRole = await message.guild.roles.create({
                        name: mutedRoleName,
                        color: "#000000",
                        permissions: [],
                        hoist: false,
                        mentionable: false,
                        reason: "Creating muted role for antilink system"
                    }).catch(console.error);
                }
        
                // Apply punishment for sending links
                message.guild.channels.cache.forEach(async channel => {
                    await channel?.permissionOverwrites?.create(mutedRole, { SendMessages: false });
                });
        
                await message.member.roles.add(mutedRole).catch((e) => console.error("Error adding muted role:", e));
        
                message.channel.send(`تم التعامل مع ${message.author.username} من خلال استعمال الميوت`);
                
                // Delete the message containing the link
                await message.delete().catch((e) => console.error("Error deleting message:", e));
        
                const linkEmbed = new Discord.EmbedBuilder()
                    .setColor("#00ffff")
                    .setDescription("**لا يمكن إرسال الروابط في هذا السيرفر**");
        
                await message.author.send({ embeds: [linkEmbed] }).catch((e) => console.error("Error sending link warning:", e));
        
                // Log the mute action
                const logChannels = await db.get(`createdChannels_${message.guild.id}`);
                const channelName = 'spam';
                if (logChannels && logChannels.includes(channelName)) {
                    const logChannel = message.guild.channels.cache.find((c) => c.name === channelName && c.type === 0);
        
                    const linkLogEmbed = new Discord.EmbedBuilder()
                        .setColor("#ffffff")
                        .setTitle(`Actions in the server **${message.guild.name}**`)
                        .setTimestamp()
                        .setFooter({ text: message.author.tag, iconURL: message.author.avatarURL({ dynamic: true, size: 256 }) })
                        .setDescription(`${message.author.tag} sent a link`);
        
                    linkLogEmbed.addFields({ name: "Mute", value: `Name: ${message.author.tag}\nID: ${message.author.id}` });
        
                    await logChannel.send({ embeds: [linkLogEmbed] }).catch(err => console.error("Error sending log message:", err));
        
                }
            }
        }
    }

};
