const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/retrovault')
    .then(() => console.log('Seeder ready...'))
    .catch(err => console.error(err));

const Game = mongoose.model('Game', new mongoose.Schema({
    title: String, platform: String, releaseYear: Number, region: String, genre: String, developer: String
}));

const Listing = mongoose.model('Listing', new mongoose.Schema({
    gameId: { type: mongoose.Schema.Types.ObjectId, ref: 'Game' },
    sellerName: String, price: Number, condition: String, hasBox: Boolean, status: String
}));

const gamesDataset = [
    { title: "The Legend of Zelda: Ocarina of Time", platform: "Nintendo 64", releaseYear: 1998, region: "NTSC", genre: "Action-Adventure", developer: "Nintendo EAD" },
    { title: "Super Mario 64", platform: "Nintendo 64", releaseYear: 1996, region: "NTSC", genre: "Platformer", developer: "Nintendo EAD" },
    { title: "GoldenEye 007", platform: "Nintendo 64", releaseYear: 1997, region: "NTSC", genre: "FPS", developer: "Rare" },
    { title: "Mario Kart 64", platform: "Nintendo 64", releaseYear: 1996, region: "NTSC", genre: "Racing", developer: "Nintendo EAD" },
    { title: "Super Smash Bros.", platform: "Nintendo 64", releaseYear: 1999, region: "NTSC", genre: "Fighting", developer: "HAL Laboratory" },
    { title: "Banjo-Kazooie", platform: "Nintendo 64", releaseYear: 1998, region: "NTSC", genre: "Platformer", developer: "Rare" },
    { title: "The Legend of Zelda: Majora's Mask", platform: "Nintendo 64", releaseYear: 2000, region: "NTSC", genre: "Action-Adventure", developer: "Nintendo EAD" },
    { title: "Paper Mario", platform: "Nintendo 64", releaseYear: 2000, region: "NTSC", genre: "RPG", developer: "Intelligent Systems" },
    { title: "Final Fantasy VII", platform: "PlayStation 1", releaseYear: 1997, region: "NTSC", genre: "RPG", developer: "Square" },
    { title: "Metal Gear Solid", platform: "PlayStation 1", releaseYear: 1998, region: "NTSC", genre: "Stealth", developer: "Konami" },
    { title: "Resident Evil 2", platform: "PlayStation 1", releaseYear: 1998, region: "NTSC", genre: "Survival Horror", developer: "Capcom" },
    { title: "Castlevania: Symphony of the Night", platform: "PlayStation 1", releaseYear: 1997, region: "NTSC", genre: "Action-RPG", developer: "Konami" },
    { title: "Super Mario World", platform: "SNES", releaseYear: 1990, region: "NTSC", genre: "Platformer", developer: "Nintendo EAD" },
    { title: "Chrono Trigger", platform: "SNES", releaseYear: 1995, region: "NTSC", genre: "RPG", developer: "Square" },
    { title: "The Legend of Zelda: A Link to the Past", platform: "SNES", releaseYear: 1991, region: "NTSC", genre: "Action-Adventure", developer: "Nintendo EAD" },
    { title: "Super Metroid", platform: "SNES", releaseYear: 1994, region: "NTSC", genre: "Action-Adventure", developer: "Nintendo R&D1" },
    { title: "Grand Theft Auto: San Andreas", platform: "PlayStation 2", releaseYear: 2004, region: "NTSC", genre: "Action", developer: "Rockstar North" },
    { title: "Resident Evil 4", platform: "PlayStation 2", releaseYear: 2005, region: "NTSC", genre: "Survival Horror", developer: "Capcom" },
    { title: "Metal Gear Solid 3: Snake Eater", platform: "PlayStation 2", releaseYear: 2004, region: "NTSC", genre: "Stealth", developer: "Konami" },
    { title: "Silent Hill 2", platform: "PlayStation 2", releaseYear: 2001, region: "NTSC", genre: "Survival Horror", developer: "Konami" },
    { title: "Pokémon Red Version", platform: "Game Boy", releaseYear: 1996, region: "NTSC", genre: "RPG", developer: "Game Freak" },
    { title: "Pokémon Yellow Version", platform: "Game Boy Color", releaseYear: 1998, region: "NTSC", genre: "RPG", developer: "Game Freak" },
    { title: "Pokémon Emerald Version", platform: "Game Boy Advance", releaseYear: 2004, region: "NTSC", genre: "RPG", developer: "Game Freak" },
    { title: "Super Smash Bros. Melee", platform: "Nintendo GameCube", releaseYear: 2001, region: "NTSC", genre: "Fighting", developer: "HAL Laboratory" },
    { title: "The Legend of Zelda: The Wind Waker", platform: "Nintendo GameCube", releaseYear: 2002, region: "NTSC", genre: "Action-Adventure", developer: "Nintendo EAD" },
    { title: "Metroid Prime", platform: "Nintendo GameCube", releaseYear: 2002, releaseYear: 2002, region: "NTSC", genre: "Action-Adventure", developer: "Retro Studios" },
    { title: "Sonic the Hedgehog 2", platform: "Sega Genesis", releaseYear: 1992, region: "NTSC", genre: "Platformer", developer: "Sonic Team" },
    { title: "Streets of Rage 2", platform: "Sega Genesis", releaseYear: 1992, region: "NTSC", genre: "Beat 'em up", developer: "Ancient / Sega" },
    { title: "Halo 2", platform: "Xbox", releaseYear: 2004, region: "NTSC", genre: "FPS", developer: "Bungie" },
    { title: "Star Wars: KOTOR", platform: "Xbox", releaseYear: 2003, region: "NTSC", genre: "RPG", developer: "BioWare" }
];

const mockSellers = ["RetroCollector88", "N64Tragic", "VintzGames", "PixelPusha", "SegaLord", "GamerDoc"];
const conditions = ["Mint", "Good", "Fair"];

async function seedDatabase() {
    try {
        await Game.deleteMany({});
        await Listing.deleteMany({});
        
        const createdGames = await Game.insertMany(gamesDataset);
        console.log(`Injected ${createdGames.length} Catalog Master Records.`);

        let listingsCount = 0;
        const listArray = [];

        createdGames.forEach(game => {
            const iterations = Math.floor(Math.random() * 3) + 3; // 3 to 5 listings per game
            let basePrice = game.platform === "SNES" || game.platform === "Nintendo GameCube" ? 70 : 40;

            for (let i = 0; i < iterations; i++) {
                const cond = conditions[Math.floor(Math.random() * conditions.length)];
                let finalPrice = basePrice + (Math.floor(Math.random() * 20) - 10);
                if (cond === "Mint") finalPrice += 25;
                if (cond === "Fair") finalPrice -= 15;

                listArray.push({
                    gameId: game._id,
                    sellerName: mockSellers[Math.floor(Math.random() * mockSellers.length)],
                    price: Math.max(10, Math.round(finalPrice)),
                    condition: cond,
                    hasBox: Math.random() > 0.4,
                    status: "Available"
                });
                listingsCount++;
            }
        });

        await Listing.insertMany(listArray);
        console.log(`Generated and wired ${listingsCount} live marketplace listings!`);
        mongoose.connection.close();
    } catch (e) { console.error(e); }
}
seedDatabase();