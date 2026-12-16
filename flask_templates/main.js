import { schwimmerNummerErfragen, showStatusMessage } from './mymodals.js' // Bindet die benötigten Funktionen beziehungsweise Werte aus dem Modul ein.

const schwimmerNrLength = parseInt("{{schwimmerNrLen}}"); // Liest eine Ganzzahl für „schwimmer nr length“ aus der Eingabe.
const DEBUG = false; // Speichert den aus „false“ berechneten Wert in „debug“.

function logMessage(text, isSuccess = true) { // Definiert die Funktion „logMessage“ und ihren Ablauf.
    statMessages.push({ // Ruft „statMessages.push“ mit den angegebenen Argumenten auf.
        message: text, // Setzt das Objektfeld „message“ auf den angegebenen Wert (text).
        success: isSuccess, // Setzt das Objektfeld „success“ auf den angegebenen Wert (isSuccess).
        timestamp: new Date().toISOString() // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

let formIsDirty = false; // Flag, das anzeigt, ob Daten geändert wurden
// Beim Verlassen der Seite warnen, falls Änderungen vorhanden sind
window.addEventListener('beforeunload', function (event) { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    if (formIsDirty) { // Verzweigt abhängig von der Bedingung „formIsDirty“.
        event.preventDefault(); // Ruft „event.preventDefault“ mit den angegebenen Argumenten auf.

        const message = "Es gibt ungespeicherte Änderungen. Möchten Sie die Seite wirklich verlassen?"; // Speichert den aus „"Es gibt ungespeicherte Änderungen. Möchten Sie die Seite wirklich v“ berechneten Wert in „message“.
        //event.returnValue = message;  // Laut Chat-GPT Standard für viele Browser
        return message; // Für einige andere Browser
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

let verwaltete_bahnen = [7]; //Liste der Bahnen, die von diesem Client verwaltet werden
const input = document.getElementById("bahnen"); // Wählt das benötigte DOM-Element aus und speichert es in „input“.
if (isBahnenInputValid(input.value)) { // Verzweigt abhängig von der Bedingung „isBahnenInputValid(input.value)“.
    verwaltete_bahnen = input.value.split(",").map(s => parseInt(s.trim(), 10)); // Wandelt jedes Element der Sammlung in einen neuen Ergebniswert um.
    //console.log("Verwaltete Bahnen", verwaltete_bahnen);
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Daten schwimmer und actions
let schwimmer = []; // Initialisiert „schwimmer“ als leere Liste.
let actions = []; // Initialisiert „actions“ als leere Liste.
let statMessages = []; // Initialisiert „stat messages“ als leere Liste.
let alleSchwimmer = {}; // Beinhaltet die Schwimmer in der Datenbank in einem Dictionary mit nummer als Key

let longPressTimer; // Variable für den Timer um einen Longpress von einem Touchmove zu unterscheiden

document.getElementById('schwimmerHinzufuegen').addEventListener('click', promptSchwimmerHinzufuegen); // Registriert einen Ereignis-Handler für das ausgewählte Element.
document.getElementById('downloadJsonBtn').addEventListener('click', downloadJSON); // Registriert einen Ereignis-Handler für das ausgewählte Element.

async function promptSchwimmerHinzufuegen() { // Definiert die Funktion „promptSchwimmerHinzufuegen“ und ihren Ablauf.
    // var nummer = prompt("Nummer:");
    var nummer = await schwimmerNummerErfragen(schwimmerNrLength); // Speichert den aus „await schwimmerNummerErfragen(schwimmerNrLength)“ berechneten Wert in „nummer“.
    console.log("Erfrage Nummer:", nummer); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.

    if (nummer == null) { // Verzweigt abhängig von der Bedingung „nummer == null“.
        // Modal wurde geschlossen
        return // Gibt den berechneten Wert an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    if (!(nummer !== null && nummer.trim() !== "" && !isNaN(nummer))) { // Verzweigt abhängig von der Bedingung „!(nummer !== null && nummer.trim() !== "" && !isNaN(nummer))“.
        showStatusMessage("Ungültige Schwimmernummer", false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        return; // Gibt den berechneten Wert an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    schwimmerHinzufuegen(nummer); // Ruft „schwimmerHinzufuegen“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function schwimmerHinzufuegen(nummer) { // Definiert die Funktion „schwimmerHinzufuegen“ und ihren Ablauf.
    console.debug("Schwimmer Nr. ", nummer, "wird gesucht..."); // Ruft „console.debug“ mit den angegebenen Argumenten auf.

    // Der gesuchte Schwimmer soll auf jeden Fall oben in die Liste
    const maxPrio = Math.max(Math.max(...schwimmer.map(s => s.prio)), 0); // Speichert den aus „Math.max(Math.max(...schwimmer.map(s => s.prio)), 0)“ berechneten Wert in „max prio“.

    //Wenn der schwimmer schon in der Liste schwimmer ist, wird seine Priorität auf das aktuelle Maximum gesetzt
    const aktiver = schwimmer.find(s => s.nummer == nummer); // Speichert den aus „schwimmer.find(s => s.nummer == nummer)“ berechneten Wert in „aktiver“.
    if (aktiver) { // Verzweigt abhängig von der Bedingung „aktiver“.
        console.debug("... aktiver Schwimmer"); // Ruft „console.debug“ mit den angegebenen Argumenten auf.
        // prio auf max
        aktiver.prio = maxPrio + 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    } else { //Wenn der schwimmer in der Liste alleSchwimmer ist, wird er in die Liste schwimmer übernommen ...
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
            console.log("SchwimmerKopie", scopy); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            schwimmer.push(scopy); // Ruft „schwimmer.push“ mit den angegebenen Argumenten auf.
            actions.push({ // Ruft „actions.push“ mit den angegebenen Argumenten auf.
                kommando: "ACT", // Setzt das Objektfeld „kommando“ auf den angegebenen Wert ("ACT").
                parameter: [nummer, 1], // Übergibt die Parameter der Aktion.
                timestamp: new Date().toISOString(), // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
                transmitted: false // Setzt das Objektfeld „transmitted“ auf den angegebenen Wert (false).
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        } else { //Ansonsten wird er in der Liste Schwimmer neu erzeugt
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
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function fillSchwimmerAusMeinenBahnen() { // Definiert die Funktion „fillSchwimmerAusMeinenBahnen“ und ihren Ablauf.
    const alleSchwimmerValues = Object.keys(alleSchwimmer).map(function (key) { // Speichert den aus „Object.keys(alleSchwimmer).map(function (key) {“ berechneten Wert in „alle schwimmer values“.
        return alleSchwimmer[key]; // Gibt alleSchwimmer[key] an den Aufrufer zurück.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    console.log("Alle Schwimmer Values", alleSchwimmerValues); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
    const meineSchwimmer = alleSchwimmerValues.filter(s => verwaltete_bahnen.includes(s.auf_bahn) && s.aktiv == 1); // Speichert den aus „alleSchwimmerValues.filter(s => verwaltete_bahnen.includes(s.auf_bah“ berechneten Wert in „meine schwimmer“.
    // Alle Schwimmer die davon noch nicht in schwimmer sind einfügen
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
                prio: 0 //hinten anfügen
            }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            console.log("SchwimmerKopie", scopy); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            schwimmer.push(scopy); // Ruft „schwimmer.push“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function toggleInfoBar() { // Definiert die Funktion „toggleInfoBar“ und ihren Ablauf.
    // Das Info-Bar-Element auswählen
    const infoBar = document.getElementById("infoBar"); // Wählt das benötigte DOM-Element aus und speichert es in „info bar“.

    // Überprüfen, ob die Info-Leiste gerade sichtbar ist
    if (infoBar.style.display === "none" || infoBar.style.display === "") { // Verzweigt abhängig von der Bedingung „infoBar.style.display === "none" || infoBar.style.display === ""“.
        // Info-Leiste einblenden
        infoBar.style.display = "flex"; // Ändert die Darstellung des ausgewählten Elements.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        // Info-Leiste ausblenden
        infoBar.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.


function downloadJSON() { // Definiert die Funktion „downloadJSON“ und ihren Ablauf.
    // Daten für JSON-Umwandlung in ein Dictionary packen
    const data = { "schwimmer": schwimmer, "alleSchwimmer": alleSchwimmer, "actions": actions, "statMessages": statMessages }; // Speichert den aus „{ "schwimmer": schwimmer, "alleSchwimmer": alleSchwimmer, "actions":“ berechneten Wert in „data“.

    // In JSON-Text umwandeln
    const jsonString = JSON.stringify(data, null, 2); // Serialisiert die Daten für „json string“ als JSON.

    // Blob erstellen (Dateiobjekt)
    const blob = new Blob([jsonString], { type: "application/json" }); // Speichert den aus „new Blob([jsonString], { type: "application/json" })“ berechneten Wert in „blob“.

    // Temporären Download-Link erstellen
    const url = URL.createObjectURL(blob); // Speichert den aus „URL.createObjectURL(blob)“ berechneten Wert in „url“.
    const link = document.createElement("a"); // Speichert den aus „document.createElement("a")“ berechneten Wert in „link“.
    link.href = url; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    link.download = "24hschwimmen.json"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.

    // Link klicken (Download starten)
    document.body.appendChild(link); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    link.click(); // Ruft „link.click“ mit den angegebenen Argumenten auf.

    // Aufräumen
    document.body.removeChild(link); // Ruft „document.body.removeChild“ mit den angegebenen Argumenten auf.
    URL.revokeObjectURL(url); // Ruft „URL.revokeObjectURL“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function isBahnenInputValid(value) { // Definiert die Funktion „isBahnenInputValid“ und ihren Ablauf.

    // z. B. "3", "1,2", "10,20,30", aber kein leerer String.
    // Regulärer Ausdruck:
    // ^         → Anfang des Strings
    // \d+       → mindestens eine Ziffer
    // (,\d+)*   → optional beliebig viele Gruppen aus Komma gefolgt von mindestens einer Ziffer
    // $         → Ende des Strings
    return /^(\d+(,\d+)*)$/.test(value.trim()); // Gibt /^(\d+(,\d+)*)$/.test(value.trim()) an den Aufrufer zurück.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function checkBahnenInput() { // Definiert die Funktion „checkBahnenInput“ und ihren Ablauf.
    const input = document.getElementById("bahnen"); // Wählt das benötigte DOM-Element aus und speichert es in „input“.
    if (isBahnenInputValid(input.value)) { // Verzweigt abhängig von der Bedingung „isBahnenInputValid(input.value)“.
        input.style.backgroundColor = ""; // gültig
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        input.style.backgroundColor = "#fdd"; // ungültig (rot)
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function parseBahnenInput() { // Definiert die Funktion „parseBahnenInput“ und ihren Ablauf.
    const input = document.getElementById("bahnen"); // Wählt das benötigte DOM-Element aus und speichert es in „input“.
    if (isBahnenInputValid(input.value)) { // Verzweigt abhängig von der Bedingung „isBahnenInputValid(input.value)“.
        input.blur(); // Ruft „input.blur“ mit den angegebenen Argumenten auf.
        const zahlen = input.value.split(",").map(s => parseInt(s.trim(), 10)); // Speichert den aus „input.value.split(",").map(s => parseInt(s.trim(), 10))“ berechneten Wert in „zahlen“.
        console.log("Gültige Bahnnummern:", zahlen); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        verwaltete_bahnen = zahlen; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        showStatusMessage("Bahnen geändert", true, 1000); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        fetchSchwimmerVonBahnen(); // Ruft „fetchSchwimmerVonBahnen“ mit den angegebenen Argumenten auf.
        fillSchwimmerAusMeinenBahnen(); // Ruft „fillSchwimmerAusMeinenBahnen“ mit den angegebenen Argumenten auf.
    } else { //Fehlerhafte Bahnnummern
        showStatusMessage("Ungültiges Format! Bitte nur Zahlen, getrennt durch Kommas.", false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        input.value = verwaltete_bahnen.join(','); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        checkBahnenInput(); //Farbe wieder richtig setzen
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

const contextMenu = document.getElementById("contextMenu"); // Wählt das benötigte DOM-Element aus und speichert es in „context menu“.
let clickedDiv = null; //Wenn auf ein Div geklickt wird - merken

// **********************************************************
//   Behandlung und Verarbeitung der DIV-Darstellung
// **********************************************************
const container = document.getElementById('container'); // Wählt das benötigte DOM-Element aus und speichert es in „container“.

// Map für laufende Fade-Operationen - soll auf ein DIV nach einem Klick angewandt werden
const fadeControllers = new Map(); // Initialisiert „fade controllers“ als Sammlung für zugeordnete beziehungsweise eindeutige Werte.
//window.__fadeControllers = fadeControllers; // Fürs debuggen sichtbar machen

// Fading-Funktion blendet ein Div langsam aus
async function fadeOut(div, duration = 3000) { // Definiert die Funktion „fadeOut“ und ihren Ablauf.
    return new Promise((resolve, reject) => { // Gibt new Promise((resolve, reject) => { an den Aufrufer zurück.
        let opacity = 1; // Speichert den aus „1“ berechneten Wert in „opacity“.
        const interval = 50; // Speichert den aus „50“ berechneten Wert in „interval“.
        const decrement = interval / duration; // Speichert den aus „interval / duration“ berechneten Wert in „decrement“.

        const controller = fadeControllers.get(Number(div.dataset.nummer)); // Speichert den aus „fadeControllers.get(Number(div.dataset.nummer))“ berechneten Wert in „controller“.

        if (!controller || controller.signal.aborted) { // Verzweigt abhängig von der Bedingung „!controller || controller.signal.aborted“.
            return reject('Fade abgebrochen 1'); // Gibt reject('Fade abgebrochen 1') an den Aufrufer zurück.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        const fade = setInterval(() => { // Speichert den aus „setInterval(() => {“ berechneten Wert in „fade“.
            if (!controller || controller.signal.aborted) { // Verzweigt abhängig von der Bedingung „!controller || controller.signal.aborted“.
                clearInterval(fade); // Ruft „clearInterval“ mit den angegebenen Argumenten auf.
                div.style.opacity = 1; // Ändert die Darstellung des ausgewählten Elements.
                return reject('Fade abgebrochen 2'); // Gibt reject('Fade abgebrochen 2') an den Aufrufer zurück.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            opacity -= decrement; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            div.style.opacity = opacity; // Ändert die Darstellung des ausgewählten Elements.
            if (opacity <= 0) { // Verzweigt abhängig von der Bedingung „opacity <= 0“.
                clearInterval(fade); // Ruft „clearInterval“ mit den angegebenen Argumenten auf.
                resolve(); // Ruft „resolve“ mit den angegebenen Argumenten auf.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        }, interval); // Schließt den Timer-Callback und übergibt das Intervall an den Timer.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.


// Angezeigte Bahnen in einem Schwimmer-Div verändern
function aendereBahnenInDiv(div, anz) { // Definiert die Funktion „aendereBahnenInDiv“ und ihren Ablauf.
    // Finde das span mit der Klasse "bahnen"
    const bahnenSpan = div.querySelector('.bahnen'); // Wählt das benötigte DOM-Element aus und speichert es in „bahnen span“.
    // Extrahiere die Zahl aus dem Textinhalt des span
    let bahnen = parseInt(bahnenSpan.textContent.match(/\d+/)[0], 10); // Liest eine Ganzzahl für „bahnen“ aus der Eingabe.
    // Ändere um Anzahl
    bahnen += anz; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    // Setze die neue Zahl im span
    bahnenSpan.textContent = `(${bahnen})`; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Click auf ein Element in dem Container mit den Schimmern
container.addEventListener('click', async (event) => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    const clicked_schwimmer = event.target.closest('.schwimmer'); // Speichert den aus „event.target.closest('.schwimmer')“ berechneten Wert in „clicked_schwimmer“.
    console.log("Klick in Container", clicked_schwimmer); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.

    if (!clicked_schwimmer || !container.contains(clicked_schwimmer)) { // Verzweigt abhängig von der Bedingung „!clicked_schwimmer || !container.contains(clicked_schwimmer)“.
        return; // Klick war außerhalb eines Box-Elements
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    const nummer = parseInt(clicked_schwimmer.dataset.nummer); // Liest eine Ganzzahl für „nummer“ aus der Eingabe.
    clicked_schwimmer.style.backgroundColor = "aqua"; // Ändert die Darstellung des ausgewählten Elements.
    console.log(`Schwimmer ${nummer} wurde geklickt.`); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
    // Falls schon ein Fade läuft: abbrechen
    if (fadeControllers.has(nummer)) { // Verzweigt abhängig von der Bedingung „fadeControllers.has(nummer)“.
        fadeControllers.get(nummer).abort(); // Ruft „fadeControllers.get“ mit den angegebenen Argumenten auf.
        fadeControllers.delete(nummer); // Ruft „fadeControllers.delete“ mit den angegebenen Argumenten auf.
        clicked_schwimmer.style.opacity = 1; // sofort wieder sichtbar
        //Angezeigte Bahn wieder um eins Verringern
        aendereBahnenInDiv(clicked_schwimmer, -1); // Ruft „aendereBahnenInDiv“ mit den angegebenen Argumenten auf.
        clicked_schwimmer.style.backgroundColor = ""; // Ändert die Darstellung des ausgewählten Elements.
        //console.log(`Fade von Div ${nummer} abgebrochen.`);
        return; // Gibt den berechneten Wert an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    // Angezeigte Bahn um eins erhöhen
    aendereBahnenInDiv(clicked_schwimmer, 1); // Ruft „aendereBahnenInDiv“ mit den angegebenen Argumenten auf.

    // Neuen Controller speichern
    const controller = new AbortController(); // Speichert den aus „new AbortController()“ berechneten Wert in „controller“.
    fadeControllers.set(nummer, controller); // Ruft „fadeControllers.set“ mit den angegebenen Argumenten auf.

    try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
        await fadeOut(clicked_schwimmer); // Wartet, bis die Ausblendanimation des Schwimmers abgeschlossen ist.
        if (fadeControllers.has(nummer)) { // Verzweigt abhängig von der Bedingung „fadeControllers.has(nummer)“.
            fadeControllers.delete(nummer); // Ruft „fadeControllers.delete“ mit den angegebenen Argumenten auf.
            console.log(`Aktion nach Fade von Div ${nummer} ausführen.`); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            // Hier deine eigentliche Klick-Aktion!
            const s_data = schwimmer.find(s => s.nummer == nummer); // Speichert den aus „schwimmer.find(s => s.nummer == nummer)“ berechneten Wert in „s_data“.
            console.log("s_data", s_data); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            if (s_data) { // Verzweigt abhängig von der Bedingung „s_data“.
                console.log("Schwimmer: Bahnen erhöhen und Prio auf 0 setzen", s_data); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
                if (!s_data.aufBahn || !verwaltete_bahnen.includes(s_data.aufBahn)) { // Verzweigt abhängig von der Bedingung „!s_data.aufBahn || !verwaltete_bahnen.includes(s_data.aufBahn)“.
                    console.log(`Bahn des Schwimmers ${nummer} auf ${verwaltete_bahnen[0]} gesetzt`); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
                    s_data.aufBahn = verwaltete_bahnen[0]; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                s_data.prio = 0; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                //Evtl. genauere Daten in alleSchwimmer
                s_data.bahnen = Math.max(s_data.bahnen, alleSchwimmer[nummer] ? alleSchwimmer[nummer].bahnanzahl : 0); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                s_data.bahnen += 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.

                clicked_schwimmer.style.opacity = ''; // Ändert die Darstellung des ausgewählten Elements.
                render(); // Ruft „render“ mit den angegebenen Argumenten auf.
                actions.push({ // Ruft „actions.push“ mit den angegebenen Argumenten auf.
                    kommando: "ADD", // Setzt das Objektfeld „kommando“ auf den angegebenen Wert ("ADD").
                    parameter: [nummer, 1, s_data.aufBahn], // Übergibt die Parameter der Aktion.
                    timestamp: new Date().toISOString(), // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
                    transmitted: false // Setzt das Objektfeld „transmitted“ auf den angegebenen Wert (false).
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                updateFormIsDirty(true); // Ruft „updateFormIsDirty“ mit den angegebenen Argumenten auf.

            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } catch (e) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
        console.log(e); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Kontextmenü bei Rechtsklick auf Schwimmer div
container.addEventListener('contextmenu', function (event) { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    const clicked_schwimmer = event.target.closest('.schwimmer'); // Speichert den aus „event.target.closest('.schwimmer')“ berechneten Wert in „clicked_schwimmer“.
    console.log("RechtsKlick in Container", clicked_schwimmer); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.

    if (!clicked_schwimmer || !container.contains(clicked_schwimmer)) { // Verzweigt abhängig von der Bedingung „!clicked_schwimmer || !container.contains(clicked_schwimmer)“.
        return; // Klick war außerhalb eines Box-Elements
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    event.preventDefault(); // Standard-Rechtsklick unterdrücken
    clickedDiv = clicked_schwimmer; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.

    // Menü an Mausposition anzeigen
    showSchwimmerContextMenu(event.pageX, event.pageY); // Ruft „showSchwimmerContextMenu“ mit den angegebenen Argumenten auf.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Kontextmenü ausblenden bei Klick außerhalb
document.addEventListener("click", function (e) { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    if (!contextMenu.contains(e.target)) { // Verzweigt abhängig von der Bedingung „!contextMenu.contains(e.target)“.
        contextMenu.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
document.addEventListener("contextmenu", function (e) { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    const clicked_schwimmer = e.target.closest('.schwimmer'); // Speichert den aus „e.target.closest('.schwimmer')“ berechneten Wert in „clicked_schwimmer“.
    console.log("RechtsKlick in Container", clicked_schwimmer); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.

    if (!clicked_schwimmer || !container.contains(clicked_schwimmer)) { // Verzweigt abhängig von der Bedingung „!clicked_schwimmer || !container.contains(clicked_schwimmer)“.
        contextMenu.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function showSchwimmerContextMenu(x, y) { // Definiert die Funktion „showSchwimmerContextMenu“ und ihren Ablauf.
    // Optionalanzeige "Fremdbahnen entfernen" nur einblenden, wenn Fremdschwimmer da sind
    const nurEigene = document.getElementById("nurEigene"); // Wählt das benötigte DOM-Element aus und speichert es in „nur eigene“.
    if (schwimmer.some(s => !verwaltete_bahnen.includes(s.aufBahn))) { // Verzweigt abhängig von der Bedingung „schwimmer.some(s => !verwaltete_bahnen.includes(s.aufBahn))“.
        nurEigene.style.display = "block"; // Ändert die Darstellung des ausgewählten Elements.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        nurEigene.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    // Bahn abziehen nur Anzeigen, wenn Anzahl größer 0
    const s_data = schwimmer.find(s => s.nummer == parseInt(clickedDiv.dataset.nummer)); // Speichert den aus „schwimmer.find(s => s.nummer == parseInt(clickedDiv.dataset.nummer))“ berechneten Wert in „s_data“.
    const bahnAbziehen = document.getElementById("rundeAbziehenOption"); // Wählt das benötigte DOM-Element aus und speichert es in „bahn abziehen“.
    if (!s_data || s_data.bahnen <= 0) { // Verzweigt abhängig von der Bedingung „!s_data || s_data.bahnen <= 0“.
        bahnAbziehen.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        bahnAbziehen.style.display = "block"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    // Erst anzeigen, damit offsetWidth/Height korrekt bestimmt werden können
    // dann so platzieren das das Menü nicht über den Rand hinaus ragt.
    contextMenu.style.display = "block"; // Ändert die Darstellung des ausgewählten Elements.
    contextMenu.style.top = "0px"; // Ändert die Darstellung des ausgewählten Elements.
    contextMenu.style.left = "0px"; // Temporär platzieren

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
    let currentX = 0; // Speichert den aus „0“ berechneten Wert in „current x“.
    let swipedleft = false; // Speichert den aus „false“ berechneten Wert in „swipedleft“.
    let swipedright = false; // Speichert den aus „false“ berechneten Wert in „swipedright“.

    const threshold = div.offsetWidth / 4; // Funktioniert nur, wenn das div schon gerendert ist
    //const threshold = div.getBoundingClientRect().width; //Alternative
    //console.log("Threshold: ",threshold);
    const maxmovedist = 1.5 * threshold; // Speichert den aus „1.5 * threshold“ berechneten Wert in „maxmovedist“.

    div.addEventListener('touchstart', e => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        longPressTimer = setTimeout(() => { // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            showSchwimmerContextMenu(e.touches[0].clientX, e.touches[0].clientY); // Ruft „showSchwimmerContextMenu“ mit den angegebenen Argumenten auf.
        }, 600); // Dauer in mx
        if (fadeControllers.has(Number(div.dataset.nummer))) { // Verzweigt abhängig von der Bedingung „fadeControllers.has(Number(div.dataset.nummer))“.
            return;             // bricht die weitere Verarbeitung ab, wenn das Objekt gerade fadet
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        //e.preventDefault(); /* dann geht kein Klicken mehr */
        div.dataset.swiping = "true"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        startX = e.touches[0].clientX; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        div.style.zIndex = '1000'; // Ändert die Darstellung des ausgewählten Elements.
        div.style.transition = 'none'; // Bewegung ohne Übergang - folgt dem Finger sofort
    }, { passive: false }); // Setzt den mehrzeiligen Ausdruck fort: „}, { passive: false });“.

    div.addEventListener('touchmove', e => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        clearTimeout(longPressTimer); // Ruft „clearTimeout“ mit den angegebenen Argumenten auf.
        e.preventDefault(); // Ruft „e.preventDefault“ mit den angegebenen Argumenten auf.
        if (div.dataset.swiping != "true") { // Verzweigt abhängig von der Bedingung „div.dataset.swiping != "true"“.
            return;             // bricht die weitere Verarbeitung ab wenn touchstart schon abgebrochen wurde
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        currentX = e.touches[0].clientX; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        const deltaX = Math.max(-maxmovedist, Math.min(maxmovedist, currentX - startX)); // Speichert den aus „Math.max(-maxmovedist, Math.min(maxmovedist, currentX - startX))“ berechneten Wert in „delta x“.

        div.style.transform = `translateX(${deltaX}px)`; // Ändert die Darstellung des ausgewählten Elements.

        // Wenn mehr als die Hälfte verschoben → Farbe ändern
        if (deltaX > threshold) { // Verzweigt abhängig von der Bedingung „deltaX > threshold“.
            div.style.backgroundColor = 'lightgreen'; // Ändert die Darstellung des ausgewählten Elements.
            div.style.transform = `translate(${deltaX}px,${3 * (deltaX - threshold)}px)`; // Ändert die Darstellung des ausgewählten Elements.
            swipedright = true; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        } else if (deltaX < -threshold) { // Prüft nach dem vorherigen Zweig eine weitere Bedingung.
            div.style.backgroundColor = 'red'; // Ändert die Darstellung des ausgewählten Elements.
            div.style.transform = `translateX(${2 * deltaX + threshold}px) scale(${(deltaX + 1.2 * maxmovedist) / (1.2 * maxmovedist - threshold)})`; // Ändert die Darstellung des ausgewählten Elements.
            swipedleft = true; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            div.style.backgroundColor = ''; // Ändert die Darstellung des ausgewählten Elements.
            swipedleft = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            swipedright = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }, { passive: false }); // wichtig ?!

    div.addEventListener('touchend', () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        clearTimeout(longPressTimer); // Ruft „clearTimeout“ mit den angegebenen Argumenten auf.
        if (div.dataset.swiping != "true") { // Verzweigt abhängig von der Bedingung „div.dataset.swiping != "true"“.
            return;             // bricht die weitere Verarbeitung ab, wenn touchstart wg. Fading schon unterbunden wurde
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        delete div.dataset.swiping; // Entfernt die Kennzeichnung des abgeschlossenen Wischvorgangs.
        if (swipedleft) { // Verzweigt abhängig von der Bedingung „swipedleft“.
            swipedleft = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            removeSchwimmerDiv(div); // Ruft „removeSchwimmerDiv“ mit den angegebenen Argumenten auf.
        } else if (swipedright) { // Prüft nach dem vorherigen Zweig eine weitere Bedingung.
            // Schiebe das Element ans Ende der Liste
            schwimmer.forEach(s => { if (s.nummer === parseInt(div.dataset.nummer)) s.prio = 0; }); // Wendet die angegebene Verarbeitung auf jedes Element an.
            // zurücksetzen
            swipedright = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            div.style.transform = 'translateX(0)'; // Ändert die Darstellung des ausgewählten Elements.
            div.style.backgroundColor = ''; // Ändert die Darstellung des ausgewählten Elements.
            div.style.zIndex = ''; // Ändert die Darstellung des ausgewählten Elements.
            render(); // Ruft „render“ mit den angegebenen Argumenten auf.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            div.style.transition = 'transform 0.2s ease'; //Springt zurück
            // zurücksetzen
            div.style.transform = 'translateX(0)'; // Ändert die Darstellung des ausgewählten Elements.
            div.style.backgroundColor = ''; // Ändert die Darstellung des ausgewählten Elements.
            div.style.zIndex = ''; // Ändert die Darstellung des ausgewählten Elements.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function removeSchwimmerDiv(div, setinactive = true, dorender = true) { // Definiert die Funktion „removeSchwimmerDiv“ und ihren Ablauf.
    // Abgleich der Daten in alleSchwimmer mit den Daten des Schwimmers der entfernt wird.
    // entferne das Element (du hast das bereits implementiert)
    div.style.opacity = 0; // Ändert die Darstellung des ausgewählten Elements.
    const index = schwimmer.findIndex(s => parseInt(s.nummer) == parseInt(div.dataset.nummer)); // Speichert den aus „schwimmer.findIndex(s => parseInt(s.nummer) == parseInt(div.dataset.“ berechneten Wert in „index“.
    if (index !== -1) { // Verzweigt abhängig von der Bedingung „index !== -1“.
        let entfernterSchwimmer = schwimmer[index]; // Speichert den aus „schwimmer[index]“ berechneten Wert in „entfernter schwimmer“.
        schwimmer.splice(index, 1); //lösche einen Eintrag an Stelle index
        // Aktualisiere die Daten in alleSchwimmer - Bahnen reicht
        // console.log(`entfernter Schwimmer ${entfernterSchwimmer.nummer} hat bisher ${alleSchwimmer[entfernterSchwimmer.nummer].bahnanzahl} Bahnen`);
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
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    //div.remove();
    if (dorender) render(); // Verzweigt abhängig von der Bedingung „dorender) render();“.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function render() { // Definiert die Funktion „render“ und ihren Ablauf.
    const container = document.getElementById("container"); // Wählt das benötigte DOM-Element aus und speichert es in „container“.

    // 1. Aktuelle Positionen merken (First)
    const firstRects = new Map(); // Initialisiert „first rects“ als Sammlung für zugeordnete beziehungsweise eindeutige Werte.
    // 2. Vorhandene Schwimmernummern sammeln
    const existingDivs = new Map(); // Initialisiert „existing divs“ als Sammlung für zugeordnete beziehungsweise eindeutige Werte.
    container.querySelectorAll(".schwimmer").forEach(div => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        firstRects.set(Number(div.dataset.nummer), div.getBoundingClientRect()); // Ruft „firstRects.set“ mit den angegebenen Argumenten auf.
        existingDivs.set(Number(div.dataset.nummer), div); // Ruft „existingDivs.set“ mit den angegebenen Argumenten auf.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    const sortedSchwimmer = [...schwimmer].sort((a, b) => a.prio - b.prio); //umgekehrt sortiert
    const aktuelleSNummern = new Set(sortedSchwimmer.map(s => s.nummer)); // Initialisiert „aktuelle snummern“ als Sammlung für zugeordnete beziehungsweise eindeutige Werte.

    // Divs ausblenden, die nicht mehr in aktuelle Nummern vorhanden sind
    existingDivs.forEach((div, nummer) => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        if (!aktuelleSNummern.has(nummer)) { // Verzweigt abhängig von der Bedingung „!aktuelleSNummern.has(nummer)“.
            div.classList.add("fade-out"); // Ruft „div.classList.add“ mit den angegebenen Argumenten auf.
            div.style.transition = "opacity 300ms, transform 300ms"; // Ändert die Darstellung des ausgewählten Elements.
            div.style.opacity = 0; // Ändert die Darstellung des ausgewählten Elements.
            div.style.transform = "scale(0.9)"; // Ändert die Darstellung des ausgewählten Elements.
            setTimeout(() => div.remove(), 300); // Entfernen nach Animation
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    // Divs nach priorität sortiert in den Container setzen
    sortedSchwimmer.forEach((s) => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        let div = existingDivs.get(s.nummer); // Speichert den aus „existingDivs.get(s.nummer)“ berechneten Wert in „div“.

        if (!div) { // Verzweigt abhängig von der Bedingung „!div“.
            div = document.createElement("div"); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            div.className = "schwimmer"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            div.dataset.nummer = s.nummer; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            container.appendChild(div); //Notwendig, da sonst der Swipe-Handler nicht gesetzt werden kann
            addSwipeHandler(div); // Ruft „addSwipeHandler“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        div.dataset.prio = s.prio ?? 0; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        if (!fadeControllers.has(Number(div.dataset.nummer)) && div.dataset.swiping !== "true") { // Verzweigt abhängig von der Bedingung „!fadeControllers.has(Number(div.dataset.nummer)) && div.dataset.swiping !== "true"“.
            const snummer = schwimmerNrLength > 0 ? String(s.nummer).padStart(schwimmerNrLength, '0') : s.nummer; // Speichert den aus „schwimmerNrLength > 0 ? String(s.nummer).padStart(schwimmerNrLength,“ berechneten Wert in „snummer“.

            div.innerHTML = `
                <div class="nummer">${snummer}</div>
                <div class="info">
                    <span class="name">${s.vorname}</span>
                    <span class="bahnen">(${s.bahnen})</span>
                    ${DEBUG ? `<span class="prio">Prio: ${s.prio}</span>` : ""}
                </div>
            `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.
            if (!verwaltete_bahnen.includes(s.aufBahn)) { // Verzweigt abhängig von der Bedingung „!verwaltete_bahnen.includes(s.aufBahn)“.
                div.style.backgroundColor = "#b8d4ea"; // Ändert die Darstellung des ausgewählten Elements.
            } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
                div.style.removeProperty("background-color"); // Ruft „div.style.removeProperty“ mit den angegebenen Argumenten auf.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        //container.appendChild(div); // wird ans Ende gesetzt (neu sortiert)
        container.insertBefore(div, container.firstChild); //Umgekehrte Sortierung um Sprung beim Entfernen von DIVS zu vermeiden
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    // 3. Nach dem Umordnen: neue Positionen messen (Last) + bewegung dorthin Animate
    container.querySelectorAll(".schwimmer").forEach(div => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        const nummer = Number(div.dataset.nummer); // Wandelt den Eingabewert in eine Zahl für „nummer“ um.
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
const interval = 1000; // Auffrischung in ms
setInterval(() => { // Ruft „setInterval“ mit den angegebenen Argumenten auf.
    schwimmer.forEach((s) => (s.prio += interval / 1000)); // Prio um 1 erhöhen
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
        const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 Sekunden Timeout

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
            //console.log(resp);
            if (resp["updates"]) parseUpdates(resp); // Verzweigt abhängig von der Bedingung „resp["updates"]) parseUpdates(resp);“.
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
        //console.log("Color:",formIsDirty ? 'yellow' : 'green');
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
    //console.log("updateServerStatus - alt", server_verbunden, "neu", neu, "ungespeicherte Daten: ", formIsDirty);
    if (server_verbunden != neu) { //Server status hat sich geändert
        server_verbunden = neu; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        logMessage(neu ? "Server wieder verbunden" : "Serververbindung verloren", neu); // Ruft „logMessage“ mit den angegebenen Argumenten auf.
        showStatusMessage(neu ? "Server wieder verbunden" : "Serververbindung verloren", neu); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        redrawStatusBar(); // Ruft „redrawStatusBar“ mit den angegebenen Argumenten auf.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function updateFormIsDirty(neu) { // Definiert die Funktion „updateFormIsDirty“ und ihren Ablauf.
    //console.log("updateFormIsDirty - alt", formIsDirty, "neu", neu, "Serverstatus: ", server_verbunden);
    if (formIsDirty != neu) { //FormIdDirty- status hat sich geändert
        formIsDirty = neu; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        redrawStatusBar(); // Ruft „redrawStatusBar“ mit den angegebenen Argumenten auf.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

/**
 * Holt die Daten der auf dem Server gespeicherten Schwimmer und legt sie in 
 * alleSchwimmer ab
 * 
 * @param {number} [id=-1] // id des zu holenden Schwimmers -1 gleich alle
 * @returns {void}
 */
async function fetchSchwimmer(id = -1) { // Definiert die Funktion „fetchSchwimmer“ und ihren Ablauf.
    try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
        console.log("Schwimmer holen"); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        const controller = new AbortController(); // Speichert den aus „new AbortController()“ berechneten Wert in „controller“.
        const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 Sekunden Timeout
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
            //console.log(alleSchwimmer);
            updateServerStatus(true); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            updateServerStatus(false); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } catch (error) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
        console.log(`Error on fetchSchwimmer mit ID ${id} (-1 steht für alle)`, error); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        updateServerStatus(false); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
    } finally { // Beginnt den Abschlussblock, der unabhängig vom Fehlerfall ausgeführt wird.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

/**
 * Holt die Daten der auf dem Server gespeicherten Schwimmer auf den verwalteten
 * Bahnen
 * 
 * @returns {void}
 */
async function fetchSchwimmerVonBahnen() { // Definiert die Funktion „fetchSchwimmerVonBahnen“ und ihren Ablauf.
    try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
        console.log(`Schwimmer von Bahnen ${verwaltete_bahnen} holen`); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        const controller = new AbortController(); // Speichert den aus „new AbortController()“ berechneten Wert in „controller“.
        const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 Sekunden Timeout

        const response = await fetch('/action', { // Startet die HTTP-Anfrage und speichert die Antwort in „response“.
            method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
            headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
            body: JSON.stringify([{ 'kommando': "GETB", 'parameter': verwaltete_bahnen, 'timestamp': new Date().toISOString() }]), // Übergibt den serialisierten Inhalt im Anfragekörper.
            signal: controller.signal // Setzt das Objektfeld „signal“ auf den angegebenen Wert (controller.signal).
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        clearTimeout(timeoutId); // Ruft „clearTimeout“ mit den angegebenen Argumenten auf.

        if (response.ok) { // Verzweigt abhängig von der Bedingung „response.ok“.
            const resp = await response.json(); // Liest die JSON-Antwort aus und speichert sie in „resp“.
            console.log("In FetchSchwimmerVonBahnen response:", resp); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            if (resp["updates"]) parseUpdates(resp); // Verzweigt abhängig von der Bedingung „resp["updates"]) parseUpdates(resp);“.
            updateServerStatus(true); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            updateServerStatus(false); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } catch (error) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
        console.log(`Error on fetchSchwimmerVonBahnen (${verwaltete_bahnen}):`, error); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        updateServerStatus(false); // Ruft „updateServerStatus“ mit den angegebenen Argumenten auf.
    } finally { // Beginnt den Abschlussblock, der unabhängig vom Fehlerfall ausgeführt wird.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.


function parseUpdates(resp) { // Definiert die Funktion „parseUpdates“ und ihren Ablauf.
    if (resp["updates"] && Array.isArray(resp["updates"])) { // Verzweigt abhängig von der Bedingung „resp["updates"] && Array.isArray(resp["updates"])“.
        resp["updates"].forEach((eintrag) => { // Wendet die angegebene Verarbeitung auf jedes Element an.
            alleSchwimmer[parseInt(eintrag["nummer"])] = { ...eintrag }; // Ruft „alleSchwimmer[parseInt“ mit den angegebenen Argumenten auf.
            debugLog(`Schwimmer Nummer ${eintrag["nummer"]} aktualisiert`); // Ruft „debugLog“ mit den angegebenen Argumenten auf.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// ----------------------------------------------------------
//  ENDE DATENAUSTAUSCH mit dem Server
// ----------------------------------------------------------

function debugLog(...args) { // Definiert die Funktion „debugLog“ und ihren Ablauf.
    if (DEBUG) console.log(...args); // Verzweigt abhängig von der Bedingung „DEBUG) console.log(...args);“.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Option: Runde abziehen - aus dem Kontextmenü des Schwimmers
document.getElementById("rundeAbziehenOption").addEventListener("click", function () { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    if (clickedDiv) { // Verzweigt abhängig von der Bedingung „clickedDiv“.
        const nummer = parseInt(clickedDiv.dataset.nummer); // Liest eine Ganzzahl für „nummer“ aus der Eingabe.
        if (confirm(`Eine Bahn bei Schwimmer ${nummer} abziehen?`)) { // Verzweigt abhängig von der Bedingung „confirm(`Eine Bahn bei Schwimmer ${nummer} abziehen?`)“.
            const s_data = schwimmer.find(s => s.nummer == nummer); // Speichert den aus „schwimmer.find(s => s.nummer == nummer)“ berechneten Wert in „s_data“.
            console.log("s_data", s_data); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            if (s_data) { // Verzweigt abhängig von der Bedingung „s_data“.
                console.log("Schwimmer: Bahn abziehen", s_data); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
                s_data.bahnen -= 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                render(); // Ruft „render“ mit den angegebenen Argumenten auf.
                actions.push({ // Ruft „actions.push“ mit den angegebenen Argumenten auf.
                    kommando: "ADD", // Setzt das Objektfeld „kommando“ auf den angegebenen Wert ("ADD").
                    parameter: [nummer, -1, s_data.aufBahn], // Übergibt die Parameter der Aktion.
                    timestamp: new Date().toISOString(), // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
                    transmitted: false // Setzt das Objektfeld „transmitted“ auf den angegebenen Wert (false).
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                updateFormIsDirty(true); // Ruft „updateFormIsDirty“ mit den angegebenen Argumenten auf.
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

// Event Listener für Fremdbahnen entfernen
document.getElementById("nurEigene").addEventListener("click", function () { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    let index = schwimmer.findIndex(s => !verwaltete_bahnen.includes(s.aufBahn)); // Speichert den aus „schwimmer.findIndex(s => !verwaltete_bahnen.includes(s.aufBahn))“ berechneten Wert in „index“.
    while (index !== -1) { // Wiederholt den Block, solange die angegebene Bedingung erfüllt ist.
        //lösche das DIV
        const div = document.querySelector(`div[data-nummer="${schwimmer[index].nummer}"]`); // Wählt das benötigte DOM-Element aus und speichert es in „div“.
        removeSchwimmerDiv(div, false, false); // auf Inaktiv sezten - false, render - false - erst wenn alle weg sind 
        index = schwimmer.findIndex(s => !verwaltete_bahnen.includes(s.aufBahn)); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    render(); //hier wird gerendert.
    contextMenu.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

document.getElementById("toggleInfoBar").addEventListener("click", toggleInfoBar); // Registriert einen Ereignis-Handler für das ausgewählte Element.
document.getElementById("bahnen").addEventListener("input", checkBahnenInput); // Registriert einen Ereignis-Handler für das ausgewählte Element.
document.getElementById("bahnen").addEventListener("blur", (event) => { parseBahnenInput(); }); // Registriert einen Ereignis-Handler für das ausgewählte Element.
document.getElementById("bahnen").addEventListener("keydown", (event) => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    if (event.key === 'Enter') { // Verzweigt abhängig von der Bedingung „event.key === 'Enter'“.
        event.preventDefault(); // Ruft „event.preventDefault“ mit den angegebenen Argumenten auf.
        parseBahnenInput(); // Ruft „parseBahnenInput“ mit den angegebenen Argumenten auf.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.



debugLog("Initial commands - Grundlagen einrichten"); // Ruft „debugLog“ mit den angegebenen Argumenten auf.
//alle Dreißig Sekunden die Daten zum Server schicken
setInterval(transmitActions, 30000); // Ruft „setInterval“ mit den angegebenen Argumenten auf.

// zu Beginn Daten vom Server holen
fetchSchwimmer().then(() => { // Ruft „fetchSchwimmer“ mit den angegebenen Argumenten auf.
    // und  nach erhalt die der verwalteten Bahnen eintragen
    fillSchwimmerAusMeinenBahnen(); // Ruft „fillSchwimmerAusMeinenBahnen“ mit den angegebenen Argumenten auf.
    // und einmal zeichnen
    render(); // Ruft „render“ mit den angegebenen Argumenten auf.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

