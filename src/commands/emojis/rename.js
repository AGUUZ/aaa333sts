const Command = require("../../Command");
module.exports = new Command({
    name: "rename",
    aliases: [],
    description: "تعديل اسم الاموجي",
    usage: `{prefix}rename [emoji] <name>`,
    category: ["admin"],
    memberPermissions: ["ManagerServer"],
    botPermissions: ["ManagerServer"],
    ownerOnly: true,
    async run(client, message, db) {

        const args = message.content.split(' ');
        if (args.length !== 3) return message.reply('يرجى استخدام الأمر بتنسيق "#rename :اسم-الأيموجي: اسم-الأيموجي-الجديد".');
        if (!args[0].startsWith(":") || !args[0].endsWith(":")) return message.reply('يرجى تحديد اسم الأيموجي بتنسيق ":اسم-الأيموجي:".');

        const emojiName = args[0].slice(1, -1);
        const newEmojiName = args[2];

        const emoji = message.guild.emojis.cache.find(emoji => emoji.name === emojiName);
        if (!emoji) return message.reply('يرجى تحديد أيموجي صالح.');

        await emoji.setName(newEmojiName);
        message.reply(`تم تغيير اسم الأيموجي ${emojiName} إلى ${newEmojiName}.`);

    }
})