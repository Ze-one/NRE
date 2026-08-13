const app = require('./app');
const PORT = process.env.BACKEND_PORT || 5000;
app.listen(PORT, () => console.log(`EDMAPRA NRE backend running on port ${PORT}`));
