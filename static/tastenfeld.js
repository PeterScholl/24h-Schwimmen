// Tastenfeld-Integration: Funktionen aus dem 2027-Projekt
const person = document.getElementById("person");
const bahn = document.getElementById("bahn");
const ergebnis = document.getElementById("ergebnis");

function taste(ziffer) {
    person.value += ziffer;
}

function löschen() {
    person.value = "";
}

async function sendeAction(kommando, parameter) {
    const response = await fetch("/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([{
            kommando,
            parameter,
            timestamp: new Date().toISOString()
        }])
    });

    const result = await response.json();
    if (!response.ok) {
        throw new Error(result?.error || "Serverfehler");
    }
    return result;
}

// Tastenfeld-Integration: ADD-Action für die aktuelle Flask-/SQLite-API
async function sendBahnen() {
    const nummer = Number(person.value);
    const bahnnr = Number(bahn.value);

    if (!Number.isInteger(nummer) || nummer <= 0 ||
        !Number.isInteger(bahnnr) || bahnnr <= 0) {
        ergebnis.textContent = "Ungültige Startnummer oder Bahn";
        return;
    }

    try {
        const result = await sendeAction("ADD", [nummer, 1, bahnnr]);
        const status = result.results?.[0]?.status;
        if (status === "erfolgreich") {
            person.value = "";
            ergebnis.textContent = `Startnummer ${nummer}: Bahn registriert`;
        } else {
            ergebnis.textContent = status || "Aktion fehlgeschlagen";
        }
    } catch (error) {
        ergebnis.textContent = `Fehler: ${error.message}`;
    }
}

// Tastenfeld-Integration: GET-Action zum Abfragen einer Startnummer
async function zeigeBahnen() {
    const nummer = Number(person.value);
    if (!Number.isInteger(nummer) || nummer <= 0) {
        ergebnis.textContent = "Ungültige Startnummer";
        return;
    }

    try {
        const result = await sendeAction("GET", [nummer]);
        const schwimmer = result.updates?.[0];
        if (schwimmer) {
            ergebnis.textContent =
                `${schwimmer.vorname || "Schwimmer"} ${schwimmer.nachname || ""} ` +
                `hat ${schwimmer.bahnanzahl ?? 0} Bahnen geschwommen`;
        } else {
            ergebnis.textContent = "Startnummer nicht gefunden";
        }
    } catch (error) {
        ergebnis.textContent = `Fehler: ${error.message}`;
    }
}

document.getElementById("tastenfeldForm").addEventListener("submit", (event) => {
    event.preventDefault();
    sendBahnen();
});
