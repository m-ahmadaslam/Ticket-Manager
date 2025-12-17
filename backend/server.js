const express = require('express');
const dotenv = require('dotenv');
dotenv.config(); // Load env vars before anything else

const db = require('./models');
const app = express();
const PORT = process.env.PORT || 3000;


const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketroutes');
const organizationRoutes = require('./routes/organizationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const commentRoutes = require('./routes/commentroutes');
const startDeadlineJob = require('./jobs/deadlinereminder');
const errorHandler = require('./middleware/errorMiddleware');
const logger = require('./middleware/loggerMiddleware');

const cors = require('cors');

// dotenv.config(); // Removed from here

app.use(cors());
app.use(express.json());
app.use(logger);

app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api', commentRoutes);

app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
    startDeadlineJob();
}

// Test route
app.get('/', (req, res) => {
    res.send('Api is running');
});

// Start server
if (require.main === module) {
    const server = app.listen(PORT, () => {
        console.log(`🚀 Server is running on port ${PORT}`);
    });
}

module.exports = app;

// Check database connection
db.sequelize.authenticate().then(() => {
    console.log('Database connected');
});


