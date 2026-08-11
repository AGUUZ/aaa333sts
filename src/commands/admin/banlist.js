const Command = require("../../Command");
module.exports = new Command({
  name: "banlist",
  aliases: [],
  description: "اظهار قائمه الباند",
  usage: `{prefix}banlist`,
  category: ["admin"],
  memberPermissions: ["BanMembers"],
  botPermissions: ["BanMembers"],
  ownerOnly: true,
  async run(client, message, args, db) {

    let [userID, ...reason] = message.content.split(/ +/g).slice(1);
    let user = message.mentions.users.first() || await client.users.fetch(userID).catch(() => { });
    message.guild.bans.fetch().then(bans => {
      let userBans = bans.map(user => `**-- ${user.user.tag} , \`${user.user.id}**\nReason: ${user.reason || "No reason"}`);
      if (!userBans.length) return message.channel.send("No bans in this server");

      const MAX_CHARACTERS = 2000;
      const chunks = [];
      let currentChunk = "";

      for (let i = 0; i < userBans.length; i++) {
        const banText = userBans[i];
        if (currentChunk.length + banText.length > MAX_CHARACTERS) {
          chunks.push(currentChunk);
          currentChunk = "";
        }
        currentChunk += banText + ",\n\n";
      }

      if (currentChunk.length > 0) {
        chunks.push(currentChunk);
      }

      message.channel.send(`All Ban ${bans.size}`);

      chunks.forEach(chunk => {
        message.channel.send({ content: chunk });
      });
    });

  }
})