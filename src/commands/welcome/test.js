const Command = require("../../Command.js");

module.exports = new Command({
    name: "test",
    description: "تحديد رساله الترحيب",
    aliases: [],
    usage: `{prefix}message [message welcome]`,
    category: ["welcome"],
    memberPermissions: ["MuteMembers"],
    botPermissions: ["MuteMembers"],
    ownerOnly: true,
    async run(client, message, db) {

        client.emit("guildMemberAdd", message.member);


    }
})