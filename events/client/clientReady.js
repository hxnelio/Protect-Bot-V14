const { ActivityType } = require('discord.js');

module.exports = async (client) => {
    console.log(`> Connecté: ${client.user.tag}`);
    
    client.user.setActivity(`${client.user.tag} - &help`, { type: ActivityType.Playing });
        
    for (const ownerId of client.config.owner) {
        const isOwner = await client.db.get(`owner_${client.user.id}_${ownerId}`);
        if (isOwner !== true) {
            await client.db.set(`owner_${client.user.id}_${ownerId}`, true);
        }
    }
};