const Discord = require('discord.js');
const fs = require("fs");
const mongoose = require("mongoose");
const config = require("./config");

const client = new Discord.Client({
    intents: new Discord.IntentsBitField(65535),
    presence: {
        activities: [{ name: "Brando ,,", type: Discord.ActivityType.Playing }]
    }
});

client.commands = new Discord.Collection();
client.prefix = config.prefix;
client.config = config;
client.serverIconsMap = new Map();
client.vanityURLsMap = new Map();

// MongoDB Connection
mongoose.connect(config.mongodb, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log("✅ Connected to MongoDB");
}).catch(err => {
    console.error("❌ MongoDB connection error:", err);
});

// Mongoose Model for AutoReplies
const autoReplySchema = new mongoose.Schema({
    keyword: { type: String, required: true, unique: true },
    reply: { type: String, required: true }
});
const AutoReply = mongoose.model('AutoReply', autoReplySchema);

// Events Loader
fs.readdir(`${__dirname}/src/events/`, (err, folders) => {
    if (err) return console.error(err);

    folders.forEach(folder => {
        if (folder.includes('.')) return;

        fs.readdir(`${__dirname}/src/events/${folder}`, (err, files) => {
            if (err) return console.error(err);

            files.forEach(file => {
                if (!file.endsWith('.js')) return;

                let eventName = file.split('.')[0];
                let eventPath = `${__dirname}/src/events/${folder}/${file}`;

                try {
                    let event = require(eventPath);
                    client.on(eventName === "spam" ? "messageCreate" : eventName, event.bind(null, client));
                    config.log(`✅ ${folder}/${eventName} ready`);
                } catch (error) {
                    console.error(`❌ Error loading event ${eventName}: ${error}`);
                }
            });
        });
    });
});

// Commands Loader
function onCommandUpdate(folder, file) {
    delete require.cache[require.resolve(`./src/commands/${folder}/${file}`)];
    const command = require(`./src/commands/${folder}/${file}`);
    client.commands.set(command.name, { ...command, type: folder });
}
fs.readdir(`./src/commands`, (err, folders) => {
    if (err) throw err;
    folders.filter(f => !f.includes(".")).forEach((folder) => {
        fs.readdir(`./src/commands/${folder}`, (err, files) => {
            if (err) throw err;
            files.filter(f => f.endsWith(".js")).forEach((file) => {
                fs.watch(`./src/commands/${folder}/${file}`, (eventType, filename) => {
                    if (eventType === 'change') {
                        onCommandUpdate(folder, file);
                    }
                });
                const command = require(`./src/commands/${folder}/${file}`);
                client.commands.set(command.name, { ...command, type: folder });
            });
        });
    });
});

// Sticker/Line Handling
client.on('messageCreate', message => {
    if (message.channel.id === "1077824999907409972" && !message.author.bot) {
        message.channel.send({
            files: [new Discord.AttachmentBuilder("./src/assets/line.png")]
        });
        message.react('<:PandaPanky1174769090427105371:1221438219044786226>');
        message.react("<:heart:1134616808935145482>");
    } else if (message.content == "-خط") {
        message.channel.send({
            files: [new Discord.AttachmentBuilder("./src/assets/line.png")]
        });
        message.delete();
    }
});

// AutoReply Handler (MongoDB)
client.on("messageCreate", async message => {
    try {
        const messageContent = message.content.toLowerCase();
        const autoReply = await AutoReply.findOne({ keyword: messageContent });
        if (autoReply) {
            message.channel.send(autoReply.reply);
        }
    } catch (error) {
        console.error("❌ Error fetching auto-reply:", error);
    }
});

// 🔹 Auto Clear Channel Every 10 Minutes + Send Image
const targetChannelId = "1013502897725653145"; // حط ايدي الشات اللي عايز تنظفه
const imagePath = "./src/assets/clean.png"; // حط مسار الصورة اللي عايزها تتبعت

setInterval(async () => {
    try {
        const channel = client.channels.cache.get(targetChannelId);
        if (!channel || !channel.isTextBased()) return;

        // Fetch & delete all messages
        let fetched;
        do {
            fetched = await channel.messages.fetch({ limit: 100 });
            if (fetched.size > 0) {
                await channel.bulkDelete(fetched, true).catch(() => { });
            }
        } while (fetched.size >= 2);

        // Send image after clearing
        await channel.send({
            files: [new Discord.AttachmentBuilder(imagePath)]
        });

        console.log(`✅ Cleared & sent image in ${channel.id}`);
    } catch (err) {
        console.error("❌ Error while clearing channel:", err);
    }
}, 15 * 60 * 1000); // كل 10 دقايق

// Crash Protection
client.on('error', error => console.log(error));
client.on('warn', info => console.log(info));
process.on('unhandledRejection', (reason, p) => {
    console.log(reason.stack ? reason.stack : reason);
});
process.on("uncaughtException", (err, origin) => {
    console.log(err.stack ? err.stack : err);
});
process.on('uncaughtExceptionMonitor', (err, origin) => {
    console.log(err.stack ? err.stack : err);
});

client.on("disconnecting", () => console.log("Bot is disconnecting...", "warn"))
    .on("reconnecting", () => console.log("Bot reconnecting...", "log"))
    .on("error", (e) => console.log(e, "error"))
    .on("warn", (info) => console.log(info, "warn"));

// Login
client.login(config.token);

module.exports = client;
