const express = require('express');
const  AuthenticateReTry =  require('./../middleware/authenticateRetryRoute');
const retryRoutes = express.Router();
const startRetry  = require('../Controllers/zohoDelugeRetry')


retryRoutes.post('/retry' ,AuthenticateReTry, startRetry);


module.exports = retryRoutes;