const Discord = require("discord.js");
const Command = require("../../Command");
module.exports = new Command({
    name: "invites",
    aliases: ["دعوات", "دعوه"],
    description: "Show invite",
    usage: `{prefix}invite`,
    category: ["general"],
    memberPermissions: [""],
    botPermissions: [""],
    ownerOnly: false,
    async run(client, message, args, db) {

        const membersData = await Promise.all(message.guild.members.cache.map(async (member) => {
            const userData = await db.get(`userData_${message.guild.id}_${member.id}`) || { joined: 0, left: 0, inviter: "Unknown" };
            return {
                username: userData.inviter,
                joined: userData.joined,
                left: userData.left,
            };
        }));

        // Aggregate members by inviter
        const aggregatedMembersData = {};
        membersData.forEach(data => {
            if (!aggregatedMembersData[data.username]) {
                aggregatedMembersData[data.username] = { joined: 0, left: 0 };
            }
            aggregatedMembersData[data.username].joined += data.joined;
            aggregatedMembersData[data.username].left += data.left;
        });

        // Convert aggregated data to an array
        const aggregatedMembersArray = Object.entries(aggregatedMembersData).map(([username, data]) => ({ username, ...data }));

        // Filter only the members who have joined
        const joinedMembersData = aggregatedMembersArray.filter(data => data.joined > 0);

        // Check if there is no data
        if (joinedMembersData.length === 0) {
            return message.channel.send("No data available.");
        }

        // Split the data into pages (e.g., 10 members per page)
        const pageSize = 10;
        const pages = [];
        for (let i = 0; i < joinedMembersData.length; i += pageSize) {
            const pageData = joinedMembersData.slice(i, i + pageSize);
            const pageContent = pageData.map(data => `**${data.username}**: Joined - ${data.joined}, Left - ${data.left}`).join('\n');
            pages.push(pageContent);
        }

        // Display pages using buttons
        let currentPage = 0;

        const row = new Discord.ActionRowBuilder()
            .addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId('previousButton')
                    .setLabel('Previous')
                    .setStyle(2),  // Use valid style (2 for primary, 3 for secondary, etc.)
                new Discord.ButtonBuilder()
                    .setCustomId('nextButton')
                    .setLabel('Next')
                    .setStyle(2),  // Use valid style (2 for primary, 3 for secondary, etc.)
            );

        const messageOptions = {
            components: [row],
        };

        const msg = await message.reply({ content: `**Member Join Information (Page ${currentPage + 1}/${pages.length}):**\n${pages[currentPage]}`, components: [row], });

        const filter = (interaction) => {
            return interaction.isButton() && (interaction.customId === 'previousButton' || interaction.customId === 'nextButton');
        };

        const collector = msg.createMessageComponentCollector({ filter, time: 30000 });

        collector.on('collect', (interaction) => {
            if (interaction.customId === 'previousButton') {
                currentPage = (currentPage - 1 + pages.length) % pages.length;
            } else {
                currentPage = (currentPage + 1) % pages.length;
            }

            interaction.update(`**Member Join Information (Page ${currentPage + 1}/${pages.length}):**\n${pages[currentPage]}`, messageOptions);
        });

        collector.on('end', () => {
            const disabledRow = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId('previousButton')
                    .setLabel('Previous')
                    .setStyle(2),// Use valid style (2 for primary, 3 for secondary, etc.)
                new Discord.ButtonBuilder()
                    .setCustomId('nextButton')
                    .setLabel('Next')
                    .setStyle(2),  // Use valid style (2 for primary, 3 for secondary, etc.)
            );

            msg.edit({ components: [disabledRow] });
        });

    }
})