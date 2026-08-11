require("colors");
const moment = require("moment");
const path = require('path');

module.exports = {
  prefix: "-",
  token: "",
  owners: ["641384566292086835","470210972368371723","801204522075947038","921123850463379506","517172897421459473",],
  mongodb: "mongodb+srv://pee33:wnn99e@cluster0.fgivnid.mongodb.net/?retryWrites=true&w=majority",
  Color: "#ff0000",
  log: (...text) => console.log(`${path.basename(__dirname)} | ${moment().format("hh:mm:ss")} |`.magenta, ...text),
  error: (...text) => console.error(`ERROR :`.bgRed, ...text),
  debug: (...text) => console.debug(`DEBUGGING :`.bgYellow, ...text),
  mysql: {
    host: "localhost",
    user: "root",
    database: "first",
    password: "!kt9Jc9wRMTk"
  },
}