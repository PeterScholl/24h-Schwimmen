// Tastenfeld-Integration: Funktionen aus dem 2027-Projekt
const person = document.getElementById("person"); // Wählt das benötigte DOM-Element aus und speichert es in „person“.
const bahn = document.getElementById("bahn"); // Wählt das benötigte DOM-Element aus und speichert es in „bahn“.
const ergebnis = document.getElementById("ergebnis"); // Wählt das benötigte DOM-Element aus und speichert es in „ergebnis“.

function taste(ziffer) { // Definiert die Funktion „taste“ und ihren Ablauf.
    person.value += ziffer; // Ergänzt die gedrückte Ziffer im Startnummernfeld.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function löschen() { // Definiert die Funktion „löschen“ und ihren Ablauf.
    person.value = ""; // Leert das Startnummernfeld nach der Verarbeitung.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

async function sendeAction(kommando, parameter, requireExisting = false) { // Definiert die Funktion „sendeAction“ und ihren Ablauf.
    const response = await fetch("/action", { // Startet die HTTP-Anfrage und speichert die Antwort in „response“.
        method: "POST", // Legt die HTTP-Methode der Anfrage fest.
        headers: { "Content-Type": "application/json" }, // Setzt die HTTP-Header der Anfrage.
        body: JSON.stringify([{ // Übergibt den serialisierten Inhalt im Anfragekörper.
            kommando, // Übergibt den angegebenen Wert an den umschließenden Aufruf.
            parameter, // Übergibt den angegebenen Wert an den umschließenden Aufruf.
            timestamp: new Date().toISOString(), // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
            require_existing: requireExisting // Fordert, dass die Startnummer bereits existiert.
        }]) // Schließt den mehrzeiligen Ausdruck an dieser Stelle.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    const result = await response.json(); // Liest die JSON-Antwort aus und speichert sie in „result“.
    if (!response.ok) { // Verzweigt abhängig von der Bedingung „!response.ok“.
        throw new Error(result?.error || "Serverfehler"); // Meldet den angegebenen Fehler an den aufrufenden Ablauf.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    return result; // Gibt result an den Aufrufer zurück.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Tastenfeld-Integration: ADD-Action für die aktuelle Flask-/SQLite-API
async function sendBahnen() { // Definiert die Funktion „sendBahnen“ und ihren Ablauf.
    const nummer = Number(person.value); // Wandelt den Eingabewert in eine Zahl für „nummer“ um.
    const bahnnr = Number(bahn.value); // Wandelt den Eingabewert in eine Zahl für „bahnnr“ um.

    if (!Number.isInteger(nummer) || nummer <= 0 || // Verzweigt abhängig von der Bedingung „!Number.isInteger(nummer) || nummer <= 0 ||“.
        !Number.isInteger(bahnnr) || bahnnr <= 0) { // Vervollständigt die mehrzeilige Prüfung von Startnummer und Bahn.
        ergebnis.textContent = "Ungültige Startnummer oder Bahn"; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        return; // Gibt den berechneten Wert an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
        const result = await sendeAction("ADD", [nummer, 1, bahnnr], true); // Speichert den aus „await sendeAction("ADD", [nummer, 1, bahnnr], true)“ berechneten Wert in „result“.
        const status = result.results?.[0]?.status; // Speichert den aus „result.results?.[0]?.status“ berechneten Wert in „status“.
        if (status === "erfolgreich") { // Verzweigt abhängig von der Bedingung „status === "erfolgreich"“.
            person.value = ""; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            ergebnis.textContent = `Startnummer ${nummer}: Bahn registriert`; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            ergebnis.textContent = status || "Aktion fehlgeschlagen"; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } catch (error) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
        ergebnis.textContent = `Fehler: ${error.message}`; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// Tastenfeld-Integration: GET-Action zum Abfragen einer Startnummer
async function zeigeBahnen() { // Definiert die Funktion „zeigeBahnen“ und ihren Ablauf.
    const nummer = Number(person.value); // Wandelt den Eingabewert in eine Zahl für „nummer“ um.
    if (!Number.isInteger(nummer) || nummer <= 0) { // Verzweigt abhängig von der Bedingung „!Number.isInteger(nummer) || nummer <= 0“.
        ergebnis.textContent = "Ungültige Startnummer"; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        return; // Gibt den berechneten Wert an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
        const result = await sendeAction("GET", [nummer]); // Speichert den aus „await sendeAction("GET", [nummer])“ berechneten Wert in „result“.
        const schwimmer = result.updates?.[0]; // Speichert den aus „result.updates?.[0]“ berechneten Wert in „schwimmer“.
        if (schwimmer) { // Verzweigt abhängig von der Bedingung „schwimmer“.
            ergebnis.textContent = // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                `${schwimmer.vorname || "Schwimmer"} ${schwimmer.nachname || ""} ` + // Beginnt die Rückmeldung mit Vor- und Nachnamen des Schwimmers.
                `hat ${schwimmer.bahnanzahl ?? 0} Bahnen geschwommen`; // Ergänzt den Rückmeldungstext um die Anzahl der geschwommenen Bahnen.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
            ergebnis.textContent = "Startnummer nicht gefunden"; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } catch (error) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
        ergebnis.textContent = `Fehler: ${error.message}`; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

document.getElementById("tastenfeldForm").addEventListener("submit", (event) => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    event.preventDefault(); // Verhindert das automatische Absenden des Formulars durch den Browser.
    sendBahnen(); // Ruft „sendBahnen“ mit den angegebenen Argumenten auf.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
