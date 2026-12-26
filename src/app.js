const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const infoRouter = require('./routes/info.routes');
const productsRouter = require('./routes/products.routes');

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

app.use('/', infoRouter);
app.use('/api/products', productsRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
