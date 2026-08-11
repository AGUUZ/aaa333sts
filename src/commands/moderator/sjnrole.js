const Command = require("../../Command");

module.exports = new Command({
    name: "sjnrole",
    aliases: [],
    description: "Set jail role for users.",
    usage: "{prefix}sjnrole <role>",
    category: ["moderator"],
    memberPermissions: ["Administrator"],
    botPermissions: ["MuteMembers"],
    ownerOnly: false,
    async run(client, message, args, db) {
        const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);

        if (!role) return message.reply("❌ You must mention the role/id.");
        if (role.managed || role.name === "@everyone") return message.reply("❌ You cannot use this role.");
        if (role.position >= message.guild.members.me.roles.highest.position) return message.reply("❌ The role position must be lower than mine.");
        if (role.position >= message.member.roles.highest.position) return message.reply("❌ The role position must be lower than yours.");

        const oldRoleId = await db.get(`jailRole_${message.guild.id}`);

        if (oldRoleId) {
            message.guild.members.cache.filter(m => m.roles.cache.get(oldRoleId)).forEach(m => {
                m.roles.remove(oldRoleId);
                m.roles.add(role.id);
            });
        }

        await db.set(`jailRole_${message.guild.id}`, role.id);

        message.reply(`✅ Changed the jail role to ${role}.`);
    }
});
