<!DOCTYPE html> <!-- Deklariert den HTML5-Dokumenttyp. -->
<html> <!-- Öffnet das HTML-Dokumentelement. -->
<head> <!-- Beginnt den Metadatenbereich des Dokuments. -->
  <meta charset="utf-8" /> <!-- Definiert Metadaten des Dokuments. -->
  <meta http-equiv="X-UA-Compatible" content="IE=edge" /> <!-- Definiert Metadaten des Dokuments. -->
  <title>Bahnenschwimmen</title> <!-- Legt den Dokumenttitel fest. -->
  <meta name="viewport" content="width=device-width, initial-scale=1" /> <!-- Definiert Metadaten des Dokuments. -->
  <link rel="stylesheet" type="text/css" media="screen" href="/main.css" /> <!-- Bindet ein externes Stylesheet oder eine Ressource ein. -->
  <link rel="stylesheet" href="/all.min.css" /> <!-- Bindet ein externes Stylesheet oder eine Ressource ein. -->
  <style> <!-- Beginnt die CSS-Regeln dieser Vorlage. -->
    :root { --swimmer-card-width: calc(<?= (int)$card_font_size ?> * 40px); } /* Definiert eine CSS-Stilregel für die Vorlage. */

    #header { /* Beginnt den Stilregelblock für den ausgewählten Bereich. */
      display: grid; /* Legt die CSS-Eigenschaft „display“ fest. */
      grid-template-columns: 1fr auto 1fr; /* Legt die CSS-Eigenschaft „grid-template-columns“ fest. */
      align-items: center; /* Legt die CSS-Eigenschaft „align-items“ fest. */
    } /* Schließt den aktuellen CSS-Regelblock. */
    #header > div:last-child { /* Beginnt den Stilregelblock für den ausgewählten Bereich. */
      display: flex; /* Legt die CSS-Eigenschaft „display“ fest. */
      justify-content: flex-end; /* Legt die CSS-Eigenschaft „justify-content“ fest. */
      align-items: center; /* Legt die CSS-Eigenschaft „align-items“ fest. */
      gap: 6px; /* Legt die CSS-Eigenschaft „gap“ fest. */
    } /* Schließt den aktuellen CSS-Regelblock. */

    @media (max-width: 600px) { /* Wendet die folgenden Stilregeln auf die angegebene Bildschirmbedingung an. */
      #header { padding: 10px; } /* Definiert eine CSS-Stilregel für die Vorlage. */
      #header h1 { font-size: 18px; letter-spacing: 0; } /* Definiert eine CSS-Stilregel für die Vorlage. */
      #header .form-group { font-size: 0.55em; } /* Definiert eine CSS-Stilregel für die Vorlage. */
      #container { /* Beginnt den Stilregelblock für den ausgewählten Bereich. */
        display: grid; /* Legt die CSS-Eigenschaft „display“ fest. */
        grid-template-columns: repeat(<?= (int)$mobile_cards_col ?>, 1fr); /* Legt die CSS-Eigenschaft „grid-template-columns“ fest. */
      } /* Schließt den aktuellen CSS-Regelblock. */
      .schwimmer { width: 100%; min-width: 0; box-sizing: border-box; } /* Definiert eine CSS-Stilregel für die Vorlage. */
    } /* Schließt den aktuellen CSS-Regelblock. */
  </style> <!-- Schließt den CSS-Bereich. -->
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
      <div style="display: flex; align-items: center; gap: 6px;"> <!-- Definiert einen Blockcontainer. -->
        <button id="schwimmerHinzufuegen" style="font-size: 30px; cursor: pointer; color: white; background: none; border: none">+</button> <!-- Definiert eine Schaltfläche. -->
        <button id="sortModusBtn" title="Sortierung umschalten" <!-- Definiert eine Schaltfläche. -->
          style="font-size: 14px; cursor: pointer; background: rgba(255,255,255,0.2); color: white; border: 1px solid rgba(255,255,255,0.5); border-radius: 6px; padding: 6px 10px;"> <!-- Zeigt den zugehörigen Textinhalt auf der Seite an. -->
          Zeit <!-- Zeigt den zugehörigen Textinhalt auf der Seite an. -->
        </button> <!-- Schließt das HTML-Element „button“. -->
      </div> <!-- Schließt das HTML-Element „div“. -->
      <div style="display: flex; flex-direction: column; font-size: 24px; color: white; text-align: center; align-items: center;"> <!-- Definiert einen Blockcontainer. -->
        <h1 id="mainHeading">24h&nbsp;Schwimmen</h1> <!-- Definiert die Hauptüberschrift. -->
        <div class="form-group"> <!-- Definiert einen Blockcontainer. -->
          <label for="bahnen" style="font-size: 0.7em;">Bahn(en):</label> <!-- Beschriftet das zugehörige Eingabeelement. -->
          <input type="text" value="<?= htmlspecialchars($clientID) ?>" id="bahnen" style="width: 10ch;" /><br /> <!-- Definiert ein Eingabefeld. -->
        </div> <!-- Schließt das HTML-Element „div“. -->
      </div> <!-- Schließt das HTML-Element „div“. -->
      <div style="display: flex; align-items: center; gap: 6px;"> <!-- Definiert einen Blockcontainer. -->
        <button id="sendenBtn" title="Ausgewählte Bahnen senden" <!-- Definiert eine Schaltfläche. -->
          style="font-size: 16px; cursor: pointer; background: #2e7d32; color: white; border: none; border-radius: 6px; padding: 6px 12px; opacity: 0.45;"> <!-- Zeigt den zugehörigen Textinhalt auf der Seite an. -->
          Senden&nbsp;<span id="sendenCount" style="background: white; color: #2e7d32; border-radius: 50%; display: inline-block; min-width: 1.4em; font-weight: bold; line-height: 1.4em;">0</span> <!-- Zeigt den zugehörigen Textinhalt auf der Seite an. -->
        </button> <!-- Schließt das HTML-Element „button“. -->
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
  <script type="module" src="/main_v2.js"></script> <!-- Schließt den Skriptbereich. -->
  <?php if ($debugfunktion): ?> <!-- Steuert die bedingte Ausgabe der Vorlage. -->
  <script> <!-- Bindet ein Skript ein oder beginnt einen Skriptblock. -->
    const DEBUG_CONFIG = { // Deklariert eine JavaScript-Variable für die folgende Logik.
      tickMs: 1000, // Führt den angegebenen JavaScript-Schritt aus.
      klickWahrscheinlichkeit: 0.6, // Führt den angegebenen JavaScript-Schritt aus.
      sendenIntervallTicks: 15, // Führt den angegebenen JavaScript-Schritt aus.
      hinzufuegenIntervallTicks: 8, // Führt den angegebenen JavaScript-Schritt aus.
      schwimmerNrMax: 350, // Führt den angegebenen JavaScript-Schritt aus.
      maxSchwimmer: 25, // Führt den angegebenen JavaScript-Schritt aus.
    }; // Schließt den aktuellen JavaScript-Block.
    let debugTimer = null; // Deklariert eine JavaScript-Variable für die folgende Logik.
    let debugTick = 0; // Deklariert eine JavaScript-Variable für die folgende Logik.
    function debugStep() { // Definiert die Funktion debugStep.
      debugTick++; // Aktualisiert einen für die Logik verwendeten Wert.
      const container = document.getElementById('container'); // Deklariert eine JavaScript-Variable für die folgende Logik.
      const schwimmerDivs = container.querySelectorAll('.schwimmer'); // Deklariert eine JavaScript-Variable für die folgende Logik.
      if (schwimmerDivs.length > 0 && Math.random() < DEBUG_CONFIG.klickWahrscheinlichkeit) { // Prüft die Bedingung für diesen JavaScript-Zweig.
        schwimmerDivs[Math.floor(Math.random() * schwimmerDivs.length)].click(); // Führt den angegebenen JavaScript-Schritt aus.
      } // Schließt den aktuellen JavaScript-Block.
      if (debugTick % DEBUG_CONFIG.sendenIntervallTicks === 0) document.getElementById('sendenBtn').click(); // Prüft die Bedingung für diesen JavaScript-Zweig.
      if (debugTick % DEBUG_CONFIG.hinzufuegenIntervallTicks === 0 && window.debugSchwimmerHinzufuegen) { // Prüft die Bedingung für diesen JavaScript-Zweig.
        window.debugSchwimmerHinzufuegen(Math.floor(Math.random() * DEBUG_CONFIG.schwimmerNrMax)); // Führt den angegebenen JavaScript-Schritt aus.
      } // Schließt den aktuellen JavaScript-Block.
      if (schwimmerDivs.length > DEBUG_CONFIG.maxSchwimmer && window.debugSchwimmerEntfernen) window.debugSchwimmerEntfernen(); // Prüft die Bedingung für diesen JavaScript-Zweig.
    } // Schließt den aktuellen JavaScript-Block.
    function toggleDebugTimer() { // Definiert die Funktion toggleDebugTimer.
      if (debugTimer) { clearInterval(debugTimer); debugTimer = null; document.getElementById("mainHeading").style.color = ""; } // Prüft die Bedingung für diesen JavaScript-Zweig.
      else { debugTick = 0; debugTimer = setInterval(debugStep, DEBUG_CONFIG.tickMs); document.getElementById("mainHeading").style.color = "green"; } // Führt den alternativen JavaScript-Zweig aus.
    } // Schließt den aktuellen JavaScript-Block.
    document.getElementById("mainHeading").addEventListener("click", () => toggleDebugTimer()); // Führt den angegebenen JavaScript-Schritt aus.
    document.addEventListener('keydown', (e) => { if (e.ctrlKey && e.key === 'd') { e.preventDefault(); toggleDebugTimer(); } }); // Führt den angegebenen JavaScript-Schritt aus.
  </script> <!-- Schließt den Skriptbereich. -->
  <?php endif; ?> <!-- Steuert die bedingte Ausgabe der Vorlage. -->
</body> <!-- Schließt das HTML-Element „body“. -->
</html> <!-- Schließt das HTML-Element „html“. -->
