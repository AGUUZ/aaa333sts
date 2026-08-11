const ms = require('ms'); 
const Command = require("../../Command.js");
module.exports = new Command({
    name: "timemute",
    description: "تحديد وقت الميوت للإسبام والروابط",
    usage: ["timemute"],
    category: ["ownerShip"],
    memberPermissions: ["administrator"],
    botPermissions: ["administrator"],
    ownerOnly: true,
    async run(client, message, args, db) {
        let guildData = await db.get(`guild_${message.guild.id}`);

        const time = args[0]; // المدة التي ستمنح للميوت

        if (!time) {
            return message.reply('يرجى توفير تنسيق زمن صحيح (مثل: 10m، 1h، 2d).');
        }

        const muteTime = ms(time);

        if (!muteTime || muteTime <= 0) {
            return message.reply('تنسيق زمن غير صالح. يرجى استخدام تنسيق زمن صحيح (مثل: 10m، 1h، 2d).');
        }

        guildData.timeMute = muteTime;
        await db.set(`guild_${message.guild.id}`, guildData);
        console.log("وقت البيانات", guildData)
    }
});