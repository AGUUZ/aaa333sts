const Command = require("../../Command");
module.exports = new Command({
    name: "check",
    aliases: [],
    description: "اظهار يلي موجودين ب الرتبه",
    usage: `{prefix}check`,
    category: ["admin"],
    memberPermissions: ["ManageRoles"],
    botPermissions: ["ManageRoles"],
    ownerOnly: true,
    async run(client, message , db) {

        const args = message.content.split(" ").slice(1).join(' ');
        if (!args) {
            message.reply(`Add Role ID,@role`)
        }
        const role = message.mentions.roles.first() || message.guild.roles.cache.get(args) || message.guild.roles.cache.find(r => r.name == args);
        if (!role) return
        var members = role.members.map(m => `<@!${m.user.id}> - **${m.user.tag}**`);
        message.channel.send(`Member Number \`${members.length}\``)
        await message.channel.send(members.length ? `${members.join("\n")}` : "> **No one has this role**", { split: true });
    }
})