import * as SQLite from "expo-sqlite";
import * as Crypto from "expo-crypto";

const db = SQLite.openDatabaseSync("Db_kaonty.db");

export default db;

export async function createTable() {

  // Création des tables
  db.execSync(`
    CREATE TABLE IF NOT EXISTS mpikirakira (
      id_mpikirakira INTEGER PRIMARY KEY AUTOINCREMENT,
      anarana TEXT NOT NULL,
      andraikitra TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      statut TEXT DEFAULT 'En attente'
    );

    CREATE TABLE IF NOT EXISTS kaonty (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      Daty TEXT NOT NULL,
      Karazany TEXT NOT NULL,
      Antony TEXT NOT NULL,
      Montant REAL NOT NULL,
      Mpameno INTEGER,
      Mpanamarina INTEGER,
      FOREIGN KEY(Mpameno) REFERENCES mpikirakira(id_mpikirakira),
      FOREIGN KEY(Mpanamarina) REFERENCES mpikirakira(id_mpikirakira)
    );
  `);

  // Vérifier si un proprietaire existe déjà
  const proprietaire = db.getFirstSync(
    "SELECT * FROM mpikirakira WHERE role = ?",
    ["Proprietaire"]
  );

  // Raha tsy misy dia mamorona admin automatique
  if (!proprietaire) {

    const passwordHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      "123456"
    );

    db.runSync(
      `INSERT INTO mpikirakira
      (
        anarana,
        andraikitra,
        username,
        password,
        role,
        statut
      )
      VALUES(?,?,?,?,?,?)`,
      [
        "Jaffrelot",
        "Mpikarakara Fiangonana",
        "Bizoux",
        passwordHash,
        "Proprietaire",
        "Approuvé"
      ]
    );

    // console.log("Propriétaire créé avec succès.");
  }
}