const Command = require("../../Command");
module.exports = new Command({
  name: "show-bot",
  aliases: ["bots"],
  description: "اظهار بوتات السيرفر",
  usage: `{prefix}bots`,
  category: ["admin"],
  memberPermissions: ["ManageRoles"],
  botPermissions: ["ManageRoles"],
  ownerOnly: true,
  async run(client, message, args, db) {



    var list_all = [];
    message.guild.members.cache.forEach(bb => {
      if (!bb.user.bot) return;
      list_all.push(`<@${bb.user.id}>`);
    });

    message.reply({ content: `${list_all.join(" , ")}`, allowedMentions: { repliedUser: false, parse: [] } });
  }
})