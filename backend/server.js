const dotenv = require('dotenv');
dotenv.config();

const http = require('http');
const connectToDatabase = require('./config/db');
const app = require('./app');
const { createTeamChatSocketServer } = require('./sockets/teamChatSocket');


const port = process.env.PORT || 5001;
const httpServer = http.createServer(app);
createTeamChatSocketServer(httpServer);

const startServer = async () => {
  try {
    await connectToDatabase();

    httpServer.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error('Server startup failed. Check your environment variables and MongoDB access.');
    process.exitCode = 1;
  }
};

startServer();
