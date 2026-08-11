const { Client, Message } = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();
const config = require("../../../config");

/**
 * @param {Client} client
 * @param {Message} message
 */
module.exports = async (client, message) => {
    if (!message.guild || message.author.bot) return;

    // جلب بيانات الإيموجي للقناة
    const emojiChannels = await db.get(`emojiData_${message.guild.id}_${message.channel.id}`);
    if (emojiChannels) {
        const { emojis, imgline } = emojiChannels;
        if (emojis && emojis.length > 0) {
            emojis.forEach(emoji => message.react(emoji).catch(console.error));
        }
        if (imgline) {
            message.channel.send(imgline).catch(console.error);
        }
    }

    // معالجة الأوامر
    let args;
    const mentionRegex = new RegExp(`^<@!?${client.user.id}>( |)$`);

    if (mentionRegex.test(message.content)) {
        args = message.content.replace(mentionRegex, '').trim().split(/\s+/);
    } else if (message.content.startsWith(config.prefix)) {
        args = message.content.slice(config.prefix.length).trim().split(/\s+/);
    } else {
        const commandWithoutPrefix = message.content.split(" ")[0].toLowerCase();

        // قائمة الأوامر اللي تشتغل من غير prefix
        const prefixlessCommands = ["افراج", "سجن", "عفو", "صوره", "صور", "صورة", "ألعاب", "لعب", "العاب"];

        if (prefixlessCommands.includes(commandWithoutPrefix)) {
            args = message.content.split(/ +/);
        } else {
            return; // مش أمر → تجاهل
        }
    }

    const commandName = args.shift().toLowerCase();
    const command = client.commands.get(commandName) || client.commands.find(cmd => cmd.aliases && cmd.aliases.includes(commandName));

    if (!command) return;

    // ✅ تحقق من الصلاحيات قبل التنفيذ
    // member permissions
    if (command.memberPermissions && !message.member.permissions.has(command.memberPermissions)) {
        return message.reply(`❌ You need \`${command.memberPermissions.join(", ")}\` permission(s) to use this command.`);
    }

    // bot permissions
    if (command.botPermissions && !message.guild.members.me.permissions.has(command.botPermissions)) {
        return message.reply(`❌ I need \`${command.botPermissions.join(", ")}\` permission(s) to run this command.`);
    }

    // owner only
    if (command.ownerOnly && !config.owners.includes(message.author.id)) {
        return message.reply(`❌ This command can only be used by bot owners.`);
    }

    try {
        await command.run(client, message, args, db);
    } catch (error) {
        console.error("حدث خطأ أثناء محاولة تنفيذ الأمر:", error);
    }
};
