const Discord = require("discord.js");
const Command = require("../../Command.js");
module.exports = new Command({
    name: "wordremove",
    description: "Security word text",
    usage: ["wordremove", "wordremove [text]"],
    category: ["security"],
    memberPermissions: ["administrator"],
    botPermissions: ["administrator"],
    ownerOnly: true,
    async run(client, message, args, db) {
        const word = args.join(" ").toLowerCase();

        if (word) {
            const filteredWords = await db.get(`${message.guild.id}_filteredWords`) || [];

            if (filteredWords.includes(word)) {
                const updatedWords = filteredWords.filter(w => w !== word);

                await db.set(`${message.guild.id}_filteredWords`, updatedWords);

                message.reply(`تم حذف كلمة مصفاة: ${word}`);
            } else {
                message.reply(`الكلمة ${word} غير موجودة في قاعدة البيانات.`);
            }
        } else {
            message.reply("الرجاء تحديد الكلمة التي ترغب في حذفها.");
        }
    },
});