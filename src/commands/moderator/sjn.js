const Command = require("../../Command");
const Discord = require("discord.js");
const ms = require("ms"); // استيراد مكتبة ms

module.exports = new Command({
    name: "sjn",
    aliases: ["سجن"],
    description: "Imprison users.",
    usage: "{prefix}sjn <user> <time/reason> [additional arguments]",
    category: ["moderator"],
    memberPermissions: ["ManageMessages"],
    botPermissions: ["MuteMembers"],
    ownerOnly: false,
    async run(client, message, args, db) {

        const jailRoleId = await db.get(`jailRole_${message.guild.id}`);
        const jailLogId = await db.get(`jailChannel_${message.guild.id}`);
        const jailRole = message.guild.roles.cache.get(jailRoleId);
        const jailLog = message.guild.channels.cache.get(jailLogId);

        if (!jailRoleId) return message.reply(`❌ There is no jail role id.`);
        if (!jailRole) return message.reply(`❌ The jail role is invalid.`);

        const user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        args.shift();

        if (!user) return message.reply(`❌ You must mention a member/id.`);
        if (user.user.bot) return message.reply(`❌ You cannot mention bots.`);
        if (user.id == message.author.id) return message.reply(`❌ You cannot mention yourself.`);
        const JailData = await db.has(`${user.id}_${message.guild.id}_jail`);

        if (JailData) return message.reply("❌ This user is already on jail.");
        if (user.roles.highest.position >= message.guild.members.me.roles.highest.position) return message.reply("❌ The user position must be lower than mine.");
        if (user.roles.highest.position >= message.member.roles.highest.position) return message.reply("❌ The user position must be lower than yours.");

        const time = args.shift() || "None";
        const reason = !ms(time) ? [time, ...args].join(" ") : args.join(" ");
        if (ms(time) && ms(time) <= 60000) return message.reply("❌ The timeout should be higher than 1 minute.");

        const JailDataForBase = {
            time: ms(time) ? Date.now() + ms(time) : Date.now() + ms("1h"),
            reason: reason || "None",
            moderatorId: message.author.id,
            roles: user.roles.cache.filter(r => r.name !== "@everyone" && !r.managed).map(r => r.id)
        }

        await user.roles.remove(user.roles.cache.filter(r => r.name !== "@everyone" && !r.managed).map(r => r.id)).catch(console.log);
        await user.roles.add(jailRole);

        await db.set(`${user.id}_${message.guild.id}_jail`, JailDataForBase);

        const JailDataEmbed = new Discord.EmbedBuilder()
            .setColor("Red")
            .setTitle("New Prisoner")
            .setThumbnail(user.user.displayAvatarURL({ forceStatic: true }))
            .addFields([
                {
                    name: "User",
                    value: user.toString(),
                    inline: true
                },
                {
                    name: "Reason",
                    value: JailDataForBase.reason,
                    inline: true
                },
                {
                    name: "Ends Since",
                    value: `<t:${parseInt(JailDataForBase.time / 1000)}>`,

                    inline: true
                },
                {
                    name: "Roles",
                    value: `${JailDataForBase.roles.map(r => `<@&${r}>`).join(" | ") || "None"}`,
                    inline: true
                },
            ])
            .setFooter({ text: `Imprisoned by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ forceStatic: true }) })
            .setTimestamp()

        jailLog?.send({ embeds: [JailDataEmbed] })

        message.reply(`✅ ${user} was imprisoned.`);
    }
});
