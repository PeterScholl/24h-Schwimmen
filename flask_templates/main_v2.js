import { schwimmerNummerErfragen, showStatusMessage } from './mymodals.js' // Bindet die benötigten Funktionen beziehungsweise Werte aus dem Modul ein.

const schwimmerNrLength = parseInt("{{schwimmerNrLen}}"); // Liest eine Ganzzahl für „schwimmer nr length“ aus der Eingabe.
const fadeTime = parseInt("{{fadeTime}}") || 0; // Sekunden bis Schwimmer als abgelaufen gilt (0 = deaktiviert)
const DEBUG = false; // Speichert den aus „false“ berechneten Wert in „debug“.

function logMessage(text, isSuccess = true) { // Definiert die Funktion „logMessage“ und ihren Ablauf.
    statMessages.push({ // Ruft „statMessages.push“ mit den angegebenen Argumenten auf.
        message: text, // Setzt das Objektfeld „message“ auf den angegebenen Wert (text).
        success: isSuccess, // Setzt das Objektfeld „success“ auf den angegebenen Wert (isSuccess).
        timestamp: new Date().toISOString() // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

let formIsDirty = false; // Speichert den aus „false“ berechneten Wert in „form is dirty“.
window.addEventListener('beforeunload', function (event) { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    if (formIsDirty || selectedNummern.size > 0) { // Verzweigt abhängig von der Bedingung „formIsDirty || selectedNummern.size > 0“.
        event.preventDefault(); // Ruft „event.preventDefault“ mit den angegebenen Argumenten auf.
        const message = "Es gibt ungespeicherte Änderungen. Möchten Sie die Seite wirklich verlassen?"; // Speichert den aus „"Es gibt ungespeicherte Änderungen. Möchten Sie die Seite wirklich v“ berechneten Wert in „message“.
        return message; // Gibt message an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

let verwaltete_bahnen = [7]; // Speichert den aus „[7]“ berechneten Wert in „verwaltete_bahnen“.
const input = document.getElementById("bahnen"); // Wählt das benötigte DOM-Element aus und speichert es in „input“.
if (isBahnenInputValid(input.value)) { // Verzweigt abhängig von der Bedingung „isBahnenInputValid(input.value)“.
    verwaltete_bahnen = input.value.split(",").map(s => parseInt(s.trim(), 10)); // Wandelt jedes Element der Sammlung in einen neuen Ergebniswert um.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Daten schwimmer und actions
let schwimmer = []; // Initialisiert „schwimmer“ als leere Liste.
let actions = []; // Initialisiert „actions“ als leere Liste.
let statMessages = []; // Initialisiert „stat messages“ als leere Liste.
let alleSchwimmer = {}; // Initialisiert „alle schwimmer“ als leeres Objekt.

// Ausgewählte Schwimmer (warten auf Senden)
const selectedNummern = new Map(); // nummer → ISO-Timestamp des Klickzeitpunkts

// Sortierung: 'zeit' (nach Priorität/Aktivität) oder 'nummer' (aufsteigend nach Schwimmernummer)
let sortModus = 'zeit'; // Speichert den aus „'zeit'“ berechneten Wert in „sort modus“.

let longPressTimer; // Deklariert den Timer, der einen langen Tastendruck erfasst.

document.getElementById('schwimmerHinzufuegen').addEventListener('click', promptSchwimmerHinzufuegen); // Registriert einen Ereignis-Handler für das ausgewählte Element.
document.getElementById('downloadJsonBtn').addEventListener('click', downloadJSON); // Registriert einen Ereignis-Handler für das ausgewählte Element.
document.getElementById('sendenBtn').addEventListener('click', senden); // Registriert einen Ereignis-Handler für das ausgewählte Element.

async function promptSchwimmerHinzufuegen() { // Definiert die Funktion „promptSchwimmerHinzufuegen“ und ihren Ablauf.
    var nummer = await schwimmerNummerErfragen(schwimmerNrLength); // Speichert den aus „await schwimmerNummerErfragen(schwimmerNrLength)“ berechneten Wert in „nummer“.
    console.log("Erfrage Nummer:", nummer); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.

    if (nummer == null) return; // Verzweigt abhängig von der Bedingung „nummer == null) return;“.

    if (!(nummer !== null && nummer.trim() !== "" && !isNaN(nummer))) { // Verzweigt abhängig von der Bedingung „!(nummer !== null && nummer.trim() !== "" && !isNaN(nummer))“.
        showStatusMessage("Ungültige Schwimmernummer", false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        return; // Gibt den berechneten Wert an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    schwimmerHinzufuegen(nummer); // Ruft „schwimmerHinzufuegen“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function schwimmerHinzufuegen(nummer) { // Definiert die Funktion „schwimmerHinzufuegen“ und ihren Ablauf.
    console.debug("Schwimmer Nr. ", nummer, "wird gesucht..."); // Ruft „console.debug“ mit den angegebenen Argumenten auf.

    const maxPrio = Math.max(Math.max(...schwimmer.map(s => s.prio)), 0); // Speichert den aus „Math.max(Math.max(...schwimmer.map(s => s.prio)), 0)“ berechneten Wert in „max prio“.

    const aktiver = schwimmer.find(s => s.nummer == nummer); // Speichert den aus „schwimmer.find(s => s.nummer == nummer)“ berechneten Wert in „aktiver“.
    if (aktiver) { // Verzweigt abhängig von der Bedingung „aktiver“.
        console.debug("... aktiver Schwimmer"); // Ruft „console.debug“ mit den angegebenen Argumenten auf.
        aktiver.prio = maxPrio + 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        fetchSchwimmer(nummer); // Ruft „fetchSchwimmer“ mit den angegebenen Argumenten auf.
        const bekannter = alleSchwimmer[parseInt(nummer)] ?? null; // Speichert den aus „alleSchwimmer[parseInt(nummer)] ?? null“ berechneten Wert in „bekannter“.
        if (bekannter) { // Verzweigt abhängig von der Bedingung „bekannter“.
            console.debug(`Schwimmer ${nummer} Nummer war schon vorhanden:`, bekannter); // Ruft „console.debug“ mit den angegebenen Argumenten auf.
            const scopy = { // Speichert den aus „{“ berechneten Wert in „scopy“.
                nummer: parseInt(nummer), // Setzt das Objektfeld „nummer“ auf den angegebenen Wert (parseInt(nummer)).
                vorname: bekannter.vorname, // Setzt das Objektfeld „vorname“ auf den angegebenen Wert (bekannter.vorname).
                nachname: bekannter.nachname, // Setzt das Objektfeld „nachname“ auf den angegebenen Wert (bekannter.nachname).
                bahnen: bekannter.bahnanzahl, // Setzt das Objektfeld „bahnen“ auf den angegebenen Wert (bekannter.bahnanzahl).
                aktiv: true, // Setzt das Objektfeld „aktiv“ auf den angegebenen Wert (true).
                prio: maxPrio + 1 // Setzt das Objektfeld „prio“ auf den angegebenen Wert (maxPrio + 1).
            }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            if (!bekannter.auf_bahn || !bekannter.auf_bahn in verwaltete_bahnen) { // Verzweigt abhängig von der Bedingung „!bekannter.auf_bahn || !bekannter.auf_bahn in verwaltete_bahnen“.
                scopy.aufBahn = verwaltete_bahnen[0]; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
                scopy.aufBahn = bekannter.auf_bahn; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            schwimmer.push(scopy); // Ruft „schwimmer.push“ mit den angegebenen Argumenten auf.
            actions.push({ // Ruft „actions.push“ mit den angegebenen Argumenten auf.
                kommando: "ACT", // Setzt das Objektfeld „kommando“ auf den angegebenen Wert ("ACT").
                parameter: [nummer, 1], // Übergibt die Parameter der Aktion.
                timestamp: new Date().toISOString(), // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
                transmitted: false // Setzt das Objektfeld „transmitted“ auf den angegebenen Wert (false).
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            console.debug("Schwimmer war nicht bekannt"); // Ruft „console.debug“ mit den angegebenen Argumenten auf.
            const neuer = { // Speichert den aus „{“ berechneten Wert in „neuer“.
                nummer: parseInt(nummer), // Setzt das Objektfeld „nummer“ auf den angegebenen Wert (parseInt(nummer)).
                vorname: `Schwimmer ${nummer}`, // Setzt das Objektfeld „vorname“ auf den angegebenen Wert (`Schwimmer ${nummer}`).
                nachname: '', // Setzt das Objektfeld „nachname“ auf den angegebenen Wert ('').
                bahnen: 0, // Setzt das Objektfeld „bahnen“ auf den angegebenen Wert (0).
                aufBahn: verwaltete_bahnen[0], // Setzt das Objektfeld „aufBahn“ auf den angegebenen Wert (verwaltete_bahnen[0]).
                aktiv: 1, // Setzt das Objektfeld „aktiv“ auf den angegebenen Wert (1).
                prio: maxPrio + 1 // Setzt das Objektfeld „prio“ auf den angegebenen Wert (maxPrio + 1).
            }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            schwimmer.push(neuer); // Ruft „schwimmer.push“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    render(); // Ruft „render“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function fillSchwimmerAusMeinenBahnen() { // Definiert die Funktion „fillSchwimmerAusMeinenBahnen“ und ihren Ablauf.
    const alleSchwimmerValues = Object.keys(alleSchwimmer).map(function (key) { // Speichert den aus „Object.keys(alleSchwimmer).map(function (key) {“ berechneten Wert in „alle schwimmer values“.
        return alleSchwimmer[key]; // Gibt alleSchwimmer[key] an den Aufrufer zurück.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    console.log("Alle Schwimmer Values", alleSchwimmerValues); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
    const meineSchwimmer = alleSchwimmerValues.filter(s => verwaltete_bahnen.includes(s.auf_bahn) && s.aktiv == 1); // Speichert den aus „alleSchwimmerValues.filter(s => verwaltete_bahnen.includes(s.auf_bah“ berechneten Wert in „meine schwimmer“.
    meineSchwimmer.forEach(s_neu => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        console.log("Prüfe: ", s_neu); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        if (!schwimmer.some(s => s.nummer == s_neu.nummer)) { // Verzweigt abhängig von der Bedingung „!schwimmer.some(s => s.nummer == s_neu.nummer)“.
            const scopy = { // Speichert den aus „{“ berechneten Wert in „scopy“.
                nummer: parseInt(s_neu.nummer), // Setzt das Objektfeld „nummer“ auf den angegebenen Wert (parseInt(s_neu.nummer)).
                vorname: s_neu.vorname, // Setzt das Objektfeld „vorname“ auf den angegebenen Wert (s_neu.vorname).
                nachname: s_neu.nachname, // Setzt das Objektfeld „nachname“ auf den angegebenen Wert (s_neu.nachname).
                bahnen: s_neu.bahnanzahl, // Setzt das Objektfeld „bahnen“ auf den angegebenen Wert (s_neu.bahnanzahl).
                aktiv: true, // Setzt das Objektfeld „aktiv“ auf den angegebenen Wert (true).
                aufBahn: s_neu.auf_bahn, // Setzt das Objektfeld „aufBahn“ auf den angegebenen Wert (s_neu.auf_bahn).
                prio: 0 // Setzt das Objektfeld „prio“ auf den angegebenen Wert (0).
            }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            schwimmer.push(scopy); // Ruft „schwimmer.push“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function toggleInfoBar() { // Definiert die Funktion „toggleInfoBar“ und ihren Ablauf.
    const infoBar = document.getElementById("infoBar"); // Wählt das benötigte DOM-Element aus und speichert es in „info bar“.
    if (infoBar.style.display === "none" || infoBar.style.display === "") { // Verzweigt abhängig von der Bedingung „infoBar.style.display === "none" || infoBar.style.display === ""“.
        infoBar.style.display = "flex"; // Ändert die Darstellung des ausgewählten Elements.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        infoBar.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function downloadJSON() { // Definiert die Funktion „downloadJSON“ und ihren Ablauf.
    const data = { "schwimmer": schwimmer, "alleSchwimmer": alleSchwimmer, "actions": actions, "statMessages": statMessages }; // Speichert den aus „{ "schwimmer": schwimmer, "alleSchwimmer": alleSchwimmer, "actions":“ berechneten Wert in „data“.
    const jsonString = JSON.stringify(data, null, 2); // Serialisiert die Daten für „json string“ als JSON.
    const blob = new Blob([jsonString], { type: "application/json" }); // Speichert den aus „new Blob([jsonString], { type: "application/json" })“ berechneten Wert in „blob“.
    const url = URL.createObjectURL(blob); // Speichert den aus „URL.createObjectURL(blob)“ berechneten Wert in „url“.
    const link = document.createElement("a"); // Speichert den aus „document.createElement("a")“ berechneten Wert in „link“.
    link.href = url; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    link.download = "24hschwimmen.json"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    document.body.appendChild(link); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    link.click(); // Ruft „link.click“ mit den angegebenen Argumenten auf.
    document.body.removeChild(link); // Ruft „document.body.removeChild“ mit den angegebenen Argumenten auf.
    URL.revokeObjectURL(url); // Ruft „URL.revokeObjectURL“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function isBahnenInputValid(value) { // Definiert die Funktion „isBahnenInputValid“ und ihren Ablauf.
    return /^(\d+(,\d+)*)$/.test(value.trim()); // Gibt /^(\d+(,\d+)*)$/.test(value.trim()) an den Aufrufer zurück.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function checkBahnenInput() { // Definiert die Funktion „checkBahnenInput“ und ihren Ablauf.
    const input = document.getElementById("bahnen"); // Wählt das benötigte DOM-Element aus und speichert es in „input“.
    if (isBahnenInputValid(input.value)) { // Verzweigt abhängig von der Bedingung „isBahnenInputValid(input.value)“.
        input.style.backgroundColor = ""; // Ändert die Darstellung des ausgewählten Elements.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        input.style.backgroundColor = "#fdd"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function parseBahnenInput() { // Definiert die Funktion „parseBahnenInput“ und ihren Ablauf.
    const input = document.getElementById("bahnen"); // Wählt das benötigte DOM-Element aus und speichert es in „input“.
    if (isBahnenInputValid(input.value)) { // Verzweigt abhängig von der Bedingung „isBahnenInputValid(input.value)“.
        input.blur(); // Ruft „input.blur“ mit den angegebenen Argumenten auf.
        const zahlen = input.value.split(",").map(s => parseInt(s.trim(), 10)); // Speichert den aus „input.value.split(",").map(s => parseInt(s.trim(), 10))“ berechneten Wert in „zahlen“.
        verwaltete_bahnen = zahlen; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        showStatusMessage("Bahnen geändert", true, 1000); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        fetchSchwimmerVonBahnen(); // Ruft „fetchSchwimmerVonBahnen“ mit den angegebenen Argumenten auf.
        fillSchwimmerAusMeinenBahnen(); // Ruft „fillSchwimmerAusMeinenBahnen“ mit den angegebenen Argumenten auf.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        showStatusMessage("Ungültiges Format! Bitte nur Zahlen, getrennt durch Kommas.", false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        input.value = verwaltete_bahnen.join(','); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        checkBahnenInput(); // Ruft „checkBahnenInput“ mit den angegebenen Argumenten auf.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

const contextMenu = document.getElementById("contextMenu"); // Wählt das benötigte DOM-Element aus und speichert es in „context menu“.
let clickedDiv = null; // Speichert den aus „null“ berechneten Wert in „clicked div“.

// **********************************************************
//   Behandlung und Verarbeitung der DIV-Darstellung
// **********************************************************
const container = document.getElementById('container'); // Wählt das benötigte DOM-Element aus und speichert es in „container“.

// Senden-Button: Anzahl ausgewählter Schwimmer anzeigen
function updateSendenButton() { // Definiert die Funktion „updateSendenButton“ und ihren Ablauf.
    const count = selectedNummern.size; // Speichert den aus „selectedNummern.size“ berechneten Wert in „count“.
    document.getElementById('sendenCount').textContent = count; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    document.getElementById('sendenBtn').style.opacity = count > 0 ? '1' : '0.4'; // Ändert die Darstellung des ausgewählten Elements.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Alle ausgewählten Schwimmer verarbeiten und zum Server senden
function senden() { // Definiert die Funktion „senden“ und ihren Ablauf.
    // Abgelaufene Schwimmer: prio >= fadeTime und nicht manuell ausgewählt
    const expiredNummern = (fadeTime > 0) // Speichert den aus „(fadeTime > 0)“ berechneten Wert in „expired nummern“.
        ? schwimmer.filter(s => s.prio >= fadeTime && !selectedNummern.has(s.nummer)).map(s => s.nummer) // Wandelt jedes Element der Sammlung in einen neuen Ergebniswert um.
        : []; // Setzt den mehrzeiligen Ausdruck fort: „: [];“.

    if (selectedNummern.size === 0 && expiredNummern.length === 0) return; // Verzweigt abhängig von der Bedingung „selectedNummern.size === 0 && expiredNummern.length === 0) return;“.

    // Abgelaufene Schwimmer automatisch entfernen (wie Wischen nach links)
    expiredNummern.forEach(nummer => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        const div = container.querySelector(`.schwimmer[data-nummer="${nummer}"]`); // Wählt das benötigte DOM-Element aus und speichert es in „div“.
        if (div) removeSchwimmerDiv(div, true, false); // Verzweigt abhängig von der Bedingung „div) removeSchwimmerDiv(div, true, false);“.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    // Ausgewählte Schwimmer verarbeiten
    selectedNummern.forEach((clickTimestamp, nummer) => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        const s_data = schwimmer.find(s => s.nummer == nummer); // Speichert den aus „schwimmer.find(s => s.nummer == nummer)“ berechneten Wert in „s_data“.
        if (s_data) { // Verzweigt abhängig von der Bedingung „s_data“.
            if (!s_data.aufBahn || !verwaltete_bahnen.includes(s_data.aufBahn)) { // Verzweigt abhängig von der Bedingung „!s_data.aufBahn || !verwaltete_bahnen.includes(s_data.aufBahn)“.
                s_data.aufBahn = verwaltete_bahnen[0]; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            s_data.prio = 0; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            s_data.bahnen = Math.max(s_data.bahnen, alleSchwimmer[nummer] ? alleSchwimmer[nummer].bahnanzahl : 0); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            s_data.bahnen += 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            actions.push({ // Ruft „actions.push“ mit den angegebenen Argumenten auf.
                kommando: "ADD", // Setzt das Objektfeld „kommando“ auf den angegebenen Wert ("ADD").
                parameter: [nummer, 1, s_data.aufBahn], // Übergibt die Parameter der Aktion.
                timestamp: clickTimestamp, // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
                transmitted: false // Setzt das Objektfeld „transmitted“ auf den angegebenen Wert (false).
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    selectedNummern.clear(); // Ruft „selectedNummern.clear“ mit den angegebenen Argumenten auf.
    updateFormIsDirty(true); // Ruft „updateFormIsDirty“ mit den angegebenen Argumenten auf.
    render(); // Ruft „render“ mit den angegebenen Argumenten auf.
    transmitActions(); // Ruft „transmitActions“ mit den angegebenen Argumenten auf.
    updateSendenButton(); // Ruft „updateSendenButton“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Klick auf Schwimmer-Div: auswählen / abwählen
container.addEventListener('click', (event) => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    const clicked_schwimmer = event.target.closest('.schwimmer'); // Speichert den aus „event.target.closest('.schwimmer')“ berechneten Wert in „clicked_schwimmer“.
    if (!clicked_schwimmer || !container.contains(clicked_schwimmer)) return; // Verzweigt abhängig von der Bedingung „!clicked_schwimmer || !container.contains(clicked_schwimmer)) return;“.

    const nummer = parseInt(clicked_schwimmer.dataset.nummer); // Liest eine Ganzzahl für „nummer“ aus der Eingabe.

    if (selectedNummern.has(nummer)) { // Verzweigt abhängig von der Bedingung „selectedNummern.has(nummer)“.
        // Abwählen
        selectedNummern.delete(nummer); // Ruft „selectedNummern.delete“ mit den angegebenen Argumenten auf.
        clicked_schwimmer.classList.remove('selected'); // Entfernt das Element aus dem DOM.
        // Hintergrundfarbe wiederherstellen
        const s_data = schwimmer.find(s => s.nummer == nummer); // Speichert den aus „schwimmer.find(s => s.nummer == nummer)“ berechneten Wert in „s_data“.
        if (s_data && !verwaltete_bahnen.includes(s_data.aufBahn)) { // Verzweigt abhängig von der Bedingung „s_data && !verwaltete_bahnen.includes(s_data.aufBahn)“.
            clicked_schwimmer.style.backgroundColor = "#b8d4ea"; // Ändert die Darstellung des ausgewählten Elements.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            clicked_schwimmer.style.removeProperty("background-color"); // Ruft „clicked_schwimmer.style.removeProperty“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        // Auswählen
        selectedNummern.set(nummer, new Date().toISOString()); // Ruft „selectedNummern.set“ mit den angegebenen Argumenten auf.
        clicked_schwimmer.classList.add('selected'); // Ruft „clicked_schwimmer.classList.add“ mit den angegebenen Argumenten auf.
        clicked_schwimmer.style.removeProperty("background-color"); // CSS-Klasse übernimmt Farbe
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    updateSendenButton(); // Ruft „updateSendenButton“ mit den angegebenen Argumenten auf.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Kontextmenü bei Rechtsklick auf Schwimmer div
container.addEventListener('contextmenu', function (event) { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    const clicked_schwimmer = event.target.closest('.schwimmer'); // Speichert den aus „event.target.closest('.schwimmer')“ berechneten Wert in „clicked_schwimmer“.
    if (!clicked_schwimmer || !container.contains(clicked_schwimmer)) return; // Verzweigt abhängig von der Bedingung „!clicked_schwimmer || !container.contains(clicked_schwimmer)) return;“.

    event.preventDefault(); // Ruft „event.preventDefault“ mit den angegebenen Argumenten auf.
    clickedDiv = clicked_schwimmer; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    showSchwimmerContextMenu(event.pageX, event.pageY); // Ruft „showSchwimmerContextMenu“ mit den angegebenen Argumenten auf.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

document.addEventListener("click", function (e) { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    if (!contextMenu.contains(e.target)) { // Verzweigt abhängig von der Bedingung „!contextMenu.contains(e.target)“.
        contextMenu.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
document.addEventListener("contextmenu", function (e) { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    const clicked_schwimmer = e.target.closest('.schwimmer'); // Speichert den aus „e.target.closest('.schwimmer')“ berechneten Wert in „clicked_schwimmer“.
    if (!clicked_schwimmer || !container.contains(clicked_schwimmer)) { // Verzweigt abhängig von der Bedingung „!clicked_schwimmer || !container.contains(clicked_schwimmer)“.
        contextMenu.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function showSchwimmerContextMenu(x, y) { // Definiert die Funktion „showSchwimmerContextMenu“ und ihren Ablauf.
    const nurEigene = document.getElementById("nurEigene"); // Wählt das benötigte DOM-Element aus und speichert es in „nur eigene“.
    if (schwimmer.some(s => !verwaltete_bahnen.includes(s.aufBahn))) { // Verzweigt abhängig von der Bedingung „schwimmer.some(s => !verwaltete_bahnen.includes(s.aufBahn))“.
        nurEigene.style.display = "block"; // Ändert die Darstellung des ausgewählten Elements.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        nurEigene.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    const s_data = schwimmer.find(s => s.nummer == parseInt(clickedDiv.dataset.nummer)); // Speichert den aus „schwimmer.find(s => s.nummer == parseInt(clickedDiv.dataset.nummer))“ berechneten Wert in „s_data“.
    const bahnAbziehen = document.getElementById("rundeAbziehenOption"); // Wählt das benötigte DOM-Element aus und speichert es in „bahn abziehen“.
    if (!s_data || s_data.bahnen <= 0) { // Verzweigt abhängig von der Bedingung „!s_data || s_data.bahnen <= 0“.
        bahnAbziehen.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        bahnAbziehen.style.display = "block"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    contextMenu.style.display = "block"; // Ändert die Darstellung des ausgewählten Elements.
    contextMenu.style.top = "0px"; // Ändert die Darstellung des ausgewählten Elements.
    contextMenu.style.left = "0px"; // Ändert die Darstellung des ausgewählten Elements.

    const menuWidth = contextMenu.offsetWidth; // Speichert den aus „contextMenu.offsetWidth“ berechneten Wert in „menu width“.
    const menuHeight = contextMenu.offsetHeight; // Speichert den aus „contextMenu.offsetHeight“ berechneten Wert in „menu height“.
    const viewportWidth = window.innerWidth; // Speichert den aus „window.innerWidth“ berechneten Wert in „viewport width“.
    const viewportHeight = window.innerHeight; // Speichert den aus „window.innerHeight“ berechneten Wert in „viewport height“.

    const posX = (x + menuWidth > viewportWidth) ? viewportWidth - menuWidth - 5 : x; // Speichert den aus „(x + menuWidth > viewportWidth) ? viewportWidth - menuWidth - 5 : x“ berechneten Wert in „pos x“.
    const posY = (y + menuHeight > viewportHeight) ? viewportHeight - menuHeight - 5 : y; // Speichert den aus „(y + menuHeight > viewportHeight) ? viewportHeight - menuHeight - 5 “ berechneten Wert in „pos y“.

    contextMenu.style.left = `${Math.max(posX, 0)}px`; // Ändert die Darstellung des ausgewählten Elements.
    contextMenu.style.top = `${Math.max(posY, 0)}px`; // Ändert die Darstellung des ausgewählten Elements.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function addSwipeHandler(div) { // Definiert die Funktion „addSwipeHandler“ und ihren Ablauf.
    let startX = 0; // Speichert den aus „0“ berechneten Wert in „start x“.
    let swipedleft = false; // Speichert den aus „false“ berechneten Wert in „swipedleft“.
    let swipedright = false; // Speichert den aus „false“ berechneten Wert in „swipedright“.
    const threshold = 70; // px bis Aktion ausgelöst wird

    function resetDiv() { // Definiert die Funktion „resetDiv“ und ihren Ablauf.
        div.style.transition = 'transform 0.2s ease, background-color 0.2s ease'; // Ändert die Darstellung des ausgewählten Elements.
        div.style.transform = 'translateX(0)'; // Ändert die Darstellung des ausgewählten Elements.
        div.style.backgroundColor = ''; // Ändert die Darstellung des ausgewählten Elements.
        div.style.zIndex = ''; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    div.addEventListener('touchstart', e => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        longPressTimer = setTimeout(() => { // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            showSchwimmerContextMenu(e.touches[0].clientX, e.touches[0].clientY); // Ruft „showSchwimmerContextMenu“ mit den angegebenen Argumenten auf.
        }, 600); // Setzt den mehrzeiligen Ausdruck fort: „}, 600);“.

        swipedleft = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        swipedright = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        div.dataset.swiping = "true"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        startX = e.touches[0].clientX; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        div.style.zIndex = '1000'; // Ändert die Darstellung des ausgewählten Elements.
        div.style.transition = 'none'; // Ändert die Darstellung des ausgewählten Elements.
    }, { passive: false }); // Setzt den mehrzeiligen Ausdruck fort: „}, { passive: false });“.

    div.addEventListener('touchmove', e => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        clearTimeout(longPressTimer); // Ruft „clearTimeout“ mit den angegebenen Argumenten auf.
        e.preventDefault(); // Ruft „e.preventDefault“ mit den angegebenen Argumenten auf.
        if (div.dataset.swiping != "true") return; // Verzweigt abhängig von der Bedingung „div.dataset.swiping != "true") return;“.

        const deltaX = e.touches[0].clientX - startX; // Speichert den aus „e.touches[0].clientX - startX“ berechneten Wert in „delta x“.
        // Horizontale Bewegung begrenzen
        const clamped = Math.max(-220, Math.min(220, deltaX)); // Speichert den aus „Math.max(-220, Math.min(220, deltaX))“ berechneten Wert in „clamped“.
        div.style.transform = `translateX(${clamped}px)`; // Ändert die Darstellung des ausgewählten Elements.

        if (clamped < -threshold) { // Verzweigt abhängig von der Bedingung „clamped < -threshold“.
            div.style.backgroundColor = '#ef9a9a'; // helles Rot
            swipedleft = true; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            swipedright = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        } else if (clamped > threshold) { // Prüft nach dem vorherigen Zweig eine weitere Bedingung.
            div.style.backgroundColor = '#a5d6a7'; // helles Grün
            swipedright = true; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            swipedleft = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            div.style.backgroundColor = ''; // Ändert die Darstellung des ausgewählten Elements.
            swipedleft = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            swipedright = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }, { passive: false }); // Setzt den mehrzeiligen Ausdruck fort: „}, { passive: false });“.

    div.addEventListener('touchend', () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        clearTimeout(longPressTimer); // Ruft „clearTimeout“ mit den angegebenen Argumenten auf.
        if (div.dataset.swiping != "true") return; // Verzweigt abhängig von der Bedingung „div.dataset.swiping != "true") return;“.
        delete div.dataset.swiping; // Entfernt die Kennzeichnung des abgeschlossenen Wischvorgangs.

        if (swipedleft) { // Verzweigt abhängig von der Bedingung „swipedleft“.
            swipedleft = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            // Karte nach links herausschieben, dann entfernen
            div.style.transition = 'transform 0.25s ease, opacity 0.25s ease'; // Ändert die Darstellung des ausgewählten Elements.
            div.style.transform = 'translateX(-130%)'; // Ändert die Darstellung des ausgewählten Elements.
            div.style.opacity = '0'; // Ändert die Darstellung des ausgewählten Elements.
            setTimeout(() => removeSchwimmerDiv(div), 260); // Ruft „setTimeout“ mit den angegebenen Argumenten auf.
        } else if (swipedright) { // Prüft nach dem vorherigen Zweig eine weitere Bedingung.
            swipedright = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            schwimmer.forEach(s => { if (s.nummer === parseInt(div.dataset.nummer)) s.prio = 0; }); // Wendet die angegebene Verarbeitung auf jedes Element an.
            // Karte zurückfedern, dann Neuordnung via FLIP-Animation in render()
            resetDiv(); // Ruft „resetDiv“ mit den angegebenen Argumenten auf.
            setTimeout(() => render(), 220); // Ruft „setTimeout“ mit den angegebenen Argumenten auf.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            resetDiv(); // Ruft „resetDiv“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function removeSchwimmerDiv(div, setinactive = true, dorender = true) { // Definiert die Funktion „removeSchwimmerDiv“ und ihren Ablauf.
    div.style.opacity = 0; // Ändert die Darstellung des ausgewählten Elements.
    const nummer = parseInt(div.dataset.nummer); // Liest eine Ganzzahl für „nummer“ aus der Eingabe.
    selectedNummern.delete(nummer); // Ruft „selectedNummern.delete“ mit den angegebenen Argumenten auf.
    updateSendenButton(); // Ruft „updateSendenButton“ mit den angegebenen Argumenten auf.
    const index = schwimmer.findIndex(s => parseInt(s.nummer) == nummer); // Speichert den aus „schwimmer.findIndex(s => parseInt(s.nummer) == nummer)“ berechneten Wert in „index“.
    if (index !== -1) { // Verzweigt abhängig von der Bedingung „index !== -1“.
        let entfernterSchwimmer = schwimmer[index]; // Speichert den aus „schwimmer[index]“ berechneten Wert in „entfernter schwimmer“.
        schwimmer.splice(index, 1); // Ruft „schwimmer.splice“ mit den angegebenen Argumenten auf.
        if (alleSchwimmer[entfernterSchwimmer.nummer]) { // Verzweigt abhängig von der Bedingung „alleSchwimmer[entfernterSchwimmer.nummer]“.
            alleSchwimmer[entfernterSchwimmer.nummer].bahnanzahl = Math.max(alleSchwimmer[entfernterSchwimmer.nummer].bahnanzahl, entfernterSchwimmer.bahnen); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        if (setinactive) { // Verzweigt abhängig von der Bedingung „setinactive“.
            if (alleSchwimmer[entfernterSchwimmer.nummer]) alleSchwimmer[entfernterSchwimmer.nummer].aktiv = 0; // Verzweigt abhängig von der Bedingung „alleSchwimmer[entfernterSchwimmer.nummer]) alleSchwimmer[entfernterSchwimmer.nummer].aktiv = 0;“.
            actions.push({ // Ruft „actions.push“ mit den angegebenen Argumenten auf.
                kommando: "ACT", // Setzt das Objektfeld „kommando“ auf den angegebenen Wert ("ACT").
                parameter: [entfernterSchwimmer.nummer, 0], // Übergibt die Parameter der Aktion.
                timestamp: new Date().toISOString(), // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
                transmitted: false // Setzt das Objektfeld „transmitted“ auf den angegebenen Wert (false).
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            updateFormIsDirty(true); // Ruft „updateFormIsDirty“ mit den angegebenen Argumenten auf.
            transmitActions(); // Ruft „transmitActions“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    if (dorender) render(); // Verzweigt abhängig von der Bedingung „dorender) render();“.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function render() { // Definiert die Funktion „render“ und ihren Ablauf.
    const container = document.getElementById("container"); // Wählt das benötigte DOM-Element aus und speichert es in „container“.

    const firstRects = new Map(); // Initialisiert „first rects“ als Sammlung für zugeordnete beziehungsweise eindeutige Werte.
    const existingDivs = new Map(); // Initialisiert „existing divs“ als Sammlung für zugeordnete beziehungsweise eindeutige Werte.
    container.querySelectorAll(".schwimmer").forEach(div => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        firstRects.set(div.dataset.nummer, div.getBoundingClientRect()); // Ruft „firstRects.set“ mit den angegebenen Argumenten auf.
        existingDivs.set(Number(div.dataset.nummer), div); // Ruft „existingDivs.set“ mit den angegebenen Argumenten auf.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    // insertBefore(div, firstChild) kehrt die Reihenfolge um →
    // für 'nummer' absteigend sortieren, damit DOM aufsteigend (000 zuerst) erscheint
    const sortedSchwimmer = sortModus === 'nummer' // Speichert den aus „sortModus === 'nummer'“ berechneten Wert in „sorted schwimmer“.
        ? [...schwimmer].sort((a, b) => b.nummer - a.nummer) // Setzt den mehrzeiligen Ausdruck fort: „? [...schwimmer].sort((a, b) => b.nummer - a.nummer)“.
        : [...schwimmer].sort((a, b) => a.prio - b.prio); // Setzt den mehrzeiligen Ausdruck fort: „: [...schwimmer].sort((a, b) => a.prio - b.prio);“.
    const aktuelleSNummern = new Set(sortedSchwimmer.map(s => s.nummer)); // Initialisiert „aktuelle snummern“ als Sammlung für zugeordnete beziehungsweise eindeutige Werte.

    existingDivs.forEach((div, nummer) => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        if (!aktuelleSNummern.has(nummer)) { // Verzweigt abhängig von der Bedingung „!aktuelleSNummern.has(nummer)“.
            div.classList.add("fade-out"); // Ruft „div.classList.add“ mit den angegebenen Argumenten auf.
            div.style.transition = "opacity 300ms, transform 300ms"; // Ändert die Darstellung des ausgewählten Elements.
            div.style.opacity = 0; // Ändert die Darstellung des ausgewählten Elements.
            div.style.transform = "scale(0.9)"; // Ändert die Darstellung des ausgewählten Elements.
            setTimeout(() => div.remove(), 300); // Entfernt das Element aus dem DOM.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    sortedSchwimmer.forEach((s) => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        let div = existingDivs.get(s.nummer); // Speichert den aus „existingDivs.get(s.nummer)“ berechneten Wert in „div“.

        if (!div) { // Verzweigt abhängig von der Bedingung „!div“.
            div = document.createElement("div"); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            div.className = "schwimmer"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            div.dataset.nummer = s.nummer; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            container.appendChild(div); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            addSwipeHandler(div); // Ruft „addSwipeHandler“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        div.dataset.prio = s.prio ?? 0; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        if (div.dataset.swiping !== "true") { // Verzweigt abhängig von der Bedingung „div.dataset.swiping !== "true"“.
            const snummer = schwimmerNrLength > 0 ? String(s.nummer).padStart(schwimmerNrLength, '0') : s.nummer; // Speichert den aus „schwimmerNrLength > 0 ? String(s.nummer).padStart(schwimmerNrLength,“ berechneten Wert in „snummer“.

            div.innerHTML = `
                <div class="nummer">${snummer}</div>
                <div class="info">
                    <span class="name">${s.vorname}</span>
                    <span class="bahnen">(${s.bahnen})</span>
                    ${DEBUG ? `<span class="prio">Prio: ${s.prio}</span>` : ""}
                </div>
            `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.

            // Auswahlzustand und Hintergrundfarbe setzen
            const isSelected = selectedNummern.has(s.nummer); // Speichert den aus „selectedNummern.has(s.nummer)“ berechneten Wert in „is selected“.
            const isExpired = fadeTime > 0 && s.prio >= fadeTime; // Speichert den aus „fadeTime > 0 && s.prio >= fadeTime“ berechneten Wert in „is expired“.
            div.classList.toggle('selected', isSelected); // Ruft „div.classList.toggle“ mit den angegebenen Argumenten auf.
            div.classList.toggle('expired', isExpired && !isSelected); // Ruft „div.classList.toggle“ mit den angegebenen Argumenten auf.
            if (isSelected) { // Verzweigt abhängig von der Bedingung „isSelected“.
                div.style.removeProperty("background-color"); // CSS-Klasse übernimmt Farbe
            } else if (isExpired) { // Prüft nach dem vorherigen Zweig eine weitere Bedingung.
                div.style.removeProperty("background-color"); // .expired CSS-Klasse übernimmt Farbe
            } else if (!verwaltete_bahnen.includes(s.aufBahn)) { // Prüft nach dem vorherigen Zweig eine weitere Bedingung.
                div.style.backgroundColor = "#b8d4ea"; // Ändert die Darstellung des ausgewählten Elements.
            } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
                div.style.removeProperty("background-color"); // Ruft „div.style.removeProperty“ mit den angegebenen Argumenten auf.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        container.insertBefore(div, container.firstChild); // Ruft „container.insertBefore“ mit den angegebenen Argumenten auf.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    container.querySelectorAll(".schwimmer").forEach(div => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        const nummer = div.dataset.nummer; // Speichert den aus „div.dataset.nummer“ berechneten Wert in „nummer“.
        const first = firstRects.get(nummer); // Speichert den aus „firstRects.get(nummer)“ berechneten Wert in „first“.
        const last = div.getBoundingClientRect(); // Speichert den aus „div.getBoundingClientRect()“ berechneten Wert in „last“.

        if (first && !div.classList.contains("fade-out")) { // Verzweigt abhängig von der Bedingung „first && !div.classList.contains("fade-out")“.
            const dx = first.left - last.left; // Speichert den aus „first.left - last.left“ berechneten Wert in „dx“.
            const dy = first.top - last.top; // Speichert den aus „first.top - last.top“ berechneten Wert in „dy“.

            if (dx !== 0 || dy !== 0) { // Verzweigt abhängig von der Bedingung „dx !== 0 || dy !== 0“.
                div.animate([ // Ruft „div.animate“ mit den angegebenen Argumenten auf.
                    { transform: `translate(${dx}px, ${dy}px)` }, // Legt den Transformationswert für diesen Animationsschritt fest.
                    { transform: 'translate(0, 0)' } // Legt den Transformationswert für diesen Animationsschritt fest.
                ], { // Schließt die Animationsschritte und beginnt die Optionen der Animation.
                    duration: 300, // Setzt das Objektfeld „duration“ auf den angegebenen Wert (300).
                    easing: 'ease' // Setzt das Objektfeld „easing“ auf den angegebenen Wert ('ease').
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Sekündliches auffrischen der darstellung
const interval = 1000; // Speichert den aus „1000“ berechneten Wert in „interval“.
setInterval(() => { // Ruft „setInterval“ mit den angegebenen Argumenten auf.
    schwimmer.forEach((s) => (s.prio += interval / 1000)); // Wendet die angegebene Verarbeitung auf jedes Element an.
    render(); // Ruft „render“ mit den angegebenen Argumenten auf.
}, interval); // Schließt den Timer-Callback und übergibt das Intervall an den Timer.

// ----------------------------------------------------------
//  ENDE  Behandlung und Verarbeitung der DIV-Darstellung
// ----------------------------------------------------------

// **********************************************************
//  DATENAUSTAUSCH mit dem Server
// **********************************************************
let isFetching = false; // Speichert den aus „false“ berechneten Wert in „is fetching“.
let server_verbunden = true; // Speichert den aus „true“ berechneten Wert in „server_verbunden“.

async function transmitActions() { // Definiert die Funktion „transmitActions“ und ihren Ablauf.
    if (isFetching) return; // Verzweigt abhängig von der Bedingung „isFetching) return;“.
    const pending = actions.filter(a => !a.transmitted); // Speichert den aus „actions.filter(a => !a.transmitted)“ berechneten Wert in „pending“.
    if (pending.length === 0) return; // Verzweigt abhängig von der Bedingung „pending.length === 0) return;“.

    try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
        console.log("transmit Action"); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        isFetching = true; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        const controller = new AbortController(); // Speichert den aus „new AbortController()“ berechneten Wert in „controller“.
        const timeoutId = setTimeout(() => controller.abort(), 3000); // Speichert den aus „setTimeout(() => controller.abort(), 3000)“ berechneten Wert in „timeout id“.

        const response = await fetch('/action', { // Startet die HTTP-Anfrage und speichert die Antwort in „response“.
            method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
            headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
            body: JSON.stringify(pending), // Übergibt den serialisierten Inhalt im Anfragekörper.
            signal: controller.signal // Setzt das Objektfeld „signal“ auf den angegebenen Wert (controller.signal).
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        clearTimeout(timeoutId); // Ruft „clearTimeout“ mit den angegebenen Argumenten auf.

        if (response.ok) { // Verzweigt abhängig von der Bedingung „response.ok“.
            pending.forEach(a => a.transmitted = true); // Wendet die angegebene Verarbeitung auf jedes Element an.
            const resp = await response.json(); // Liest die JSON-Antwort aus und speichert sie in „resp“.
            if (resp["updates"]) parseUpdates(resp); // Verzweigt abhängig von der Bedingung „resp["updates"]) parseUpdates(resp);“.
            if (resp["results"]) showResultErrors(resp["results"]); // Verzweigt abhängig von der Bedingung „resp["results"]) showResultErrors(resp["results"]);“.
            updateFormIsDirty(false); // Ruft „updateFormIsDirty“ mit den angegebenen Argumenten auf.
            updateServerStatus(true); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            updateServerStatus(false); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } catch (error) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
        console.log("Error on transmit", error); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        updateServerStatus(false); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
    } finally { // Beginnt den Abschlussblock, der unabhängig vom Fehlerfall ausgeführt wird.
        isFetching = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function redrawStatusBar() { // Definiert die Funktion „redrawStatusBar“ und ihren Ablauf.
    const statusspan = document.getElementById('serverStatus'); // Wählt das benötigte DOM-Element aus und speichert es in „statusspan“.
    if (server_verbunden) { // Verzweigt abhängig von der Bedingung „server_verbunden“.
        statusspan.innerHTML = `
            <span style="height: 10px; width: 10px; background-color: ${formIsDirty ? 'yellow' : 'green'}; border-radius: 50%; display: inline-block; margin-right: 5px">
            </span> Verbunden
            `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        statusspan.innerHTML = `
            <span style="height: 10px; width: 10px; background-color: red; border-radius: 50%; display: inline-block; margin-right: 5px">
            </span> Nicht Verbunden
            `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function updateServerStatus(neu) { // Definiert die Funktion „updateServerStatus“ und ihren Ablauf.
    if (server_verbunden != neu) { // Verzweigt abhängig von der Bedingung „server_verbunden != neu“.
        server_verbunden = neu; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        logMessage(neu ? "Server wieder verbunden" : "Serververbindung verloren", neu); // Ruft „logMessage“ mit den angegebenen Argumenten auf.
        showStatusMessage(neu ? "Server wieder verbunden" : "Serververbindung verloren", neu); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        redrawStatusBar(); // Ruft „redrawStatusBar“ mit den angegebenen Argumenten auf.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function updateFormIsDirty(neu) { // Definiert die Funktion „updateFormIsDirty“ und ihren Ablauf.
    if (formIsDirty != neu) { // Verzweigt abhängig von der Bedingung „formIsDirty != neu“.
        formIsDirty = neu; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        redrawStatusBar(); // Ruft „redrawStatusBar“ mit den angegebenen Argumenten auf.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

async function fetchSchwimmer(id = -1) { // Definiert die Funktion „fetchSchwimmer“ und ihren Ablauf.
    try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
        console.log("Schwimmer holen"); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        const controller = new AbortController(); // Speichert den aus „new AbortController()“ berechneten Wert in „controller“.
        const timeoutId = setTimeout(() => controller.abort(), 3000); // Speichert den aus „setTimeout(() => controller.abort(), 3000)“ berechneten Wert in „timeout id“.
        const parameters = (id == -1) ? [] : [id]; // Initialisiert „parameters“ als leere Liste.

        const response = await fetch('/action', { // Startet die HTTP-Anfrage und speichert die Antwort in „response“.
            method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
            headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
            body: JSON.stringify([{ 'kommando': "GET", 'parameter': parameters, 'timestamp': new Date().toISOString() }]), // Übergibt den serialisierten Inhalt im Anfragekörper.
            signal: controller.signal // Setzt das Objektfeld „signal“ auf den angegebenen Wert (controller.signal).
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        clearTimeout(timeoutId); // Ruft „clearTimeout“ mit den angegebenen Argumenten auf.

        if (response.ok) { // Verzweigt abhängig von der Bedingung „response.ok“.
            const resp = await response.json(); // Liest die JSON-Antwort aus und speichert sie in „resp“.
            console.log(resp); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            if (resp["updates"]) parseUpdates(resp); // Verzweigt abhängig von der Bedingung „resp["updates"]) parseUpdates(resp);“.
            updateServerStatus(true); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            updateServerStatus(false); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } catch (error) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
        console.log(`Error on fetchSchwimmer mit ID ${id}`, error); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        updateServerStatus(false); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

async function fetchSchwimmerVonBahnen() { // Definiert die Funktion „fetchSchwimmerVonBahnen“ und ihren Ablauf.
    try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
        console.log(`Schwimmer von Bahnen ${verwaltete_bahnen} holen`); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        const controller = new AbortController(); // Speichert den aus „new AbortController()“ berechneten Wert in „controller“.
        const timeoutId = setTimeout(() => controller.abort(), 3000); // Speichert den aus „setTimeout(() => controller.abort(), 3000)“ berechneten Wert in „timeout id“.

        const response = await fetch('/action', { // Startet die HTTP-Anfrage und speichert die Antwort in „response“.
            method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
            headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
            body: JSON.stringify([{ 'kommando': "GETB", 'parameter': verwaltete_bahnen, 'timestamp': new Date().toISOString() }]), // Übergibt den serialisierten Inhalt im Anfragekörper.
            signal: controller.signal // Setzt das Objektfeld „signal“ auf den angegebenen Wert (controller.signal).
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        clearTimeout(timeoutId); // Ruft „clearTimeout“ mit den angegebenen Argumenten auf.

        if (response.ok) { // Verzweigt abhängig von der Bedingung „response.ok“.
            const resp = await response.json(); // Liest die JSON-Antwort aus und speichert sie in „resp“.
            if (resp["updates"]) parseUpdates(resp); // Verzweigt abhängig von der Bedingung „resp["updates"]) parseUpdates(resp);“.
            updateServerStatus(true); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            updateServerStatus(false); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } catch (error) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
        console.log(`Error on fetchSchwimmerVonBahnen (${verwaltete_bahnen}):`, error); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        updateServerStatus(false); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function showResultErrors(results) { // Definiert die Funktion „showResultErrors“ und ihren Ablauf.
    const errors = results.filter(r => r.status !== "erfolgreich" && r.status !== "existierte bereits"); // Speichert den aus „results.filter(r => r.status !== "erfolgreich" && r.status !== "exis“ berechneten Wert in „errors“.
    if (errors.length === 0) return; // Verzweigt abhängig von der Bedingung „errors.length === 0) return;“.
    const msg = errors.map(r => { // Speichert den aus „errors.map(r => {“ berechneten Wert in „msg“.
        const nr = r.nummer != null ? `Schwimmer ${r.nummer}: ` : ''; // Speichert den aus „r.nummer != null ? `Schwimmer ${r.nummer}: ` : ''“ berechneten Wert in „nr“.
        return `${nr}${r.status}`; // Gibt `${nr}${r.status}` an den Aufrufer zurück.
    }).join('\n'); // Setzt den mehrzeiligen Ausdruck fort: „}).join('\n');“.
    showStatusMessage(msg, false, 6000); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function parseUpdates(resp) { // Definiert die Funktion „parseUpdates“ und ihren Ablauf.
    if (resp["updates"] && Array.isArray(resp["updates"])) { // Verzweigt abhängig von der Bedingung „resp["updates"] && Array.isArray(resp["updates"])“.
        resp["updates"].forEach((eintrag) => { // Wendet die angegebene Verarbeitung auf jedes Element an.
            const nummer = parseInt(eintrag["nummer"]); // Liest eine Ganzzahl für „nummer“ aus der Eingabe.
            alleSchwimmer[nummer] = { ...eintrag }; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            debugLog(`Schwimmer Nummer ${eintrag["nummer"]} aktualisiert`); // Ruft „debugLog“ mit den angegebenen Argumenten auf.

            const aktiv = schwimmer.find(s => s.nummer === nummer); // Speichert den aus „schwimmer.find(s => s.nummer === nummer)“ berechneten Wert in „aktiv“.
            if (aktiv) { // Verzweigt abhängig von der Bedingung „aktiv“.
                if (eintrag.bahnanzahl != null) aktiv.bahnen = eintrag.bahnanzahl; // Verzweigt abhängig von der Bedingung „eintrag.bahnanzahl != null) aktiv.bahnen = eintrag.bahnanzahl;“.
                if (eintrag.vorname)  aktiv.vorname  = eintrag.vorname; // Verzweigt abhängig von der Bedingung „eintrag.vorname)  aktiv.vorname  = eintrag.vorname;“.
                if (eintrag.nachname) aktiv.nachname = eintrag.nachname; // Verzweigt abhängig von der Bedingung „eintrag.nachname) aktiv.nachname = eintrag.nachname;“.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// ----------------------------------------------------------
//  ENDE DATENAUSTAUSCH mit dem Server
// ----------------------------------------------------------

function debugLog(...args) { // Definiert die Funktion „debugLog“ und ihren Ablauf.
    if (DEBUG) console.log(...args); // Verzweigt abhängig von der Bedingung „DEBUG) console.log(...args);“.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

document.getElementById("rundeAbziehenOption").addEventListener("click", function () { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    if (clickedDiv) { // Verzweigt abhängig von der Bedingung „clickedDiv“.
        const nummer = parseInt(clickedDiv.dataset.nummer); // Liest eine Ganzzahl für „nummer“ aus der Eingabe.
        if (confirm(`Eine Bahn bei Schwimmer ${nummer} abziehen?`)) { // Verzweigt abhängig von der Bedingung „confirm(`Eine Bahn bei Schwimmer ${nummer} abziehen?`)“.
            const s_data = schwimmer.find(s => s.nummer == nummer); // Speichert den aus „schwimmer.find(s => s.nummer == nummer)“ berechneten Wert in „s_data“.
            if (s_data) { // Verzweigt abhängig von der Bedingung „s_data“.
                s_data.bahnen -= 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                render(); // Ruft „render“ mit den angegebenen Argumenten auf.
                actions.push({ // Ruft „actions.push“ mit den angegebenen Argumenten auf.
                    kommando: "ADD", // Setzt das Objektfeld „kommando“ auf den angegebenen Wert ("ADD").
                    parameter: [nummer, -1, s_data.aufBahn], // Übergibt die Parameter der Aktion.
                    timestamp: new Date().toISOString(), // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
                    transmitted: false // Setzt das Objektfeld „transmitted“ auf den angegebenen Wert (false).
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                updateFormIsDirty(true); // Ruft „updateFormIsDirty“ mit den angegebenen Argumenten auf.
                transmitActions(); // Ruft „transmitActions“ mit den angegebenen Argumenten auf.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    clickedDiv = null; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    contextMenu.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

document.getElementById("deleteSwimmer").addEventListener("click", function () { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    if (clickedDiv) { // Verzweigt abhängig von der Bedingung „clickedDiv“.
        contextMenu.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
        const nummer = parseInt(clickedDiv.dataset.nummer); // Liest eine Ganzzahl für „nummer“ aus der Eingabe.
        if (confirm(`Soll die Nummer ${nummer} entfernt werden?`)) { // Verzweigt abhängig von der Bedingung „confirm(`Soll die Nummer ${nummer} entfernt werden?`)“.
            removeSchwimmerDiv(clickedDiv); // Ruft „removeSchwimmerDiv“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    clickedDiv = null; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    contextMenu.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

document.getElementById("nurEigene").addEventListener("click", function () { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    let index = schwimmer.findIndex(s => !verwaltete_bahnen.includes(s.aufBahn)); // Speichert den aus „schwimmer.findIndex(s => !verwaltete_bahnen.includes(s.aufBahn))“ berechneten Wert in „index“.
    while (index !== -1) { // Wiederholt den Block, solange die angegebene Bedingung erfüllt ist.
        const div = document.querySelector(`div[data-nummer="${schwimmer[index].nummer}"]`); // Wählt das benötigte DOM-Element aus und speichert es in „div“.
        removeSchwimmerDiv(div, false, false); // Ruft „removeSchwimmerDiv“ mit den angegebenen Argumenten auf.
        index = schwimmer.findIndex(s => !verwaltete_bahnen.includes(s.aufBahn)); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    render(); // Ruft „render“ mit den angegebenen Argumenten auf.
    contextMenu.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

document.getElementById("toggleInfoBar").addEventListener("click", toggleInfoBar); // Registriert einen Ereignis-Handler für das ausgewählte Element.
document.getElementById("sortModusBtn").addEventListener("click", () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    sortModus = sortModus === 'zeit' ? 'nummer' : 'zeit'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    document.getElementById("sortModusBtn").textContent = sortModus === 'zeit' ? 'Zeit' : 'Nummer'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    render(); // Ruft „render“ mit den angegebenen Argumenten auf.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
document.getElementById("bahnen").addEventListener("input", checkBahnenInput); // Registriert einen Ereignis-Handler für das ausgewählte Element.
document.getElementById("bahnen").addEventListener("blur", () => { parseBahnenInput(); }); // Registriert einen Ereignis-Handler für das ausgewählte Element.
document.getElementById("bahnen").addEventListener("keydown", (event) => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    if (event.key === 'Enter') { // Verzweigt abhängig von der Bedingung „event.key === 'Enter'“.
        event.preventDefault(); // Ruft „event.preventDefault“ mit den angegebenen Argumenten auf.
        parseBahnenInput(); // Ruft „parseBahnenInput“ mit den angegebenen Argumenten auf.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

debugLog("Initial commands - Grundlagen einrichten"); // Ruft „debugLog“ mit den angegebenen Argumenten auf.
setInterval(transmitActions, 30000); // Ruft „setInterval“ mit den angegebenen Argumenten auf.

fetchSchwimmer().then(() => { // Ruft „fetchSchwimmer“ mit den angegebenen Argumenten auf.
    fillSchwimmerAusMeinenBahnen(); // Ruft „fillSchwimmerAusMeinenBahnen“ mit den angegebenen Argumenten auf.
    render(); // Ruft „render“ mit den angegebenen Argumenten auf.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Debug-Hooks: aufgerufen aus index_v2.html (Modul-Grenze)
window.debugSchwimmerHinzufuegen = function(nummer) { // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    schwimmerHinzufuegen(String(nummer)); // Ruft „schwimmerHinzufuegen“ mit den angegebenen Argumenten auf.
    render(); // Ruft „render“ mit den angegebenen Argumenten auf.
}; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
window.debugSchwimmerEntfernen = function() { // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    if (schwimmer.length === 0) return; // Verzweigt abhängig von der Bedingung „schwimmer.length === 0) return;“.
    const zufaelliger = schwimmer[Math.floor(Math.random() * schwimmer.length)]; // Speichert den aus „schwimmer[Math.floor(Math.random() * schwimmer.length)]“ berechneten Wert in „zufaelliger“.
    const div = document.querySelector(`div[data-nummer="${zufaelliger.nummer}"]`); // Wählt das benötigte DOM-Element aus und speichert es in „div“.
    if (div) removeSchwimmerDiv(div); // Verzweigt abhängig von der Bedingung „div) removeSchwimmerDiv(div);“.
}; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
