const dotenv = require('dotenv');

// Load env vars first
dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET is not set. Refusing to start.');
  process.exit(1);
}

const connectDB = require('./config/db');
const app = require('./app');
const { startRecurringScheduler } = require('./services/recurringProcessor');

const PORT = process.env.PORT || 5000;

// Connect to database (retries), then start the recurring-transactions scheduler (now + hourly)
connectDB().then(startRecurringScheduler);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});
