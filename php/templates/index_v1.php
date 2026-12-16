<!DOCTYPE html> <!-- Deklariert den HTML5-Dokumenttyp. -->
<html> <!-- Öffnet das HTML-Dokumentelement. -->
<head> <!-- Beginnt den Metadatenbereich des Dokuments. -->
  <meta charset="utf-8" /> <!-- Definiert Metadaten des Dokuments. -->
  <meta http-equiv="X-UA-Compatible" content="IE=edge" /> <!-- Definiert Metadaten des Dokuments. -->
  <title>Bahnenschwimmen</title> <!-- Legt den Dokumenttitel fest. -->
  <meta name="viewport" content="width=device-width, initial-scale=1" /> <!-- Definiert Metadaten des Dokuments. -->
  <link rel="stylesheet" type="text/css" media="screen" href="/main.css" /> <!-- Bindet ein externes Stylesheet oder eine Ressource ein. -->
  <link rel="stylesheet" href="/all.min.css" /> <!-- Bindet ein externes Stylesheet oder eine Ressource ein. -->
  <style>:root { --swimmer-card-width: calc(<?= (int)$card_font_size ?> * 40px); }</style> <!-- Legt die Breite der Schwimmerkarten anhand der Schriftgröße fest. -->
</head> <!-- Schließt das HTML-Element „head“. -->
<body> <!-- Beginnt den sichtbaren Dokumentinhalt. -->
  <header> <!-- Beginnt den Kopfbereich der Seite. -->
    <div id="infoBar" style="display: flex"> <!-- Definiert einen Blockcontainer. -->
      <span id="serverStatus" style="display: inline-block; text-align: left"> <!-- Definiert einen Inline-Container. -->
        <span style="height: 10px; width: 10px; background-color: green; border-radius: 50%; display: inline-block; margin-right: 5px"></span> <!-- Definiert einen Inline-Container. -->
        Verbunden <!-- Zeigt den zugehörigen Textinhalt auf der Seite an. -->
      </span> <!-- Schließt das HTML-Element „span“. -->
      <span style="display: inline-block; text-align: center"> Angemeldet als: <strong><?= htmlspecialchars($userrealname) ?> (<?= htmlspecialchars($username) ?>)</strong></span> <!-- Definiert einen Inline-Container. -->
      <span style="display: inline-block; text-align: right"> Client-ID: <strong><?= htmlspecialchars($clientID) ?></strong></span> <!-- Definiert einen Inline-Container. -->
    </div> <!-- Schließt das HTML-Element „div“. -->
    <div id="header"> <!-- Definiert einen Blockcontainer. -->
      <button id="schwimmerHinzufuegen" style="font-size: 30px; cursor: pointer; color: white; background: none; border: none">+</button> <!-- Definiert eine Schaltfläche. -->
      <div style="display: flex;flex-direction: column;position: absolute; left: 50%; transform: translateX(-50%); font-size: 24px; color: white; text-align: center;"> <!-- Definiert einen Blockcontainer. -->
        <h1 id="mainHeading">24h&nbsp;Schwimmen</h1> <!-- Definiert die Hauptüberschrift. -->
        <div class="form-group"> <!-- Definiert einen Blockcontainer. -->
          <label for="bahnen" style="font-size: 0.7em;">Bahn(en):</label> <!-- Beschriftet das zugehörige Eingabeelement. -->
          <input type="text" value="<?= htmlspecialchars($clientID) ?>" id="bahnen" style="width: 10ch;" /><br /> <!-- Definiert ein Eingabefeld. -->
        </div> <!-- Schließt das HTML-Element „div“. -->
      </div> <!-- Schließt das HTML-Element „div“. -->
      <div> <!-- Definiert einen Blockcontainer. -->
        <button id="downloadJsonBtn" style="font-size: 30px; cursor: pointer; color: white; background: none; border: none"> <!-- Definiert eine Schaltfläche. -->
          <i class="fa-solid fa-download"></i> <!-- Definiert ein Icon-Element. -->
        </button> <!-- Schließt das HTML-Element „button“. -->
        <button id="toggleInfoBar" style="padding-left: 0px; font-size: 30px; cursor: pointer; color: white; background: none; border: none"> <!-- Definiert eine Schaltfläche. -->
          <i class="fa-solid fa-circle-info"></i> <!-- Definiert ein Icon-Element. -->
        </button> <!-- Schließt das HTML-Element „button“. -->
      </div> <!-- Schließt das HTML-Element „div“. -->
    </div> <!-- Schließt das HTML-Element „div“. -->
  </header> <!-- Schließt das HTML-Element „header“. -->
  <main style="padding-bottom: 60px"> <!-- Beginnt den Hauptinhalt der Seite. -->
    <div id="container"></div> <!-- Definiert einen Blockcontainer. -->
    <p id="antwort"></p> <!-- Definiert einen Textabsatz. -->
    <div id="contextMenu"> <!-- Definiert einen Blockcontainer. -->
      <ul> <!-- Beginnt eine ungeordnete Liste. -->
        <li id="rundeAbziehenOption">Runde abziehen</li> <!-- Definiert einen Listeneintrag. -->
        <li id="deleteSwimmer">Schwimmer*innen entfernen</li> <!-- Definiert einen Listeneintrag. -->
        <li id="nurEigene">Fremdbahnen entfernen</li> <!-- Definiert einen Listeneintrag. -->
      </ul> <!-- Schließt das HTML-Element „ul“. -->
    </div> <!-- Schließt das HTML-Element „div“. -->
  </main> <!-- Schließt das HTML-Element „main“. -->
  <footer style="display: flex; justify-content: space-between; align-items: center; padding: 10px"> <!-- Beginnt den Fußbereich der Seite. -->
    <?php if ($user_role === 'admin'): ?> <!-- Steuert die bedingte Ausgabe der Vorlage. -->
    <form action="/admin" method="post"> <!-- Beginnt ein Eingabeformular. -->
      <button type="submit" title="Adminbereich" style="font-size: 30px; color: inherit; background: none; border: none; cursor: pointer">⚙️</button> <!-- Definiert eine Schaltfläche. -->
    </form> <!-- Schließt das HTML-Element „form“. -->
    <?php endif; ?> <!-- Steuert die bedingte Ausgabe der Vorlage. -->
    <div style="position: absolute; left: 50%; transform: translateX(-50%)">&copy; 2025 Schwimmen 24h. Alle Rechte vorbehalten.</div> <!-- Definiert einen Blockcontainer. -->
    <form action="/logout" method="post" style="margin-left: auto"> <!-- Beginnt ein Eingabeformular. -->
      <button type="submit" title="Logout" style="font-size: 30px; color: inherit; background: none; border: none; cursor: pointer"> <!-- Definiert eine Schaltfläche. -->
        <i class="fa-solid fa-right-from-bracket"></i> <!-- Definiert ein Icon-Element. -->
      </button> <!-- Schließt das HTML-Element „button“. -->
    </form> <!-- Schließt das HTML-Element „form“. -->
  </footer> <!-- Schließt das HTML-Element „footer“. -->
  <script type="module" src="/main.js"></script> <!-- Bindet das JavaScript-Modul der Seite ein. -->
  <?php if ($debugfunktion): ?> <!-- Steuert die bedingte Ausgabe der Vorlage. -->
  <script> <!-- Bindet ein Skript ein oder beginnt einen Skriptblock. -->
    let debugTimer = null; // Deklariert eine JavaScript-Variable für die folgende Logik.
    function simulateRandomClick() { // Definiert die Funktion simulateRandomClick.
      const container = document.getElementById('container'); // Deklariert eine JavaScript-Variable für die folgende Logik.
      const children = container.querySelectorAll('div'); // Deklariert eine JavaScript-Variable für die folgende Logik.
      if (children.length === 0) return; // Prüft die Bedingung für diesen JavaScript-Zweig.
      if (Math.random() < 0.33) { // Prüft die Bedingung für diesen JavaScript-Zweig.
        const randomChild = children[Math.floor(Math.random() * children.length)]; // Deklariert eine JavaScript-Variable für die folgende Logik.
        randomChild.click(); // Führt den angegebenen JavaScript-Schritt aus.
      } // Schließt den aktuellen JavaScript-Block.
    } // Schließt den aktuellen JavaScript-Block.
    function toggleDebugTimer() { // Definiert die Funktion toggleDebugTimer.
      if (debugTimer) { // Prüft die Bedingung für diesen JavaScript-Zweig.
        clearInterval(debugTimer); debugTimer = null; // Führt den angegebenen JavaScript-Schritt aus.
        document.getElementById("mainHeading").style.color = ""; // Führt den angegebenen JavaScript-Schritt aus.
      } else { // Führt den angegebenen JavaScript-Schritt aus.
        debugTimer = setInterval(simulateRandomClick, 1000); // Aktualisiert einen für die Logik verwendeten Wert.
        document.getElementById("mainHeading").style.color = "green"; // Führt den angegebenen JavaScript-Schritt aus.
      } // Schließt den aktuellen JavaScript-Block.
    } // Schließt den aktuellen JavaScript-Block.
    document.getElementById("mainHeading").addEventListener("click", () => toggleDebugTimer()); // Führt den angegebenen JavaScript-Schritt aus.
    document.addEventListener('keydown', (e) => { if (e.ctrlKey && e.key === 'd') { e.preventDefault(); toggleDebugTimer(); } }); // Führt den angegebenen JavaScript-Schritt aus.
  </script> <!-- Schließt den Skriptbereich. -->
  <?php endif; ?> <!-- Steuert die bedingte Ausgabe der Vorlage. -->
</body> <!-- Schließt das HTML-Element „body“. -->
</html> <!-- Schließt das HTML-Element „html“. -->
