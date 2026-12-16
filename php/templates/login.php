<!DOCTYPE html> <!-- Deklariert den HTML5-Dokumenttyp. -->
<html lang="de"> <!-- Öffnet das HTML-Dokumentelement. -->
<head> <!-- Beginnt den Metadatenbereich des Dokuments. -->
    <meta charset="utf-8"> <!-- Definiert Metadaten des Dokuments. -->
    <meta http-equiv="X-UA-Compatible" content="IE=edge"> <!-- Definiert Metadaten des Dokuments. -->
    <title>Login</title> <!-- Legt den Dokumenttitel fest. -->
    <meta name="viewport" content="width=device-width, initial-scale=1"> <!-- Definiert Metadaten des Dokuments. -->
    <link rel="stylesheet" href="/all.min.css"> <!-- Bindet ein externes Stylesheet oder eine Ressource ein. -->
    <style> <!-- Beginnt die CSS-Regeln dieser Vorlage. -->
        body { font-family: sans-serif; margin: 0; background-color: #f0f5f9; color: #333; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        header { background-color: #2962ff; color: #ffffff; padding: 20px 0; text-align: center; box-shadow: 0 4px 8px rgba(0,0,0,0.4); } /* Definiert eine CSS-Stilregel für die Vorlage. */
        header h1 { margin: 0; font-size: 28px; letter-spacing: 2px; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        .login-container { max-width: 400px; margin: 50px auto; padding: 20px; background-color: white; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); } /* Definiert eine CSS-Stilregel für die Vorlage. */
        .login-container h2 { color: #2962ff; text-align: center; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        .login-form { display: flex; flex-direction: column; gap: 15px; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        .login-form input { padding: 10px; font-size: 16px; border: 1px solid #ddd; border-radius: 5px; outline: none; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        .login-form input:focus { border-color: #2962ff; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        .login-form button { background-color: #2962ff; color: #fff; padding: 10px; border: none; border-radius: 5px; cursor: pointer; font-size: 16px; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        .login-form button:hover { background-color: #0d47a1; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        .error-message { color: red; font-size: 14px; text-align: center; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        footer { background-color: #448aff; color: #fff; text-align: center; padding: 1rem 0; position: fixed; bottom: 0; width: 100%; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        @media (max-width: 768px) { /* Wendet die folgenden Stilregeln auf die angegebene Bildschirmbedingung an. */
            header h1 { font-size: 24px; } /* Definiert eine CSS-Stilregel für die Vorlage. */
            .login-container { width: 90%; margin: 30px auto; } /* Definiert eine CSS-Stilregel für die Vorlage. */
        } /* Schließt den aktuellen CSS-Regelblock. */
    </style> <!-- Schließt den CSS-Bereich. -->
</head> <!-- Schließt das HTML-Element „head“. -->
<body> <!-- Beginnt den sichtbaren Dokumentinhalt. -->
    <header><h1>24h Schwimmen Login</h1></header> <!-- Beginnt den Kopfbereich der Seite. -->
    <div class="login-container"> <!-- Definiert einen Blockcontainer. -->
        <h2>Bitte anmelden</h2> <!-- Definiert eine Abschnittsüberschrift. -->
        <form class="login-form" action="/login" method="POST"> <!-- Beginnt ein Eingabeformular. -->
            <input type="text" name="benutzername" placeholder="Benutzername" required> <!-- Definiert ein Eingabefeld. -->
            <input type="password" name="passwort" placeholder="Passwort" required> <!-- Definiert ein Eingabefeld. -->
            <button type="submit">Login</button> <!-- Definiert eine Schaltfläche. -->
        </form> <!-- Schließt das HTML-Element „form“. -->
        <div class="error-message"> <!-- Definiert einen Blockcontainer. -->
            <?php if ($error): ?>Falscher Benutzername oder Passwort.<?php endif; ?> <!-- Steuert die bedingte Ausgabe der Vorlage. -->
        </div> <!-- Schließt das HTML-Element „div“. -->
    </div> <!-- Schließt das HTML-Element „div“. -->
    <footer>&copy; 2025 Schwimmen 24h. Alle Rechte vorbehalten.</footer> <!-- Beginnt den Fußbereich der Seite. -->
</body> <!-- Schließt das HTML-Element „body“. -->
</html> <!-- Schließt das HTML-Element „html“. -->
