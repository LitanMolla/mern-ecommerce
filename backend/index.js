require('node:dns').setServers(['1.1.1.1', '8.8.8.8'])
require('dotenv').config()
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const express = require('express')
const cors = require('cors')
const dbConnection = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const productRoutes = require('./routes/productRoutes')
const userRoutes = require('./routes/userRoutes')
const vendorRoutes = require('./routes/vendorRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { authMiddleware } = require('./middlewares/authMiddleware');
const { allowRoles } = require('./middlewares/allowRoles');

const app = express()

// middlewares
app.use(express.json())
app.use(cors())
app.use('/uploads', express.static('./uploads'))
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/products', productRoutes)
app.use('/api/v1/user', authMiddleware, allowRoles('user','admin'), userRoutes)
app.use('/api/v1/vendor', authMiddleware, allowRoles('vendor', 'admin'), vendorRoutes)
app.use('/api/v1/admin', authMiddleware, allowRoles('admin'), adminRoutes)
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
const PORT = process.env.PORT || 8000

// db connection
dbConnection()

app.listen(PORT, () => { console.log(`Server is running on port: ${PORT}`) })