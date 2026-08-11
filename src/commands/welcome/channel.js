const { EmbedBuilder } = require("discord.js")
const { QuickDB } = require("quick.db");
const db = new QuickDB();
const Command = require("../../Command.js");

module.exports = new Command({
    name: "channel-wlc",
    description: "تحديد الشات الترحيب",
    aliases: ["cw"],
    usage: `{prefix}channel-wlc \`[#chat , ID]\``,
    category: ["welcome"],
    memberPermissions: ["MuteMembers"],
    botPermissions: ["MuteMembers"],
    ownerOnly: true,
    async run(client, message, args, db) {


                let channel = message.mentions.channels.first() || message.guild.channels.cache.get(args[0]);
                if (!channel) {
                    return message.channel.send(`> **Please Mention the channel first**`)

                }
                await db.set(`channel_${message.guild.id}_wlc`, channel.id);
                await db.set(`togg_${message.guild.id}`, true);
                message.channel.send(`✅ - **Channel is setup as ${channel}**`)

            }
        })