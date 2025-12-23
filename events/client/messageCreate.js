const { ChannelType, EmbedBuilder } = require('discord.js');

const cooldowns = new Map();

module.exports = async (client, message) => {
    if (message.author.bot) return;
    if (message.channel.type === ChannelType.DM) return;

    const db = client.db;
    
    const savedPrefix = await db.get(`prefix_${message.guild.id}`);
    const prefix = savedPrefix === null ? client.config.prefix : savedPrefix;
    
    const savedColor = await db.get(`color_${message.guild.id}`);
    const color = savedColor === null ? client.config.color : savedColor;

    if (message.content.match(new RegExp(`^<@!?${client.user.id}>( |)$`)) !== null) {
        const isOwner = client.config.owner.includes(message.author.id);
        const isDbOwner = await db.get(`owner_${client.user.id}_${message.author.id}`);
        
        if (isOwner || isDbOwner === true) {
            return message.reply({ 
                content: `Mon prefix : \`${prefix}\``, 
                allowedMentions: { repliedUser: false } 
            });
        }
    }

    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const prefixRegex = new RegExp(`^(<@!?${client.user.id}>|${escapeRegex(prefix)})\\s*`);
    if (!prefixRegex.test(message.content)) return;
    
    const [, matchedPrefix] = message.content.match(prefixRegex);
    const args = message.content.slice(matchedPrefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();
    
    const command = client.commands.get(commandName) || 
                    client.commands.find(cmd => cmd.aliases && cmd.aliases.includes(commandName));
    
    if (!command) return;

    const cooldownAmount = (command.cooldown || 3) * 1000; 
    
    const isOwner = client.config.owner.includes(message.author.id);
    const isDbOwner = await db.get(`owner_${client.user.id}_${message.author.id}`);
    
    if (!isOwner && isDbOwner !== true) {
        if (!cooldowns.has(command.name)) {
            cooldowns.set(command.name, new Map());
        }

        const now = Date.now();
        const timestamps = cooldowns.get(command.name);
        const userCooldown = timestamps.get(message.author.id);

        if (userCooldown) {
            const expirationTime = userCooldown + cooldownAmount;

            if (now < expirationTime) {
                const timeLeft = (expirationTime - now) / 1000;
                
                const embed = new EmbedBuilder()
                    .setColor(color)
                    .setDescription(`⏱️ Veuillez attendre **${timeLeft.toFixed(1)}** secondes avant de réutiliser la commande \`${command.name}\`.`);
                
                return message.reply({ 
                    embeds: [embed], 
                    allowedMentions: { repliedUser: false } 
                }).then(msg => {
                    setTimeout(() => {
                        msg.delete().catch(() => {});
                    }, timeLeft * 1000);
                });
            }
        }

        timestamps.set(message.author.id, now);
        setTimeout(() => timestamps.delete(message.author.id), cooldownAmount);
    }

    try {
        await command.go(client, message, args, prefix, color);
    } catch (error) {
        console.error(`Erreur lors de l'exécution de la commande ${command.name}:`, error);
        
        const errorEmbed = new EmbedBuilder()
            .setColor('#ff0000')
            .setDescription('❌ Une erreur est survenue lors de l\'exécution de cette commande.');
        
        message.reply({ 
            embeds: [errorEmbed], 
            allowedMentions: { repliedUser: false } 
        }).catch(() => {});
    }
};