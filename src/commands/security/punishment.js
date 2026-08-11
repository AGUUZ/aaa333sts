const Command = require("../../Command.js");
module.exports = new Command({
  name: "punishment",
  aliases: ["push", "Punish"],
  description: "Change the punishment type of the server",
  usage: ["punishment [kick/ban/removerole]"],
  category: ["security"],
  memberPermissions: ["administrator"],
  botPermissions: ["administrator"],
  ownerOnly: true,
  async run(client, message, args, db) {

    try {
      if (!args[0]) return message.reply("**اختر نوع العقوبة** \`removerole\` أو \`ban\` أو \`kick\`");

      let data = await db.get(`guild_${message.guild.id}`) || {};
      if (args[0] === "kick" || args[0] === "ban" || args[0] === "removerole") {
        data.punishment = args[0];
        db.set(`guild_${message.guild.id}`, data);

        message.reply(`:white_check_mark: - **تم تغيير نوع العقوبة بنجاح إلى** **${data.punishment}** `);
      } else {
        return message.reply(`:x: - **خطأ في نوع العقوبة** [\`kick\`,\`ban\`,\`removerole\`] `);
      }
    } catch (error) {
      console.error('خطأ في أمر punishment:', error);
      message.reply('حدث خطأ في أمر punishment.');
    }
  }
});