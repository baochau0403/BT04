require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const dbConnection = require('./config/database');
const productRoutes = require('./routes/productRoutes');
const apiRoutes = require('./routes/api.js');   

const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/images/products', express.static(path.join(__dirname, '..', 'public/images/products')));

app.use('/v1/api', productRoutes);
app.use('/v1/api', apiRoutes);   

app.get('/', (req, res) => res.send('Backend running'));

(async () => {
  try {
    await dbConnection();
    app.listen(port, () => console.log(`http://localhost:${port}`));
  } catch (err) {
    console.error(err);
  }
})();