const Discord = require("discord.js")
const path = require("path")
// Event: interactionCreate = help
module.exports = async (client, interaction) => {

  if (interaction.customId === "musiclist") {
    const imagePath = path.join(__dirname, "../../assets/special.png");
    const attachment = new Discord.AttachmentBuilder(imagePath);
    interaction.reply({ files: [attachment], ephemeral: true });
  }

  //stats bot
  const activity = client.presence?.activities[0];
  if (interaction.customId === "playing") {

    client.user.setPresence({ activities: [{ name: activity.name, type: "PLAYING" }] });
    interaction.reply({
      content: "Updated the bot status",
      ephemeral: true
    });
  }

  if (interaction.customId === "strem") {
    client.user.setPresence({ activities: [{ name: activity.name, type: "STREAMING", url: "https://www.twitch.tv/vice-stor" }] })
    interaction.reply({
      content: "Updated the bot status",
      ephemeral: true
    });
  }

  if (interaction.customId === "lisin") {
    client.user.setPresence({ activities: [{ name: activity.name, type: "LISTENING" }] })
    interaction.reply({
      content: "Updated the bot status",
      ephemeral: true
    });
  }

  if (interaction.customId === "watc") {
    client.user.setPresence({ activities: [{ name: activity.name, type: "WATCHING" }] })
    interaction.reply({
      content: "> **Updated the bot status**",
      ephemeral: true
    });

  }
}