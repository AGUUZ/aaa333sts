const Command = require("../../Command");
const Discord = require("discord.js");

module.exports = new Command({
    name: "nickname",
    aliases: ["اسم"],
    description: "Set or reset a user's nickname.",
    usage: `{prefix}nickname <mention/userID> [newNickname]`,
    category: ["moderator"],
    memberPermissions: ["ManageNicknames"],
    botPermissions: ["Administrator"],
    ownerOnly: false,
    async run(client, message, args, db) {
        try {
            if (message.reference) {
                return message.channel.send(`🙄 **I can't find this member**`);
            }

            let user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
            if (!user) return message.channel.send("Please provide a user mention or id");

            if (user.roles.highest.position >= message.member.roles.highest.position) {
                return message.channel.send(`**You can't nickname this user.**`);
            }

            let newNickname = args.slice(1).join(" ");

            if (!newNickname) {
                await user.setNickname("").then(() => {
                    message.channel.send(`✅ - ${user.user.username}'s nickname has been reset.`);
                }).catch(error => {
                    message.channel.send(`❌ Unable to reset nickname.`);
                });
            } else {
                await user.setNickname(newNickname).then(() => {
                    message.channel.send(`✅ - Changed nickname of ${user.user.username} to \`${newNickname}\`.`);
                }).catch(error => {
                    message.channel.send(`❌ Unable to change nickname. Make sure I have the necessary permissions.`);
                });
            }
        } catch (error) {
            console.error("Error in nickname command:", error);
            message.channel.send("❌ An error occurred while processing the command.");
        }
    }
});
