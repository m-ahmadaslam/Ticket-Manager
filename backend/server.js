const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const cors = require('cors');

const db = require('./models');
const app = express();
const PORT = process.env.PORT || 3000;

const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const organizationRoutes = require('./routes/organizationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const commentRoutes = require('./routes/commentRoutes');

const startDeadlineJob = require('./jobs/deadlineReminder');
const errorHandler = require('./middleware/errorMiddleware');
const logger = require('./middleware/loggerMiddleware');

const authMiddleware = require('./middleware/jwtMiddleware');

app.use(cors());
app.use(express.json());
app.use(logger); 

app.get('/', (req, res) => {
    res.send('Api is running');
});

app.use('/api/auth', authRoutes);
app.use('/api/tickets', authMiddleware, ticketRoutes);
app.use('/api/organizations', authMiddleware, organizationRoutes);
app.use('/api/notifications', authMiddleware, notificationRoutes);
app.use('/api/comments', authMiddleware, commentRoutes);

app.use(errorHandler);

if (require.main === module) {

    db.sequelize.authenticate().then(() => {
        console.log('Database connected');

        if (process.env.NODE_ENV !== 'test') {
            startDeadlineJob();
        }

        app.listen(PORT, () => {
            console.log(`🚀 Server is running on port ${PORT}`);
    });
    })
    .catch((err) => {
        console.error('Database connection failed:', err);
        process.exit(1);
    });
 
}

module.exports = app;





