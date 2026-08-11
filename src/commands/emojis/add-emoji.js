const { parseEmoji } = require('discord.js');
const { parse } = require("twemoji-parser");
const Command = require("../../Command");
module.exports = new Command({
  name: "add-emoji",
  aliases: ["addemoji"],
  description: "Add emoji to the server",
  usage: `{prefix}add-emoji [emoji1] [emoji2] ...`,
  category: ["admin"],
  memberPermissions: ["ManagerServer"],
  botPermissions: ["ManagerServer"],
  ownerOnly: true,
  async run(client, message, args, db) {

    const emojisToAdd = args; // استخدم جميع الإيموجيات المقدمة
    let totalAdded = 0; // تتبع إجمالي الإيموجيات المضافة
    const emojis = [];

    if (emojisToAdd.length === 0) {
      return message.reply(`Please provide at least one emoji.`);
    }

    const replyMessage = await message.reply(`Adding emoji(s)... Total added: ${totalAdded}/${emojisToAdd.length}`);

    for (const emoji of emojisToAdd) {
      if (!emoji) {
        continue;
      }

      try {
        let name = emoji.replace(/[^a-zA-Z0-9]/g, '');
        name = name || "give_name";

        if (emoji.startsWith("https://cdn.discordapp.com")) {
          const createdEmoji = await message.guild.emojis.create({ attachment: emoji, name });
          emojis.push(createdEmoji.name);
        } else {
          const customEmoji = parseEmoji(emoji);

          if (customEmoji.id) {
            const link = `https://cdn.discordapp.com/emojis/${customEmoji.id}.${customEmoji.animated ? "gif" : "png"}`;
            const createdEmoji = await message.guild.emojis.create({ attachment: link, name });
            emojis.push(createdEmoji.name);
          } else {
            const foundEmoji = parse(emoji, { assetType: "png" });
            if (foundEmoji.length === 0) {
              continue;
            }

            const createdEmoji = await message.guild.emojis.create({
              attachment: foundEmoji[0].url,
              name
            });
            emojis.push(foundEmoji[0].text);
          }
        }

        totalAdded++;
        await replyMessage.edit(`Adding emoji(s)... Total added: ${totalAdded}/${emojisToAdd.length}`);
        await new Promise(resolve => setTimeout(resolve, 20000)); // انتظر 20 ثانية قبل إضافة الإيموجي التالي
      } catch (e) {
        if (String(e).includes("DiscordAPIError: Maximum number of emojis reached (50)")) {
          return message.reply("Maximum emoji count reached for this server!");
        }
      }
    }

    replyMessage.edit(`Emoji(s) has been added! | Total added: ${totalAdded}/${emojisToAdd.length} | Name(s): ${emojis.join(', ')}`);
  }
})