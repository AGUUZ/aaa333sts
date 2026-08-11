const { EmbedBuilder } = require("discord.js");
const { prefix, Color } = require("../../../config.js");
const Command = require("../../Command");
const Discord = require("discord.js")
module.exports = new Command({
    name: "setting",
    aliases: [],
    description: "فحص إعدادات الخادم الخاص بك",
    usage: `{prefix}setting`,
    category: ["ownerShip"],
    memberPermissions: [""],
    botPermissions: [""],
    ownerOnly: true,
    async run(client, message, args, db) {

        if (!args[0]) return message.channel.send({
            embeds: [
                new EmbedBuilder()
                    .setTitle("settings List")
                    .setDescription(`> ${prefix}setting all: \`show settings from user and auto role and channel\`\n${prefix}setting security: \`show settings security\``)
                    .setColor("DarkButNotBlack")
            ]
        });

        if (args[0] === "all") {
            let whitelist = await db.get(`whitelist_${message.guild.id}`, []);
            let chat = await db.get(`channel_${message.guild.id}`);
            let autorole = await db.get(`autorole ${message.guild.id}`);
            var photo = await db.get(`img_${message.guild.id}_colors`);

            const settings = new EmbedBuilder()
                .setTitle("Settings")
                .setColor("DarkButNotBlack")
                .setThumbnail(message.guild.iconURL({ dynamic: true, format: "png" }))
                .setDescription(`user : ${whitelist?.map(x => `<@!${x || "Nothing user"}>`) || "None"}\nChannel: ${chat?.map(x => `<@!${x || "Nothing channel"}>`) || "None"}\nAuto role: <@&${autorole || " None"}>\nBackground Colors: ${photo || "None"}`);

            const welcomeToggle = await db.get(`togg_${message.guild.id}`);
            if (welcomeToggle) {
                let msg = (await db.get(`messagew_${message.guild.id}`)) || 'Welcome [username], invite: [inviter]';
                let ch = (await db.get(`channel_${message.guild.id}_wlc`)) || 'None';

                settings
                    .addFields(
                        {
                            name: `Welcome Mode`,
                            value: `\`${welcomeToggle ? "On" : "Off"}\``
                        },
                        {
                            name: `Welcome Channel`,
                            value: `${ch} | <#${ch}>`
                        },
                        {
                            name: `Welcome Message`,
                            value: msg
                        }
                    )
                    .setImage(photo);
            }

            settings.setTimestamp();
            await message.reply({ embeds: [settings] });
        }

        else if (args[0] == "security") {
            const data = await db?.get(`guild_${message.guild.id}`)
            let embed = new Discord.EmbedBuilder()
                .setColor(Color)
                .setThumbnail(message.guild.iconURL())
                .setDescription("**إعدادات الأمان وإعدادات الخادم الخاص بك**");

            if (data) {
                if (data.ban && data.ban.onoff) {
                    const banStatus = data.ban.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{
                        name: `> **منع الحظر**`,
                        value: `\`${banStatus}\` \n العقوبة عند: **${data.ban.lmite}**`
                    }]);
                }

                if (data.kick && data.kick.onoff) {
                    const kickStatus = data.kick.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{
                        name: `> **منع الطرد**`,
                        value: `\`${kickStatus}\` \n العقوبة عند: **${data.kick.lmite}**`
                    }]);
                }

                if (data.role && data.role.onoff) {
                    const roleStatus = data.role.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{
                        name: `> **منع الرتب**`,
                        value: `\`${roleStatus}\` \n العقوبة عند: **${data.role.lmite}**`
                    }]);
                }

                if (data.channel && data.channel.onoff) {
                    const channelStatus = data.channel.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{
                        name: `> **منع القنوات**`,
                        value: `\`${channelStatus}\` \n العقوبة عند: **${data.channel.lmite}**`
                    }]);
                }

                if (data.bot && data.bot.onoff) {
                    const botStatus = data.bot.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{ name: `> **منع البوتات**`, value: `\`${botStatus}\` ` }]);
                }

                if (data.spam && data.spam.onoff) {
                    const spamStatus = data.spam.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{ name: `> **منع السبام**`, value: `\`${spamStatus}\` ` }]);
                }

                if (data.link && data.link.onoff) {
                    const linlStatus = data.link.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{ name: `> **منع ارسال الروابط**`, value: `\`${linlStatus}\` ` }]);
                }

                if (data.url && data.url.onoff) {
                    const urlStatus = data.url.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{ name: `> **منع تعديل رابط السيرفر **`, value: `\`${urlStatus}\` ` }]);
                }

                if (data.reaction && data.reaction.onoff) {
                    const reactionStatus = data.reaction.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{ name: `> **حمايه اوتو رياكشن**`, value: `\`${reactionStatus}\` ` }]);
                }

                if (data.webhook && data.webhook.onoff) {
                    const webhookStatus = data.webhook.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{ name: `> **حمايه الويب هوك**`, value: `\`${webhookStatus}\` ` }]);
                }

                if (data.channelOn && data.channelOn.onoff) {
                    const channelOn = data.channelOn.onoff === "on" ? "تم التفعيل" : "تم التعطيل";
                    embed.addFields([{ name: `> **حمايه حذف الشاتات**`, value: `\`${channelOn}\` ` }]);
                }

                if (data.punishment) {
                    embed.addFields([{
                        name: `> **العقوبة**`,
                        value: `\`${data.punishment}\` `
                    }]);
                }
            } else {
                embed.setDescription("لم يتم العثور على إعدادات لهذا الخادم.");
            }

            message.reply({ embeds: [embed] });
        }

    }
});