const Command = require("../../Command");

module.exports = new Command({
    name: "setimage",
    aliases: [],
    description: "Set the role for adding an image.",
    usage: "{prefix}setimage <role>",
    category: ["ownerShip"],
    memberPermissions: ["Administrator"],
    botPermissions: ["Administrator"],
    ownerOnly: true,
    async run(client, message, args, db) {
        const imagerole = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);

        if (!imagerole) {
            return message.channel.send("Please mention a role or provide a role ID.");
        }

        await db.set(`role_${message.guild.id}_image`, imagerole.id); // Save role ID to the database
        return message.channel.send(`:white_check_mark: Role has been set successfully: ${imagerole}`);
    }
});
