const logs = require("../../util/logs.js");

module.exports = async (client, message) => {
    if (!message.guild) return;
    if (message.author.bot) return;

    const guild = message.guild;
    const db = client.db;
    const executor = guild.members.cache.get(message.author.id);
    
    if (executor) {
        ping();
        pub();
        spam();
    }

    async function ping() {
        const dbname = "ping";
        const name = "Multiplication de ping";
        const raison = `Antiraid | ${name}`;
        let perm = false;
        let user_punish = false;
        
        const pg = ["@everyone", "@here"];
        
        if (pg.some(word => message.content.includes(word))) {
            await db.add(`messagespingcount_${guild.id}_${executor.id}`, 1);
            
            const pingCount = await db.get(`messagespingcount_${guild.id}_${executor.id}`);
            const wlBypass = await db.get(`${dbname}wl_${guild.id}`);
            const isOwnerDb = await db.get(`owner_${client.user.id}_${executor.id}`);
            const isWl = await db.get(`wl_${guild.id}_${executor.id}`);
            
            if (wlBypass === null) {
                perm = pingCount <= 3 || 
                       client.user.id === executor.id || 
                       guild.ownerId === executor.id || 
                       client.config.owner.includes(executor.id) || 
                       isOwnerDb === true || 
                       isWl === true;
            }
            
            if (wlBypass === true) {
                perm = pingCount <= 3 || 
                       client.user.id === executor.id || 
                       guild.ownerId === executor.id || 
                       client.config.owner.includes(executor.id) || 
                       isOwnerDb === true;
            }
            
            const antiRaidActive = await db.get(`${dbname}_${guild.id}`);
            
            if (antiRaidActive === true && !perm) {
                const obj2 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🟢 exclusion 5m`,
                    name: name,
                };
                
                const obj3 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🔴 exclusion 5m`,
                    name: name,
                };
                
                await db.delete(`messagespingcount_${guild.id}_${executor.id}`);
                await message.delete().catch(() => {});
                
                const rsl = await executor.roles.set([], raison).catch(() => {});
                const rsl2 = await executor.timeout(60000 * 5, raison).catch(() => {});
                
                if (rsl2 && rsl) user_punish = true;
                
                if (user_punish) return logs(obj2);
                else return logs(obj3);
            }
        }
    }

    async function spam() {
        const dbname = "spam";
        const name = "Multiplication de message";
        const raison = `Antiraid | ${name}`;
        let perm = false;
        let user_punish = false;
        
        const count = await db.add(`messagespamcount_${guild.id}_${executor.id}`, 1);
        
        setTimeout(async () => {
            await db.delete(`messagespamcount_${guild.id}_${executor.id}`);
        }, 20000);
        
        if (count >= 5) {
            const wlBypass = await db.get(`${dbname}wl_${guild.id}`);
            const isOwnerDb = await db.get(`owner_${client.user.id}_${executor.id}`);
            const isWl = await db.get(`wl_${guild.id}_${executor.id}`);
            
            if (wlBypass === null) {
                perm = client.user.id === executor.id || 
                       guild.ownerId === executor.id || 
                       client.config.owner.includes(executor.id) || 
                       isOwnerDb === true || 
                       isWl === true;
            }
            
            if (wlBypass === true) {
                perm = client.user.id === executor.id || 
                       guild.ownerId === executor.id || 
                       client.config.owner.includes(executor.id) || 
                       isOwnerDb === true;
            }
            
            const antiRaidActive = await db.get(`${dbname}_${guild.id}`);
            
            if (antiRaidActive === true && !perm) {
                const obj2 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🟢 exclusion 5m`,
                    name: name,
                };
                
                const obj3 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🔴 exclusion 5m`,
                    name: name,
                };
                
                const spammsg = await message.channel.messages.fetch({ limit: 5 });
                spammsg.filter(msg => msg.author.id === executor.id).forEach(m => {
                    m.delete().catch(() => {});
                });
                
                const rsl = await executor.roles.set([], raison).catch(() => {});
                const rsl2 = await executor.timeout(60000 * 5, raison).catch(() => {});
                
                if (rsl2 && rsl) user_punish = true;
                
                if (user_punish) return logs(obj2);
                else return logs(obj3);
            }
        }
    }

    async function pub() {
        const discord = RegExp(/(https?:\/\/)?(www\.)?(discord\.(gg|io|me|li)|discordapp\.com\/invite)\/.+[^\s]/);
        
        if (discord.test(message.content)) {
            const count = await db.add(`pubcount_${guild.id}_${executor.id}`, 1);
            const dbname = "pub";
            const name = "Message contenant une invitation discord";
            const raison = `Antiraid | ${name}`;
            let perm = false;
            let user_punish = false;
            
            const wlBypass = await db.get(`${dbname}wl_${guild.id}`);
            const isOwnerDb = await db.get(`owner_${client.user.id}_${executor.id}`);
            const isWl = await db.get(`wl_${guild.id}_${executor.id}`);
            
            if (wlBypass === null) {
                perm = client.user.id === executor.id || 
                       guild.ownerId === executor.id || 
                       client.config.owner.includes(executor.id) || 
                       isOwnerDb === true || 
                       isWl === true;
            }
            
            if (wlBypass === true) {
                perm = client.user.id === executor.id || 
                       guild.ownerId === executor.id || 
                       client.config.owner.includes(executor.id) || 
                       isOwnerDb === true;
            }
            
            const antiRaidActive = await db.get(`${dbname}_${guild.id}`);
            
            if (antiRaidActive === true && !perm) {
                const obj2 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🟢 exclusion 5m`,
                    name: name,
                };
                
                const obj3 = {
                    client: client,
                    guild: guild,
                    executor: executor.id,
                    punish: `🔴 exclusion 5m`,
                    name: name,
                };
                
                await message.delete().catch(() => {});

                if (count >= 3) {
                    const rsl = await executor.roles.set([], raison).catch(() => {});
                    const rsl2 = await executor.timeout(60000 * 5, raison).catch(() => {});
                    
                    if (rsl2 && rsl) user_punish = true;
                    
                    if (user_punish) return logs(obj2);
                    else return logs(obj3);
                }
            }
        }
    }
};