const Command = require("../../Command");

module.exports = new Command({
    name: "sethere",
    aliases: [],
    description: "Set the role for automatic deletion.",
    usage: "{prefix}sethere <role>",
    category: ["ownerShip"],
    memberPermissions: ["Administrator"],
    botPermissions: ["Administrator"],
    ownerOnly: true,
    async run(client, message, args, db) {
        const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);

        if (!role) {
            return message.channel.send("Please mention a role or provide a role ID.");
        }

        await db.set(`role_${message.guild.id}_here`, role.id); // Save role ID to the database
        return message.channel.send(`Role has been set successfully: ${role}`);
    }
});
