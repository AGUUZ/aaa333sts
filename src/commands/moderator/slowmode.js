const Command = require("../../Command");

module.exports = new Command({
    name: "slowmode",
    aliases: ["سلومود"],
    description: "Set slowmode for the channel.",
    usage: "{prefix}slowmode <time/off>",
    category: ["moderator"],
    memberPermissions: ["Administrator"],
    botPermissions: ["MuteMembers"],
    ownerOnly: false,
    async run(client, message, args, db) {
        // تحقق من وجود الوسائط
        if (args.length === 0) {
            return message.reply('Please specify a time or "off" to disable slowmode.');
        }

        const timePattern = /(\d+)(s|m|h)/;
        const timeMatch = args[0].match(timePattern);

        if (args[0].toLowerCase() === 'off') {
            return disableSlowmode(message);
        }

        if (!timeMatch) {
            return message.reply('Please specify a valid time format like: "#slowmode 2s" or "#slowmode 1m"');
        }

        const timeValue = parseInt(timeMatch[1]);
        const timeUnit = timeMatch[2];

        const timeInterval = calculateTimeInterval(timeValue, timeUnit);

        try {
            await message.delete();
            await message.channel.setRateLimitPerUser(timeInterval);
            const response = `Slowmode activated for the channel. Time interval: **${timeValue}${timeUnit}**`;
            await message.channel.send(response);
        } catch (error) {
            console.error('An error occurred while enabling slowmode:', error);
            return message.channel.send('An error occurred while enabling slowmode.');
        }
    }
});

function disableSlowmode(message) {
    try {
        message.channel.setRateLimitPerUser(0);
        return message.channel.send('Slowmode has been disabled in this channel.');
    } catch (error) {
        console.error('An error occurred while disabling slowmode:', error);
        return message.channel.send('An error occurred while disabling slowmode.');
    }
}

function calculateTimeInterval(value, unit) {
    switch (unit) {
        case 's':
            return value;
        case 'm':
            return value * 60;
        case 'h':
            return value * 60 * 60;
        default:
            return 0;
    }
}
