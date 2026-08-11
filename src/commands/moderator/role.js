const Command = require("../../Command");
const Discord = require("discord.js");

module.exports = new Command({
    name: "role", // تغيير اسم الأمر هنا
    aliases: ["رول"],
    description: "Manage roles for users in the server.",
    usage: `{prefix}role <mention/userID> <roleMention/roleName>`,
    category: ["moderator"],
    memberPermissions: ["ManageRoles"],
    botPermissions: ["ManageRoles"],
    ownerOnly: false,
    async run(client, message, args, db) {
        console.log("role command invoked"); // سجل عند استدعاء الأمر
        console.log(`Arguments received: ${args}`); // سجل المدخلات المرسلة

        // التأكد من وجود المدخلات
        if (args.length < 2) {
            return message.reply("Please provide a user mention/ID and a role mention/ID or role name.");
        }

        const mention = args[0];
        const roleArg = args[1];

        // البحث عن المستخدم
        const user = message.mentions.members.first() || message.guild.members.cache.get(mention);
        if (!user) {
            console.log("Invalid user"); // سجل عند عدم وجود مستخدم
            return message.reply("Please provide a valid user mention/ID.");
        }

        // البحث عن الرتبة
        const role = message.guild.roles.cache.find(r => r.name.toLowerCase() === roleArg.toLowerCase() || r.id === roleArg);
        if (!role) {
            console.log("Invalid role"); // سجل عند عدم وجود رتبة
            return message.reply("Please provide a valid role mention/ID or role name.");
        }

        try {
            // إضافة أو إزالة الرتبة
            if (user.roles.cache.has(role.id)) {
                await user.roles.remove(role);
                message.reply(`✅Changed roles for ${user.displayName} - \`${role.name}\``);
            } else {
                await user.roles.add(role);
                message.reply(`✅Changed roles for ${user.displayName} + \`${role.name}\``);
            }
        } catch (error) {
            console.error("Error while managing role:", error); // سجل الأخطاء في الكونسول
            message.channel.send(`An error occurred: ${error.message}`);
        }
    },
});
