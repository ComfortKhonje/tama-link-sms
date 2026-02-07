const express = require('express');
const cors = require('cors');

const app = express();
const authRoutes = require('./routes/authRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const messageRoutes = require('./routes/messageRoutes');

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/farmers', farmerRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/structure', require('./routes/structureRoutes'));

app.get('/', (req, res) => {
    res.json({ status: 'TAMA-Link SMS API running' });
});

module.exports = app;
