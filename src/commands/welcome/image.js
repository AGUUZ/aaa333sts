const Command = require("../../Command.js");

module.exports = new Command({
    name: "image",
    aliases: ["img"],
    description: 'Update welcome image settings.',
    usage: `{prefix}image <setting> <value>`,
    category: ["admin"],
    memberPermissions: [],
    botPermissions: ["Administrator"],
    ownerOnly: true,
    async run(client, message, args, db) {
        if (!args[0]) {
            return message.reply("Please provide a setting name.");
        }

        if (!args[1]) {
            return message.reply("Please provide a value for the setting.");
        }

        const arr = parseInt(args[1]);

        if (args[0] == "ksize") {
            await updateSetting(db, message.guild.id, "welcomeImageksizeimage", arr);
            const data = await generateSettingsData(db, message.guild.id);
            message.channel.send(data);
            client.emit("guildMemberAdd", message.member);

        } else if (args[0] == "left") {
            await updateSetting(db, message.guild.id, "welcomeImageleftright", arr);
            const data = await generateSettingsData(db, message.guild.id);
            message.channel.send(data);
            client.emit("guildMemberAdd", message.member);

        } else if (args[0] == "nameleft") {
            await updateSetting(db, message.guild.id, "welcomeImagenameleftright04", arr);
            const data = await generateSettingsData(db, message.guild.id);
            message.channel.send(data);
            client.emit("guildMemberAdd", message.member);

        } else if (args[0] == "namedown") {
            await updateSetting(db, message.guild.id, "welcomeImagenamupdown14", arr);
            const data = await generateSettingsData(db, message.guild.id);
            message.channel.send(data);
            client.emit("guildMemberAdd", message.member);

        } else if (args[0] == "textcolor") {
            const textColorRegex = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$|^([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/i;
            if (!textColorRegex.test(args[1])) {
                return message.channel.send('Please enter a valid color code.');
            }
            await updateSetting(db, message.guild.id, "welcometextcolor", args[1]);
            message.channel.send(`Text color set to: ${args[1]}`);
            const data = await generateSettingsData(db, message.guild.id);
            message.channel.send(data);
            client.emit("guildMemberAdd", message.member);

        } else if (args[0] == "textsize") { // إضافة شرط جديد لحجم الخط
            const fontSize = parseInt(args[1]);
            if (isNaN(fontSize) || fontSize <= 0) {
                return message.reply("Please provide a valid font size (greater than 0).");
            }
            await updateSetting(db, message.guild.id, "welcometextsize", fontSize);
            const data = await generateSettingsData(db, message.guild.id);
            message.channel.send(data);
            client.emit("guildMemberAdd", message.member);

        } else if (args[0] == "upkdown") {
            await updateSetting(db, message.guild.id, "welcomeImageupkdown", arr);
            const data = await generateSettingsData(db, message.guild.id);
            message.channel.send(data);
            client.emit("guildMemberAdd", message.member);
        }
    }
});

async function updateSetting(db, guildId, settingKey, value) {
    if (value !== undefined && value !== null) {
        await db.set(`${settingKey}_${guildId}`, value);
    }
}

async function generateSettingsData(db, guildId) {
    const settings = [
        "welcomeImageleftright",
        "welcomeImageupkdown",
        "welcomeImageksizeimage",
        "welcomeImagenameleftright04",
        "welcomeImagenamupdown14",
        "welcometextsize",
        "welcometextcolor"
    ];

    const data = await Promise.all(settings.map(async (setting) => {
        const value = await db.get(`${setting}_${guildId}`) || getDefaultSettingValue(setting);
        return `${setting}: ${value}`;
    }));

    return data.join("\n");
}

function getDefaultSettingValue(setting) {
    const defaultValues = {
        welcomeImageleftright: 100,
        welcomeImageupkdown: 288,
        welcomeImageksizeimage: 200,
        welcomeImagenameleftright04: 300,
        welcomeImagenamupdown14: 150,
        welcometextsize: 20, // الحجم الافتراضي
        welcometextcolor: "#ffffff"
    };

    return defaultValues[setting];
}
