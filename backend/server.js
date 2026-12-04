import app from './app.js';
import connectDB from './config/db.js';

connectDB().catch(() => {
  setTimeout(() => connectDB().catch(() => {}), 3000);
});

const port = Number(process.env.PORT) || 5001;

const startServer = (p) => {
  const server = app
    .listen(p, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${p}`);
    })
    .on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`Port ${p} is in use, retrying on port ${p + 1}`);
        startServer(p + 1);
      } else {
        console.error(`Server error: ${err.message}`);
      }
    });

  return server;
};

startServer(port);

process.on('unhandledRejection', (err) => {
  console.error(`Unhandled rejection: ${err.message}`);
});

export default app;
