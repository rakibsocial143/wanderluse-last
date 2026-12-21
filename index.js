const express = require("express");
const app = express();
require("dotenv").config();
const port = process.env.PORT || 1001;
const { MongoClient, ObjectId } = require("mongodb");
const cors = require("cors");
const { createRemoteJWKSet, jwtVerify } = require("jose-cjs");

// Middle Ware
app.use(cors());
app.use(express.json());

const JWKS = createRemoteJWKSet(new URL("http://localhost:3000/api/auth/jwks"));

const jwtTokenVerify = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    res.satatus(401).send({ message: "Unauthorized access" });
  }

  const token = header.split(" ")[1];
  if (!token) {
    res.status(401).send({ message: "Unauthorized access" });
  }

  const { payload } = await jwtVerify(token, JWKS);

  // console.log(req.headers)
  // console.log(payload)
  next();
};

const client = new MongoClient(process.env.MONGO_URI);
async function connectToMongoDB() {
  try {
    await client.connect();
    const db = client.db("wanderluse-last");
    const destinationsColl = db.collection("destinations");
    const destinationsBookingColl = db.collection("booking");

    // DESTINATIONS APIS START
    app.post("/destination", async (req, res) => {
      const destination = req.body;
      const result = await destinationsColl.insertOne(destination);
      res.send(result);
    });

    app.get("/destinations", async (req, res) => {
      const destinations = await destinationsColl.find().toArray();
      res.send(destinations);
    });

    app.get("/destinations/:id", async (req, res) => {
      const id = req.params.id;
      const destination = await destinationsColl.findOne({
        _id: new ObjectId(id),
      });
      res.send(destination);
    });

    app.patch("/destination/:id", async (req, res) => {
      const id = req.params.id;
      const updateData = req.body;
      const updateResult = await destinationsColl.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData },
      );
      res.send(updateResult);
    });

    app.delete("/destination/:id", async (req, res) => {
      const id = req.params.id;
      const result = await destinationsColl.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });

    // DESTINATIONS APIS CLOSE

    // BOOKINGS APIS START

    app.post("/booking", async (req, res) => {
      const booking = req.body;
      const result = await destinationsBookingColl.insertOne(booking);
      res.send(result);
    });

    app.get("/bookings", async (req, res) => {
      const result = await destinationsBookingColl.find().toArray();
      res.send(result);
    });

    app.get("/booking/:id", jwtTokenVerify, async (req, res) => {
      const id = req.params.id;
      const result = await destinationsBookingColl
        .find({ userId: id })
        .toArray();
      res.send(result);
    });

    app.patch("/booking/:id", async (req, res) => {
      const id = req.params.id;
      const updateData = req.body;
      const result = await destinationsBookingColl.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData },
      );
      res.send(result);
    });

    app.delete("/booking/:id", async (req, res) => {
      const id = req.params.id;
      const result = await destinationsBookingColl.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });

    // BOOKINGS APIS  CLOSE

    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

connectToMongoDB();

app.get("/", (req, res) => {
  res.send(
    "THIS IS MY NEW SERVER ONLY FOR LAST TRY You successfully connected to MongoDB!",
  );
});

app.listen(port, () => {
  console.log(`MY SERVER IS LISTEN FOR ON: ${process.env.PORT || port}`);
});
