const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js');
const { QuickDB } = require('quick.db');
const { readdirSync } = require('fs');

const client = new Client({
	intents: [
		GatewayIntentBits.Guilds,
		GatewayIntentBits.GuildMembers,
		GatewayIntentBits.GuildMessages,
		GatewayIntentBits.MessageContent,
		GatewayIntentBits.GuildMessageReactions,
		GatewayIntentBits.DirectMessages
	],
	partials: [
		Partials.User,
		Partials.Channel,
		Partials.GuildMember,
		Partials.Message,
		Partials.Reaction
	]
});

process.on("unhandledRejection", err => {
	console.log(err);
});

client.db = new QuickDB();
client.config = require('./config.json');
client.commands = new Collection();
client.aliases = new Collection();

const loadCommands = (dir = "./cmd/") => {
	readdirSync(dir).forEach(dirs => {
		const commands = readdirSync(`${dir}/${dirs}/`).filter(files => files.endsWith(".js"));
		for (const file of commands) {
			const getFileName = require(`${dir}/${dirs}/${file}`);
			client.commands.set(getFileName.name, getFileName);
			console.log(`> commande chargée ${getFileName.name} [${dirs}]`);
		}
	});
};

const loadEvents = (dir = "./events/") => {
	readdirSync(dir).forEach(dirs => {
		const events = readdirSync(`${dir}/${dirs}/`).filter(files => files.endsWith(".js"));
		for (const event of events) {
			const evt = require(`${dir}/${dirs}/${event}`);
			const evtName = event.split(".")[0];
			client.on(evtName, evt.bind(null, client));
			console.log(`> event chargé ${evtName}`);
		}
	});
};

loadEvents();
loadCommands();

client.login(client.config.token);