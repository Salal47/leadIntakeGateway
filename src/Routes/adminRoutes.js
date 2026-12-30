const express = require('express');
const AuthenticateAdmin =  require('./../middleware/authenticateAdmin');
const adminRoutes = express.Router();
const adminController = require('./../Controllers/adminController');


adminRoutes.get('/queue' ,AuthenticateAdmin,adminController);


module.exports = adminRoutes;