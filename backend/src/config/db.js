const moongoose = require("mongoose");
const dns = require ("node:dns");

dns.setServers(["8.8.8.8", "1.1.1.1"])

const connection = async ()=> {
    try {
      await moongoose.connect(process.env.MONGO_URL)
      console.log("MongoDb Connected Successfully")
      return true;

    } catch(error) {
      console.log("MongoDB Connection Failed", error.message);
      return false;
    }
}

connection();

module.exports = connection;