<!DOCTYPE html> <!-- Deklariert den HTML5-Dokumenttyp. -->
<html> <!-- Öffnet das HTML-Dokumentelement. -->
<head> <!-- Beginnt den Metadatenbereich des Dokuments. -->
  <meta charset="utf-8" /> <!-- Definiert Metadaten des Dokuments. -->
  <meta http-equiv="X-UA-Compatible" content="IE=edge" /> <!-- Definiert Metadaten des Dokuments. -->
  <title>Admin-Bereich</title> <!-- Legt den Dokumenttitel fest. -->
  <meta name="viewport" content="width=device-width, initial-scale=1" /> <!-- Definiert Metadaten des Dokuments. -->
  <link rel="stylesheet" href="/main.css" /> <!-- Bindet ein externes Stylesheet oder eine Ressource ein. -->
  <link rel="stylesheet" href="/all.min.css" /> <!-- Bindet ein externes Stylesheet oder eine Ressource ein. -->
  <style> <!-- Beginnt die CSS-Regeln dieser Vorlage. -->
    #adminMenu ul li { padding: 8px 12px; cursor: pointer; transition: background-color 0.2s; } /* Definiert eine CSS-Stilregel für die Vorlage. */
    #adminMenu ul li:hover { background-color: #007acc; color: white; } /* Definiert eine CSS-Stilregel für die Vorlage. */
  </style> <!-- Schließt den CSS-Bereich. -->
</head> <!-- Schließt das HTML-Element „head“. -->
<body> <!-- Beginnt den sichtbaren Dokumentinhalt. -->
  <header> <!-- Beginnt den Kopfbereich der Seite. -->
    <div id="infoBar"> <!-- Definiert einen Blockcontainer. -->
      <span style="display: inline-block; text-align: left"> <!-- Definiert einen Inline-Container. -->
        <span id="serverStatus" style="height: 10px; width: 10px; background-color: green; border-radius: 50%; display: inline-block; margin-right: 5px"></span> <!-- Definiert einen Inline-Container. -->
        Verbunden <!-- Zeigt den zugehörigen Textinhalt auf der Seite an. -->
      </span> <!-- Schließt das HTML-Element „span“. -->
      <span style="display: inline-block; text-align: center"> Angemeldet als: <strong><?= htmlspecialchars($userrealname) ?> (<?= htmlspecialchars($username) ?>)</strong></span> <!-- Definiert einen Inline-Container. -->
      <span style="display: inline-block; text-align: right"> Client-ID: <strong><?= htmlspecialchars($clientID) ?></strong></span> <!-- Definiert einen Inline-Container. -->
    </div> <!-- Schließt das HTML-Element „div“. -->
    <div id="header"> <!-- Definiert einen Blockcontainer. -->
      <button id="adminAktionen" style="font-size: 30px; cursor: pointer; color: white; background: none; border: none">&#9776;</button> <!-- Definiert eine Schaltfläche. -->
      <div style="display: flex; flex-direction: column; position: absolute; left: 50%; transform: translateX(-50%); font-size: 24px; color: white; text-align: center"> <!-- Definiert einen Blockcontainer. -->
        <h1>Admin-Bereich</h1> <!-- Definiert die Hauptüberschrift. -->
      </div> <!-- Schließt das HTML-Element „div“. -->
      <div> <!-- Definiert einen Blockcontainer. -->
        <button id="downloadBackupBtn" style="font-size: 30px; cursor: pointer; color: white; background: none; border: none"> <!-- Definiert eine Schaltfläche. -->
          <i class="fa-solid fa-download"></i> <!-- Definiert ein Icon-Element. -->
        </button> <!-- Schließt das HTML-Element „button“. -->
      </div> <!-- Schließt das HTML-Element „div“. -->
    </div> <!-- Schließt das HTML-Element „div“. -->
  </header> <!-- Schließt das HTML-Element „header“. -->

  <nav id="navbar" style="text-align: center; margin-bottom: 20px"></nav> <!-- Definiert den Navigationsbereich. -->

  <main> <!-- Beginnt den Hauptinhalt der Seite. -->
    <section id="user" class="admin-section"> <!-- Beginnt einen thematischen Seitenabschnitt. -->
      <h2>Benutzertabelle</h2> <!-- Definiert eine Abschnittsüberschrift. -->
      <table id="userTable"></table> <!-- Definiert eine Tabelle. -->
      <h2>Benutzer löschen</h2> <!-- Definiert eine Abschnittsüberschrift. -->
      <form action="/admin" method="post"> <!-- Beginnt ein Eingabeformular. -->
        <input type="hidden" name="action" value="delete_user"> <!-- Definiert ein Eingabefeld. -->
        <label for="del_benutzername">Benutzername:</label> <!-- Beschriftet das zugehörige Eingabeelement. -->
        <input type="text" id="del_benutzername" name="benutzername" required> <!-- Definiert ein Eingabefeld. -->
        <button type="submit">Benutzer löschen</button> <!-- Definiert eine Schaltfläche. -->
      </form> <!-- Schließt das HTML-Element „form“. -->
      <h2>Neues Passwort</h2> <!-- Definiert eine Abschnittsüberschrift. -->
      <form id="new_password_form"> <!-- Beginnt ein Eingabeformular. -->
        <input type="hidden" name="action" value="new_passwort"> <!-- Definiert ein Eingabefeld. -->
        <label for="pw_benutzername">Benutzername:</label> <!-- Beschriftet das zugehörige Eingabeelement. -->
        <input type="text" id="pw_benutzername" name="benutzername" required> <!-- Definiert ein Eingabefeld. -->
        <label for="new_pass">Neues Passwort:</label> <!-- Beschriftet das zugehörige Eingabeelement. -->
        <input type="text" id="new_pass" name="new_pass" required> <!-- Definiert ein Eingabefeld. -->
        <button type="submit">Neues Passwort festlegen</button> <!-- Definiert eine Schaltfläche. -->
      </form> <!-- Schließt das HTML-Element „form“. -->
    </section> <!-- Schließt das HTML-Element „section“. -->

    <section id="client" class="admin-section"> <!-- Beginnt einen thematischen Seitenabschnitt. -->
      <h2>Clients</h2> <!-- Definiert eine Abschnittsüberschrift. -->
      <table id="clientTable"></table> <!-- Definiert eine Tabelle. -->
    </section> <!-- Schließt das HTML-Element „section“. -->

    <section id="swimmer" class="admin-section" style="display: none"> <!-- Beginnt einen thematischen Seitenabschnitt. -->
      <h2>Schwimmer</h2> <!-- Definiert eine Abschnittsüberschrift. -->
      <table id="swimmerTable"></table> <!-- Definiert eine Tabelle. -->
    </section> <!-- Schließt das HTML-Element „section“. -->

    <section id="actions" class="admin-section" style="display: none"> <!-- Beginnt einen thematischen Seitenabschnitt. -->
      <h2>Aktionen</h2> <!-- Definiert eine Abschnittsüberschrift. -->
      <table id="actionsTable"></table> <!-- Definiert eine Tabelle. -->
    </section> <!-- Schließt das HTML-Element „section“. -->

    <section id="checks" class="admin-section" style="display: none"></section> <!-- Beginnt einen thematischen Seitenabschnitt. -->
    <section id="view"   class="admin-section" style="display: none"></section> <!-- Beginnt einen thematischen Seitenabschnitt. -->
    <section id="qr"     class="admin-section" style="display: none"></section> <!-- Beginnt einen thematischen Seitenabschnitt. -->
    <section id="swimmerlog" class="admin-section" style="display: none"></section> <!-- Beginnt einen thematischen Seitenabschnitt. -->

    <section id="adduser" class="admin-section"> <!-- Beginnt einen thematischen Seitenabschnitt. -->
      <h2>Benutzer anlegen</h2> <!-- Definiert eine Abschnittsüberschrift. -->
      <form onsubmit="createUser(event)"> <!-- Beginnt ein Eingabeformular. -->
        <div class="form-group"> <!-- Definiert einen Blockcontainer. -->
          <label for="realname">Name:</label> <!-- Beschriftet das zugehörige Eingabeelement. -->
          <input type="text" id="realname" required /> <!-- Definiert ein Eingabefeld. -->
        </div> <!-- Schließt das HTML-Element „div“. -->
        <div class="form-group"> <!-- Definiert einen Blockcontainer. -->
          <label for="username">Benutzername:</label> <!-- Beschriftet das zugehörige Eingabeelement. -->
          <input type="text" id="username" required /> <!-- Definiert ein Eingabefeld. -->
        </div> <!-- Schließt das HTML-Element „div“. -->
        <div class="form-group"> <!-- Definiert einen Blockcontainer. -->
          <label for="password">Passwort:</label> <!-- Beschriftet das zugehörige Eingabeelement. -->
          <input type="password" id="password" required /> <!-- Definiert ein Eingabefeld. -->
        </div> <!-- Schließt das HTML-Element „div“. -->
        <div class="form-group"> <!-- Definiert einen Blockcontainer. -->
          <input type="checkbox" id="admin" /> <!-- Definiert ein Eingabefeld. -->
          <label for="admin"> Administrator </label> <!-- Beschriftet das zugehörige Eingabeelement. -->
        </div> <!-- Schließt das HTML-Element „div“. -->
        <button type="submit">Erstellen</button> <!-- Definiert eine Schaltfläche. -->
      </form> <!-- Schließt das HTML-Element „form“. -->
    </section> <!-- Schließt das HTML-Element „section“. -->
  </main> <!-- Schließt das HTML-Element „main“. -->

  <div id="adminMenu" style="display: none; position: absolute; background: white; border: 1px solid #ccc; z-index: 100"> <!-- Definiert einen Blockcontainer. -->
    <ul style="list-style: none; padding: 10px; margin: 0"></ul> <!-- Beginnt eine ungeordnete Liste. -->
  </div> <!-- Schließt das HTML-Element „div“. -->

  <footer style="display: flex; justify-content: space-between; align-items: center; padding: 10px"> <!-- Beginnt den Fußbereich der Seite. -->
    <form action="/v2" method="get"> <!-- Beginnt ein Eingabeformular. -->
      <button type="submit" title="Nutzerbereich" style="font-size: 30px; color: inherit; background: none; border: none; cursor: pointer">⬅️</button> <!-- Definiert eine Schaltfläche. -->
    </form> <!-- Schließt das HTML-Element „form“. -->
    <div style="position: absolute; left: 50%; transform: translateX(-50%)">&copy; 2025 Schwimmen 24h. Alle Rechte vorbehalten.</div> <!-- Definiert einen Blockcontainer. -->
    <form action="/logout" style="margin-left: auto"> <!-- Beginnt ein Eingabeformular. -->
      <button type="submit" title="Logout" style="font-size: 30px; color: inherit; background: none; border: none; cursor: pointer"> <!-- Definiert eine Schaltfläche. -->
        <i class="fa-solid fa-right-from-bracket"></i> <!-- Definiert ein Icon-Element. -->
      </button> <!-- Schließt das HTML-Element „button“. -->
    </form> <!-- Schließt das HTML-Element „form“. -->
  </footer> <!-- Schließt das HTML-Element „footer“. -->

  <script>const schwimmerNrLen = <?= (int)$schwimmerNrLen ?>;</script> <!-- Schließt den Skriptbereich. -->
  <script type="module" src="/admin.js"></script> <!-- Bindet das JavaScript-Modul der Administration ein. -->
</body> <!-- Schließt das HTML-Element „body“. -->
</html> <!-- Schließt das HTML-Element „html“. -->
