
"use strict";

const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");

// Connexion à la base de données
const dbPath = path.resolve(
  __dirname,
  "database",
  "ecole.sqlite"
);

const db = new Database(dbPath);

// Informations du compte administrateur
const email = "admin@ecole.test";

// Choisis ton nouveau mot de passe personnel
const newPassword = "MonNouveauMotDePasse2026!";

try {
  // Vérifier que le compte existe
  const user = db
    .prepare(
      "SELECT id, name, email FROM users WHERE email = ?"
    )
    .get(email);

  if (!user) {
    console.error("Compte administrateur introuvable.");
    process.exitCode = 1;
  } else {
    // Générer le hash du nouveau mot de passe
    const hashedPassword = bcrypt.hashSync(
      newPassword,
      10
    );

    // Mettre à jour le mot de passe
    db.prepare(
      "UPDATE users SET password = ? WHERE email = ?"
    ).run(hashedPassword, email);

    console.log("--------------------------------");
    console.log("MOT DE PASSE RÉINITIALISÉ");
    console.log("--------------------------------");
    console.log("Nom :", user.name);
    console.log("Email :", user.email);
    console.log("Nouveau mot de passe :", newPassword);
    console.log("--------------------------------");
    console.log("Tu peux maintenant te connecter.");
  }
} catch (error) {
  console.error("Erreur :", error.message);
  process.exitCode = 1;
} finally {
  db.close();
}
