const { EmbedBuilder, ButtonBuilder, AttachmentBuilder, ActionRowBuilder, ButtonStyle } = require('discord.js');
const { Canvas, resolveImage } = require('canvas-constructor/cairo');
const fetch = require('node-fetch');
const getImageColors = require('get-image-colors');

const Command = require("../../Command");

module.exports = new Command({
  name: "avatar",
  aliases: ["افتار", "a"],
  description: "اظهار الافتار + السيرفر",
  usage: `{prefix}avatar [user,id]`,
  category: ["general"],
  memberPermissions: [""],
  botPermissions: [""],
  ownerOnly: false,
  async run(client, message, args, db) {

    let cha = await db.get(`channel_${message.guild.id}`);
    if (cha && !cha.includes(message.channel.toString())) return;

    let user;
    let userId;

    if (message.mentions.users.size > 0) {
      user = message.mentions.users.first();
      userId = user.id;
    } else if (args[0]) {
      userId = args[0].replace(/[<@!>]/g, '');
    } else {
      user = message.author;
      userId = user.id;
    }

    try {
      const response = await fetch(`https://discord.com/api/v9/users/${userId}`, {
        headers: {
          Authorization: `Bot ${client.token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }

      const userData = await response.json();
      const avatarURL = userData.avatar ? `https://cdn.discordapp.com/avatars/${userData.id}/${userData.avatar}.png` : `https://cdn.discordapp.com/embed/avatars/${userData.discriminator % 5}.png`;
      const bannerURL = userData.banner ? `https://cdn.discordapp.com/banners/${userData.id}/${userData.banner}.png?size=1024` : null;
      const serverBannerURL = message.guild.banner ? `https://cdn.discordapp.com/banners/${message.guild.id}/${message.guild.banner}.png?size=1024` : null;

      const colors = await getImageColors(avatarURL);
      const dominantColor = colors[0].hex();

      const fetchedUser = await client.users.fetch(userId);
      const avatarbotn = fetchedUser.displayAvatarURL({ dynamic: true, format: 'png', size: 512 });
      const bannerbotn = fetchedUser.bannerURL({ dynamic: true, size: 1024 });

      let avatarImage = null;
      let avatarAvailable = true;

      try {
        avatarImage = await resolveImage(avatarURL);
      } catch (avatarError) {
        avatarAvailable = false;
      }

      const canvas = new Canvas(350, 220);
      canvas.setColor(dominantColor).printRectangle(0, 0, 350, 220);

      if (bannerURL) {
        const bannerImage = await resolveImage(bannerURL);
        canvas.printImage(bannerImage, 0, 0, 350, 110);
      } else {
        canvas.setColor('#909090').printRectangle(0, 0, 350, 110);
      }

      if (avatarAvailable && avatarImage) {
        canvas.setColor(dominantColor).printCircle(70, 110, 53);
        canvas.printCircularImage(avatarImage, 70, 110, 45);
      }

      canvas.setColor('#ffffff').setTextSize(19).setTextAlign('left').printText(`@${userData.username}`, 15, 178);

      const attachment = new AttachmentBuilder(canvas.toBuffer(), 'avatar.png');
      const actionRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder().setLabel('Banner').setStyle(ButtonStyle.Secondary).setCustomId('show_banner'),
          new ButtonBuilder().setLabel('Avatar').setStyle(ButtonStyle.Secondary).setCustomId('show_avatar'),
          new ButtonBuilder().setLabel('Server Icon').setStyle(ButtonStyle.Secondary).setCustomId('show_server_icon')
        );

      if (serverBannerURL) {
        actionRow.addComponents(
          new ButtonBuilder().setLabel('Server Banner').setStyle(ButtonStyle.Secondary).setCustomId('show_server_banner')
        );
      }

      const replyMessage = await message.reply({ files: [attachment], components: [actionRow] });

      const filter = (interaction) => interaction.user.id === message.author.id;
      const collector = replyMessage.createMessageComponentCollector({ filter, time: 15000 });

      collector.on('collect', async (interaction) => {
        if (interaction.isButton()) {
          const buttonId = interaction.customId;
          if (buttonId === 'show_banner') {
            if (bannerURL) {
              await interaction.reply({ files: [bannerURL], ephemeral: true });
            } else {
              await interaction.reply({ content: '**لا يمُلك بنر.** ❌', ephemeral: true });
            }
          } else if (buttonId === 'show_avatar') {
            if (avatarbotn) {
              await interaction.reply({ files: [avatarbotn], ephemeral: true });
            } else {
              await interaction.reply({ content: '**لا يمُلك افتار.** ❌', ephemeral: true });
            }
          } else if (buttonId === 'show_server_icon') {
            const serverIconUrl = message.guild.iconURL({ dynamic: true, size: 1024 });
            if (serverIconUrl) {
              await interaction.reply({ files: [serverIconUrl], ephemeral: true });
            } else {
              await interaction.reply({ content: '**لا يمُلك السيرفر أيقونة.** ❌', ephemeral: true });
            }
          } else if (buttonId === 'show_server_banner') {
            if (serverBannerURL) {
              await interaction.reply({ files: [serverBannerURL], ephemeral: true });
            } else {
              await interaction.reply({ content: '**لا يمُلك السيرفر بنر.** ❌', ephemeral: true });
            }
          }
        }
      });

      collector.on('end', () => {
        replyMessage.edit({ components: [] }); // Remove buttons after collector ends
      });

    } catch (error) {
      console.error(error);
      message.reply('An error occurred while processing the image.');
    }
  }
});
