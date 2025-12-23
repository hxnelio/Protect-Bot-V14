const { inspect } = require('util');
const { codeBlock } = require('discord.js');

module.exports = {
    name: 'eval',
    aliases: [],
    cooldown: 5,
    go: async (client, message, args, prefix, color) => {
        if (client.config.owner[0] !== message.author.id) return;

        const content = message.content.split(" ").slice(1).join(" ");
        
        const clean = (text) => {
            if (typeof text !== "string") {
                text = inspect(text, { depth: 0 });
            }
            
            text = text.replace(new RegExp(client.token, 'gi'), '[TOKEN HIDDEN]');
            
            if (client.config.token) {
                text = text.replace(new RegExp(client.config.token, 'gi'), '[TOKEN HIDDEN]');
            }
            
            if (process.env.TOKEN) {
                text = text.replace(new RegExp(process.env.TOKEN, 'gi'), '[TOKEN HIDDEN]');
            }
            if (process.env.DISCORD_TOKEN) {
                text = text.replace(new RegExp(process.env.DISCORD_TOKEN, 'gi'), '[TOKEN HIDDEN]');
            }
            
            return text;
        };

        try {
            let evaled = eval(content);
            
            if (evaled instanceof Promise) {
                evaled = await evaled;
            }
            
            let output = clean(evaled);
            
            if (output.length > 1900) {
                output = output.substring(0, 1900) + '...';
            }
            
            await message.channel.send({
                content: codeBlock('js', output)
            });
            
        } catch (err) {
            let error = clean(err);
            
            if (error.length > 1900) {
                error = error.substring(0, 1900) + '...';
            }
            
            await message.channel.send({
                content: codeBlock('js', error)
            });
        }
    }
};