const Discord = require("discord.js");
const Command = require("../../Command.js");
const db = require("quick.db");

module.exports = new Command({
  name: "wordtext",
  description: "Security word text",
  usage: ["wordtext", "wordtext [text]"],
  category: ["security"],
  memberPermissions: ["SendMessages"],
  botPermissions: ["SendMessages"],
  ownerOnly: true,
  async run(client, message, args) {
    const word = args.join(" ").toLowerCase();

    if (word) {
      const filteredWords = db.get(`${message.guild.id}_filteredWords`) || [];

      if (!filteredWords.includes(word)) {
        filteredWords.push(word);

        db.set(`${message.guild.id}_filteredWords`, filteredWords);

        message.reply(`تمت إضافة كلمة مصفاة جديدة: ${word}`);
      } else {
        message.reply(`الكلمة "${word}" موجودة بالفعل في قائمة الكلمات المصفاة.`);
      }
    } else {
      message.reply("الرجاء تحديد الكلمة التي ترغب في إضافتها.");
    }
  },
});
