const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'help',
    aliases: ["h"],
    cooldown: 5,
    go: async (client, message, args, prefix, color) => {
        
        const embed = new EmbedBuilder()
            .setTitle(`Help - ${client.user.username}`)
            .setColor(color)
            .setThumbnail(client.user.displayAvatarURL({ dynamic: true }))
            .addFields(
                { name: "\\🛡️ Antiraid", value: `\`${prefix}antiraid\`, \`${prefix}whitelist\``, inline: false },
                { name: "\\📜 Utilitaire", value: `\`${prefix}help\`, \`${prefix}ping\``, inline: false },
                { name: "\\👑 Owner", value: `\`${prefix}blacklist\`, \`${prefix}owner\``, inline: false },
            )
            .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL({ dynamic: true }) })
            .setTimestamp();
        
        message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
    }
};