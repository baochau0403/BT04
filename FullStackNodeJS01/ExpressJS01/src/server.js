require('dotenv').config();
const express = require('express');
const configViewEngine = require('./config/viewEngine');
const apiRoutes = require('./routes/api'); // FIXED
const productRoutes = require('./routes/productRoutes'); // FIXED
const dbConnection = require('./config/database');
const { getHomepage } = require('./controllers/homeController');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

configViewEngine(app);

app.get('/', getHomepage);

app.use('/v1/api', apiRoutes);
app.use('/v1/api', productRoutes);

(async () => {
    try {
        await dbConnection();
        app.listen(port, () => console.log(`Backend running on port ${port}`));
    } catch (err) {
        console.log(">>> DB Connection Error:", err);
    }
})();
