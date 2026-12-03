import express from "express"
import morgan from "morgan"
import pg from "pg"
import pgPromise from "pg-promise"
import dotenv from "dotenv"
// import path from "path"
// import { fileURLToPath } from "url"

dotenv.config()

const pgp = pgPromise() 
const db = pgp({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DATABASE
})

const table = {
  id: "UUID",
  gruppe: "VARCHAR(30)",
  handy: "CHAR(1)",
  selbst_durchschnitt: "INT",
  selbst_app: "TEXT",
  alter: "INT",
  geschlecht: "CHAR(1)",
  durchschnitt: "INT",
  durchschnitt_min: "INT",
  montag: "INT",
  montag_min: "INT",
  dienstag: "INT",
  dienstag_min: "INT",
  mittwoch: "INT",
  mittwoch_min: "INT",
  donnerstag: "INT",
  donnerstag_min: "INT",
  freitag: "INT",
  freitag_min: "INT",
  samstag: "INT",
  samstag_min: "INT",
  sonntag: "INT",
  sonntag_min: "INT",
  geraete: "TEXT",
  app_1: "TEXT",
  grund_app_1: "CHAR(1)",
  app_2: "TEXT",
  grund_app_2: "CHAR(1)",
  app_3: "TEXT",
  grund_app_3: "CHAR(1)",
  timestamp: "TIMESTAMP DEFAULT now()"
}
db.query(`CREATE TABLE IF NOT EXISTS studie (${Object.entries(table).map(([key, value]) => key + " " + value + (value.includes("DEFAULT") ? "" : " DEFAULT NULL")).join(", ")});`)

const app = express()

app.use(/^(?!\/ping).*$/, morgan("common"))

app.get("/ping", (req, res) => {
    res.sendStatus(200)
})

app.get("/", (req, res) => {
  res.sendFile("index.html", { root: "." })
})

app.get("/dsgvo", (req, res) => {
  res.sendFile("dsgvo.html", { root: "." })
})

app.get("/erziehungsberechtigte", (req, res) => {
  res.sendFile("erziehungsberechtigte.pdf", { root: "." })
})

app.get("/anleitung", (req, res) => {
  res.sendFile("anleitung.jpeg", { root: "." })
})

app.put("/", express.json(), async (req, res) => {
    try {
        if(!req.body) return res.sendStatus(400)
        delete req.body.timestamp

        let availableKeys = Object.keys(table).filter(key => req.body[key] != null)
        await db.query(`INSERT INTO studie (${availableKeys.map(key => key).join(", ")}) VALUES(${availableKeys.map(key => "${" + key + "}").join(", ")})`, req.body)
        res.sendStatus(200)

    } catch (err) {
        console.error(err)
        res.sendStatus(500)
    }
})

app.listen(80, "0.0.0.0", () => {
    console.log("Server up and running at http://localhost")
})