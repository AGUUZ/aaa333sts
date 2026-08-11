const Discord = require("discord.js"); 
const Command = require("../../Command.js");
module.exports = new Command({
    name: "wordlist",
    description: "Security word text",
    usage: ["wordlist", "wordlist []"],
    category: ["security"],
   memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
    ownerOnly: true,
    async run(client, message, args, db) {
        const filteredWords = await db.get(`${message.guild.id}_filteredWords`) || [];

        if (filteredWords.length === 0) {
            return message.reply("لا توجد كلمات مصفاة مسجلة حاليًا.");
        }

        const wordsPerPage = 10;
        const totalPages = Math.ceil(filteredWords.length / wordsPerPage);

        let page = 1;
        if (args[0] && !isNaN(args[0])) {
            page = parseInt(args[0]);
            if (page < 1) page = 1;
            if (page > totalPages) page = totalPages;
        }

        const startIndex = (page - 1) * wordsPerPage;
        const endIndex = Math.min(startIndex + wordsPerPage, filteredWords.length);
        const wordsToShow = filteredWords.slice(startIndex, endIndex);

        const embed = new Discord.EmbedBuilder()
            .setTitle(`الكلمات الممنوعه`)
            .setFooter({ text: `${page}/${totalPages}` })
            .setColor("#3498db");

        wordsToShow.forEach(item => {
            embed.addFields({ name: `كلمة: ${item.word}`, value: `أضيفت بواسطة: ${item.addedBy}`, inline: true });
        });

        message.reply({ embeds: [embed] });
    }
})