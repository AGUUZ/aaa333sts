const moment = require("moment")
const { EmbedBuilder } = require('discord.js');

const emoji = {
    'Hypesquad_Events': '<:Hypesquad_Events:868888272993128488> ',
    'Early_Supporter': '<:Early_Supporter:868888269629292545> ',
    'PremiumEarlySupporter': '<:Early_Supporter:868888269629292545>',
    'ActiveDeveloper': '<:ActiveDeveloper:1104854019618377728>',
    'HypeSquadOnlineHouse1': "<:HypeSquad_Bravery:868888273798463598>",
    'HypeSquadOnlineHouse2': '<:HypeSquad_Brilliance:868888270187159552>',
    'HypeSquadOnlineHouse3': '<:HypeSquad_Balance:868888268995985408>',
    'VerifiedDeveloper': '<:verifiedbotdev:868888266835894293>'
};
const Command = require("../../Command");
module.exports = new Command({
    name: "user",
    aliases: ["يوزر"],
    description: "اظهار معلومات اليوزر",
    usage: `{prefix}user [user,id]`,
    category: ["general"],
    memberPermissions: [""],
    botPermissions: [""],
    ownerOnly: false,
    async run(client, message, args, db) {
        let cha = await db.get(`channel_${message.guild.id}`);
        if (cha && !cha.includes(message.channel.toString())) return

        let [userID] = message.content.split(/ +/g).slice(1);
        let member = message.mentions.members.first() || message.guild.members.cache.get(userID ? userID : message.author.id);

        if (member) {
            const lastSeen = await db.get(`${member.guild.id}_${member.id}_Voice`);
            var online = message.member.voice.channel

            let flags = member.user.flags.toArray().filter(f => emoji[f]).map(b => emoji[b]);
            if (!message.guild) return;

            const invite = await db.get(`invv_${member.guild.id}_${member.id}`)

            const statuses = {
                "online": "<:11458online:1294262856925188096>",
                "idle": "<:4572discordidle:1294263849758756984>",
                "dnd": "<:8310dnd:1294263736231661639>",
                "offline": "<:3191_invisible:1294263451526627348>",
            };
            const status = member.presence?.status && statuses[member.presence.status]
                ? `${statuses[member.presence.status]} ${member.presence.status}`
                : "N/A";

            const activity = member.presence.activities[0];
            let userstatus = "No Activity";

            if (activity && activity.type === 4) {
                let emoji = `${activity.emoji ? activity.emoji.id ? `<${activity.emoji.animated ? "a" : ""}:${activity.emoji.name}:${activity.emoji.id}>` : activity.emoji.name : ""}`;
                userstatus = `${emoji} ${activity.state || 'No Custom'}`;
            } else if (activity && activity.type) {
                if (typeof activity.type === 'string') {
                    userstatus = `${activity.type.toLowerCase().charAt(0).toUpperCase() + activity.type.toLowerCase().slice(1)} ${activity.name}`;
                }
            }

            const embed = new EmbedBuilder()
                .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 512 }))
                .setColor("DarkButNotBlack")
                .setAuthor({ name: `${member.user.tag}`, iconURL: member.user.displayAvatarURL({ dynamic: true, size: 512 }) })
                .setDescription(`Username: ${member.user.username}${member.user.discriminator}\nID: ${member.id}\nJoin Discord: ${moment(member.user.createdTimestamp).format('LL')} ${moment(member.user.createdTimestamp).format('LT')} (\`${moment(member.user.createdTimestamp).fromNow()}\`)\nJoin Server: ${moment(member.joinedAt).format('LL LT')} (\`${moment(member.joinedAt).fromNow()}\`)`)
                .addFields(
                    // {
                    //     name: `Invite`,
                    //     value: `invite By: ${invite ? `<@${invite}>` : "\`No invite\`"}\ninvites: ${invites.count} invite(s)`
                    // },
                    {
                        name: `Othor`,
                        value: `Flags: ${flags.join(", ") || "No Badges"}\nStatus: ${status}\nCustom Status: ${userstatus}`

                    },
                    {
                        name: `${online ? `Online` : `Last seen in voice.`}`,
                        value: lastSeen ? `<#${lastSeen.channel}> ${moment(lastSeen.time).fromNow()}` : `Not join a voice channel`
                    }

                )
                .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL({ dynamic: true }) })

            message.reply({ embeds: [embed] })
        } else {
            member = await client.users.fetch(userID)
            const embed2 = new EmbedBuilder()
                .setThumbnail(member.displayAvatarURL({ dynamic: true, size: 512 }))
                .setColor("DarkButNotBlack")
                .setAuthor({ name: `${member.tag}`, iconURL: member.displayAvatarURL({ dynamic: true, size: 512 }) })
                .setDescription(`Username: ${member.username}${member.discriminator}\nID: ${member.id}\nJoin Discord: ${moment(member.createdTimestamp).format('LL')} ${moment(member.createdTimestamp).format('LT')} (\`${moment(member.createdTimestamp).fromNow()}\`)`)
                .addFields({ name: `Badges:`, value: member.flags.toArray().filter(f => emoji[f]).map(b => emoji[b]).join(", ") || `No Badges` })
                .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL({ dynamic: true }) })

            message.reply({ embeds: [embed2] })
        }
    }
});