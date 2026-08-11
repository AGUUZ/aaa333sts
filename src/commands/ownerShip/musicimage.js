const Command = require("../../Command");
const Discord = require("discord.js");
const path = require("path");
module.exports = new Command({
    name: 'music',
    aliases: ["ميوزك"],
    description: "music send",
    usage: `{prefix}music`,
    category: ["ownerShip"],
    memberPermissions: [""],
    botPermissions: [""],
    ownerOnly: true,
    async run(client, message, args, db) {
        if (!client.config.owners.includes(message.author.id)) return;
        const imagePath = path.join(__dirname, "../../assets/musicp.png");
        const attachment = new Discord.AttachmentBuilder(imagePath);
        const button = new Discord.ButtonBuilder()
            .setStyle(2)
            .setLabel('ℹ')
            .setCustomId('musiclist');

        message.channel.send({ files: [attachment], components: [new Discord.ActionRowBuilder().addComponents(button)] });
        message.delete()




    }
})