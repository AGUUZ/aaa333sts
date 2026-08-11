const { EmbedBuilder, GuildMember } = require("discord.js");
const { QuickDB } = require("quick.db");
const db = new QuickDB();
module.exports = async (client, guild) => {

    setTimeout(async () => {
        const serverData = await db.get(`servers`);
       if (serverData) {
            // تم العثور على معلومات الخادم في قاعدة البيانات
            console.log("تم العثور على معلومات الخادم في قاعدة البيانات:", serverData);
        } else {
            // لم يتم العثور على معلومات الخادم في قاعدة البيانات
            console.log("لم يتم العثور على معلومات الخادم في قاعدة البيانات:", guild.id);
        }
    
        const logs = await guild.fetchAuditLogs({
            limit: 1,
        });
        const log = logs.entries.first();
    
        if (log) {
            if (log.action == "guildCreate") {
                // حفظ معرف الخادم في قاعدة البيانات إذا لم يكن موجودًا بالفعل
                if (!serverData) {
                    await db.set(`servers`, { id: guild.id, name: guild.name });
                    console.log("تم حفظ معلومات الخادم في قاعدة البيانات:", guild.id);
                }
            } else if (log.action == "guildDelete") {
                // عدم حذف معرف الخادم من قاعدة البيانات
            }
        }
    }, 20000); // 20 ثانية
    
}