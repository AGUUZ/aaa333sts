const { prefix } = require("../../../config.js");
const Command = require("../../Command");

module.exports = new Command({
  name: "blacklist",
  aliases: [],
  description: "بلاك ليست للأوامر العامة",
  usage: `${prefix}blacklist [add/remove> <user]`,
  category: ["ownerShip"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: true,
  async run(client, message, args, db) {
    const [action, userId, ...extraArgs] = args;

    if (!action || !userId) {
      const serverId = message.guild.id;
      const userData = await db.get(`blockedUsers_${serverId}`) || {};

      if (Object.keys(userData).length === 0) {
        return message.channel.send("قائمة الحظر فارغة.");
      }

      const blockedUsers = Object.keys(userData).map(userId => {
        const user = client.users.cache.get(userId);
        return user ? user.tag : userId;
      });

      return message.channel.send(`قائمة الحظر: ${blockedUsers.join(", ")}`);
    }

    const user = message.mentions.users.first() || await client.users.fetch(userId).catch(() => { });
    if (!user) return message.channel.send("Couldn't find this user");

    const serverId = message.guild.id;
    const userData = await db.get(`blockedUsers_${serverId}`) || {};

    switch (action.toLowerCase()) {
      case "add":
        if (!userData[user.id]) {
          const executorId = message.author.id;
          userData[user.id] = { blocked: true, executor: executorId };
          await db.set(`blockedUsers_${serverId}`, userData);
          return message.channel.send(`Successfully added ${user.tag} to the block list`);
        } else {
          return message.channel.send(`${user.tag} is already in the block list`);
        }
      case "remove":
        if (userData[user.id]) {
          delete userData[user.id];
          await db.set(`blockedUsers_${serverId}`, userData);
          return message.channel.send(`Successfully removed ${user.tag} from the block list`);
        } else {
          return message.channel.send(`${user.tag} is not in the block list`);
        }
      default:
        return message.channel.send("Invalid action. Use 'add' or 'remove'");
    }
  }
});
