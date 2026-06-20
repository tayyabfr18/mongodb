const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB under a clean database instance
mongoose.connect('mongodb://localhost:27017/retrovault')
    .then(() => console.log('RetroVault NoSQL Database Engine Connected!'))
    .catch(err => console.error('Database connection error:', err));

// 1. MASTER CATALOG SCHEMA (Pre-fed Immutable Core)
const GameCatalogSchema = new mongoose.Schema({
    title: { type: String, required: true },
    platform: { type: String, required: true },
    releaseYear: { type: Number, required: true },
    region: { type: String, required: true },
    genre: { type: String },
    developer: { type: String }
});
const Game = mongoose.model('Game', GameCatalogSchema);

// 2. USER MARKETPLACE LISTING SCHEMA (Referencing Master Document ID)
const ListingSchema = new mongoose.Schema({
    gameId: { type: mongoose.Schema.Types.ObjectId, ref: 'Game', required: true },
    sellerName: { type: String, required: true },
    price: { type: Number, required: true },
    condition: { type: String, required: true },
    hasBox: { type: Boolean, default: false },
    status: { type: String, default: 'Available' }
});
const Listing = mongoose.model('Listing', ListingSchema);

// --- API ENDPOINTS ---

// Fetch games with optional text search or platform filtering
app.get('/api/games', async (req, res) => {
    try {
        const { search, platform } = req.query;
        let query = {};
        
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }
        if (platform) {
            query.platform = platform;
        }

        const games = await Game.find(query);
        res.json(games);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Post a new live listing linked to a Master Game ID
app.post('/api/listings', async (req, res) => {
    try {
        const newListing = new Listing(req.body);
        await newListing.save();
        res.status(201).json(newListing);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Fetch detailed game data, its current sellers, and compute aggregate pricing analytics
app.get('/api/games/:id/marketplace', async (req, res) => {
    try {
        const gameId = req.params.id;
        const gameDetails = await Game.findById(gameId);
        if (!gameDetails) return res.status(404).json({ message: "Game not found" });

        const activeListings = await Listing.find({ gameId: gameId, status: 'Available' });

        let analytics = { minPrice: 0, maxPrice: 0, avgPrice: 0, totalListings: activeListings.length };

        if (activeListings.length > 0) {
            const prices = activeListings.map(l => l.price);
            analytics.minPrice = Math.min(...prices);
            analytics.maxPrice = Math.max(...prices);
            analytics.avgPrice = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
        }

        res.json({ game: gameDetails, analytics: analytics, listings: activeListings });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend running smoothly on port ${PORT}`));