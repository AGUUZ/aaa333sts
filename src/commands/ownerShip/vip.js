const { EmbedBuilder, ActionRowBuilder, ButtonBuilder } = require("discord.js")
const Command = require("../../Command");

module.exports = new Command({
  name: "vip",
  aliases: [],
  description: "Edit [restart / name / avatar / stats]",
  usage: `{prefix}vip`,
  category: ["ownerShip"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: true,
  async run(client, message, args, db) {


    // Function to update the embed message
    const updateEmbed = async () => {
      const setting = new EmbedBuilder()
        .setColor("DarkButNotBlack")
        .setTitle("Vip")
        .setDescription("Commands Owner bot");

      // Update the message with the new embed
      await msg.edit({ embeds: [setting] });
    };

    const setting = new EmbedBuilder()
      .setColor("DarkButNotBlack")
      .setTitle("Vip")
      .setDescription("Commands Owner bot");

    const row1 = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId("Restar")
          .setLabel("Restar Bot")
          .setStyle(2)
      )
      .addComponents(
        new ButtonBuilder()
          .setCustomId("avatar")
          .setLabel("Set avatar")
          .setStyle(2)
      )
      .addComponents(
        new ButtonBuilder()
          .setCustomId("name")
          .setLabel("Set Name")
          .setStyle(2)
      )
    const row2 = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId("Stats")
          .setLabel("Set Stats")
          .setStyle(2)
      )

    const msg = await message.channel.send({
      embeds: [setting],
      components: [row1, row2]
    });

    const collector = msg.createMessageComponentCollector({
      time: 60000
    });

    collector.on('collect', async (interaction) => {

      if (interaction.customId == "Stats") {

        interaction.reply("playing ? | streaming ? | listening ? | watching ? | competing ?");

        const filter = m => m.author.id === interaction.user.id;
        const collector = interaction.channel.createMessageCollector({ filter, time: 60000 });

        collector.on("collect", async (i) => {
          await i.delete().catch(console.error); // حذف رسالة العضو

          const allowedActivities = {
            'playing': 0,
            'streaming': 1,
            'listening': 2,
            'watching': 3,
            'competing': 5
          };

          const status = i.content.toLowerCase().split(" ");
          if (!status) return interaction.channel.send({ content: 'الرجاء ادخال نوع الحالة واسمها.' });

          const activity = status.shift().toLowerCase();
          const name = status.join(" ");

          if (!Object.keys(allowedActivities).includes(activity)) return interaction.channel.send({ content: `الرجاء اختيار حالة صحيحة: ${Object.keys(allowedActivities).join(', ')}.` }).then(m => setTimeout(() => m.delete(), 3000));

          if (!name) return interaction.channel.send({ content: 'الرجاء ادخل إسم الحالة بعد نوعها\nمثل: `playing hello world`' }).then(m => setTimeout(() => m.delete(), 3000));

          client.user.setActivity(name, { type: allowedActivities[activity], url: "https://www.twitch.tv/#$" });
          // إنهاء جمع الرسائل
          collector.stop();
          await interaction.editReply({ content: `تم تحديث حالة البوت إلى ${activity} ${name}.`, ephemeral: true });
        })
      }

      // Restart the bot
      if (interaction.customId == "Restar") {
        try {
          await interaction.deferReply();
          await interaction.editReply("Restarting bot...");
          await client.destroy();
          await client.login(token);
          await interaction.editReply("Bot has been restarted.");
        } catch (e) {
          await interaction.editReply(`ERROR: ${e.message}`);
        }
        await updateEmbed();
        collector.stop();
      }


      // Set the bot's avatar
      if (interaction.customId == "avatar") {
        try {
          if (!interaction.replied) {
            await interaction.deferReply();
          }
          await interaction.editReply("Please send the new avatar as a URL or image file.");
          // Wait for the user to respond with an image
          const filter = (m) => m.author.id === interaction.user.id && (m.attachments.size > 0 || /^https?:\/\/\S+\.\S+/.test(m.content));
          const response = await interaction.channel.awaitMessages({ filter, max: 1, time: 60000 });
          if (response.size === 0) {
            return interaction.editReply("No response received, avatar not updated.");
          }
          const url = response.first().attachments.size > 0 ? response.first().attachments.first().url : response.first().content;
          await client.user.setAvatar(url);
          await interaction.editReply("Avatar updated successfully.");
          await response.first().delete(); // Delete the user's message
        } catch (e) {
          await interaction.editReply(`ERROR: ${e.message}`);
        }
        await updateEmbed();
        collector.stop();
      }

      // Set the bot's name
      if (interaction.customId == "name") {
        if (!interaction.replied) {
          await interaction.deferReply();
        }
        try {
          await interaction.editReply("Please enter the new name for the bot.");
          // Wait for the user to respond with the new name
          const filter = (m) => m.author.id === interaction.user.id;
          const response = await interaction.channel.awaitMessages({ filter, max: 1, time: 60000 });
          if (response.size === 0) {
            return interaction.editReply("No response received, name not updated.");
          }
          const newName = response.first().content;
          await client.user.setUsername(newName);
          await interaction.editReply(`Bot name updated to ${newName} successfully.`);
        } catch (e) {
          await interaction.editReply(`ERROR: ${e.message}`);
        }
        await updateEmbed();
        collector.stop();
      }

    })

  }
})