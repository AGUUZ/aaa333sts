const Command = require("../../Command.js");
const fs = require('fs');

module.exports = new Command({
    name: "removerole",
    aliases: [],
    description: "",
    usage: ["removerole"],
    category: ["security"],
    memberPermissions: ["administrator"],
    botPermissions: ["administrator"],
    ownerOnly: true,
    async run(client, message, args, db) {
        const adminPermission = "Administrator"; // ADMINISTRATOR
        const guild = message.guild;

        const rolesWithAdminPermission = guild.roles.cache.filter(role => role.permissions.has(adminPermission));

        if (!rolesWithAdminPermission.size) {
            return message.channel.send(`لم يتم العثور على أي رتبة تحتوي على صلاحية ${adminPermission} في السيرفر.`);
        }

        const removedMembers = [];
        const untouchedMembers = [];

        // جمع بيانات الأعضاء
        const promises = rolesWithAdminPermission.map(async adminRole => {
            const membersWithAdminRole = guild.members.cache.filter(member => member.roles.cache.has(adminRole.id));

            for (const member of membersWithAdminRole.values()) {
                if (member.id === client.user.id) {
                    continue;
                }

                try {
                    await member.roles.remove(adminRole);

                    const removedRoleData = {
                        name: adminRole.name,
                        id: adminRole.id,
                    };

                    const memberData = `${member.user.displayName} (${member.id}) removedRole: ${JSON.stringify(removedRoleData)}`;
                    removedMembers.push(memberData);
                } catch (error) {
                    const memberData = `${member.user.displayName} (${member.id})`;
                    untouchedMembers.push(memberData);
                }
            }
        });

        Promise.all(promises).then(async () => {
            const combinedData = `انسحب الرتب:\n${removedMembers.join('\n')}\n\nلا يمكنني سحب الرتب  من:\n${untouchedMembers.join('\n')}`;

            const filename = 'combinedMembersData.txt';
            fs.writeFileSync(filename, combinedData);

            message.reply(`تم فحص الأعضاء الذين لديهم صلاحية ${adminPermission} وإرسال ملف الأعضاء إلى صاحب السيرفر في الخاص.`);

            const owner = await message.guild.fetchOwner(message.guild.ownerId);
            owner.send({
                files: [{
                    attachment: filename,
                    name: 'combinedMembersData.txt',
                }],
            }).then(() => {
                // حذف الملف بعد الإرسال بنجاح
                fs.unlinkSync(filename);
            }).catch(error => {});
        });
    }
});