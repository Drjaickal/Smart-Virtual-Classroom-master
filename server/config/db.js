const mongoose = require("mongoose");

mongoose.connect(
  "mongodb+srv://drjaickal12_db_user:hfTYyMaWZfwY8Pcb@cluster1.ggj79gp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1",
  {
    useNewUrlParser: true,
    useFindAndModify: false,
    useUnifiedTopology: true,
  },
  (err) => {
    if (!err) {
      console.log("MongoDB Connection Succeded");
    } else {
      console.log("Error in DB conncection: " + err);
    }
  }
);

require("../models/seance.model");
