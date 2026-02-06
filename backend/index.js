require("dotenv").config();
const express = require("express");
const cors = require("cors");

const cpuRoutes = require("./routes/cpu");

const app = express();
app.use(cors());
app.use(express.json());


app.use("/", cpuRoutes);

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
