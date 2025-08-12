const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.FRONTEND_PORT || 8080;

// Middleware
app.use(cors());
app.use(express.static(path.join(__dirname)));

// Serve index.html for all routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🌐 Frontend ejecutándose en http://localhost:${PORT}`);
    console.log(`📱 Abre tu navegador y ve a: http://localhost:${PORT}`);
}); 