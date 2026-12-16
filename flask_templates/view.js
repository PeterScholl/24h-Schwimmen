// Hooks werden aus dem React Objekt geholt
// useState: Speichert und verwaltet veränderliche Daten, die beim Rendern die UI beeinflussen
//           (z.B. Schwimmerdaten, Filterzustand).
// useEffect: Führt Nebenwirkungen aus, z.B. Daten laden, Timer starten, oder Scroll-Intervalle
//            einrichten – also Code, der nicht direkt beim Rendern passiert.
// useRef: Hält veränderliche Werte oder DOM-Referenzen, die sich ändern können, ohne ein
//         erneutes Rendern auszulösen (z.B. Scroll-Position oder Zugriff auf das linke Container-Element).

const { useState, useEffect, useRef } = React; // Bezieht React-Hooks für Zustand, Seiteneffekte und Referenzen.

let lastupdate = new Date("2000-01-01T00:00:00Z").toISOString(); // Ermittelt den aktuellen Zeitpunkt für „lastupdate“.
const offsetInMinutes = new Date().getTimezoneOffset(); // Ermittelt den aktuellen Zeitpunkt für „offset in minutes“.
const offsetInMillis = -offsetInMinutes * 60 * 1000; // Speichert den aus „-offsetInMinutes * 60 * 1000“ berechneten Wert in „offset in millis“.

const bahnLaenge = parseInt("{{bahnlaenge}}"); // Liest eine Ganzzahl für „bahn laenge“ aus der Eingabe.
const SWIMMER_LIST_INTERVAL_MS = {{swimmer_list_interval}} * 1000; // Speichert den aus „{{swimmer_list_interval}} * 1000“ berechneten Wert in „swimmer_list_interval_ms“.

function gibNeueEintraege(neueListe, vorhandeneListe) { // Definiert die Funktion „gibNeueEintraege“ und ihren Ablauf.
    return neueListe.filter(neu => // Gibt neueListe.filter(neu => an den Aufrufer zurück.
        !vorhandeneListe.some(alt => // Prüft, ob kein passender Eintrag in der vorhandenen Liste existiert.
            alt.kommando === neu.kommando && // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            alt.parameter === neu.parameter && // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            alt.zeitstempel === neu.zeitstempel // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        ) // Schließt den mehrzeiligen Ausdruck an dieser Stelle.
    ); // Schließt den mehrzeiligen Ausdruck an dieser Stelle.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

const formatNummer = (nummer) => // Speichert den aus „(nummer) =>“ berechneten Wert in „format nummer“.
    nummer.toString().padStart(NUMMER_LAENGE, '0'); // Ruft „nummer.toString“ mit den angegebenen Argumenten auf.

const NUMMER_LAENGE = 3; // Speichert den aus „3“ berechneten Wert in „nummer_laenge“.


function App() { // Definiert die Funktion „App“ und ihren Ablauf.
    let curSwimmerMap = {}; // Initialisiert „cur swimmer map“ als leeres Objekt.
    let curActions = []; // Initialisiert „cur actions“ als leere Liste.
    const [swimmerMap, setSwimmerMap] = useState({}); // Initialisiert den React-Zustand „swimmerMap“ und seine Aktualisierungsfunktion „setSwimmerMap“.
    // Referenz zum Zwischenspeichern des jeweils aktuellen swimmerMap-States
    const [filterAuswahl, setFilterAuswahl] = useState(""); // Initialisiert den React-Zustand „filterAuswahl“ und seine Aktualisierungsfunktion „setFilterAuswahl“.
    const [shiftLockAktiv, setShiftLockAktiv] = useState(false); // Initialisiert den React-Zustand „shiftLockAktiv“ und seine Aktualisierungsfunktion „setShiftLockAktiv“.
    const [zweispaltigAktiv, setZweispaltigAktiv] = useState(true); // Initialisiert den React-Zustand „zweispaltigAktiv“ und seine Aktualisierungsfunktion „setZweispaltigAktiv“.
    const [gruppenAnzeigeAktiv, setGruppenAnzeigeAktiv] = useState(true); // Initialisiert den React-Zustand „gruppenAnzeigeAktiv“ und seine Aktualisierungsfunktion „setGruppenAnzeigeAktiv“.
    const [unitMeterAktiv, setUnitMeterAktiv] = useState(true); // Initialisiert den React-Zustand „unitMeterAktiv“ und seine Aktualisierungsfunktion „setUnitMeterAktiv“.
    const [nachnameAnzeigenAktiv, setNachnameAnzeigenAktiv] = useState(false); // Initialisiert den React-Zustand „nachnameAnzeigenAktiv“ und seine Aktualisierungsfunktion „setNachnameAnzeigenAktiv“.
    const [footerAktiv, setFooterAktiv] = useState(true); // Initialisiert den React-Zustand „footerAktiv“ und seine Aktualisierungsfunktion „setFooterAktiv“.
    const [fontSize, setFontSize] = useState(16); // Initialisiert den React-Zustand „fontSize“ und seine Aktualisierungsfunktion „setFontSize“.
    const swimmerMapRef = useRef(swimmerMap); // Speichert den aus „useRef(swimmerMap)“ berechneten Wert in „swimmer map ref“.
    const [lapLog, setLapLog] = useState([]); // Initialisiert den React-Zustand „lapLog“ und seine Aktualisierungsfunktion „setLapLog“.
    const [filter, setFilter] = useState({ gruppe: null, nurKinder: false, sortierung: "bahnanzahl" }); // Initialisiert den React-Zustand „filter“ und seine Aktualisierungsfunktion „setFilter“.
    const leftRef = useRef(); // Speichert den aus „useRef()“ berechneten Wert in „left ref“.
    const scrollPosition = useRef(0); // Speichert den aus „useRef(0)“ berechneten Wert in „scroll position“.
    let spezialzeiten = []; // Initialisiert „spezialzeiten“ als leere Liste.

    function gibZeitZukunft(zeit, stunden, minuten) { // Definiert die Funktion „gibZeitZukunft“ und ihren Ablauf.
        const basis = new Date(zeit); // Kopie der gegebenen Zeit
        basis.setHours(basis.getHours() + stunden); // Ruft „basis.setHours“ mit den angegebenen Argumenten auf.
        basis.setMinutes(basis.getMinutes() + minuten); // Ruft „basis.setMinutes“ mit den angegebenen Argumenten auf.
        return basis; // Gibt basis an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    function initSpezialzeiten(startzeit = new Date()) { // Definiert die Funktion „initSpezialzeiten“ und ihren Ablauf.
        spezialzeiten = [ // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            { name: "Tag1", start: startzeit, end: gibZeitZukunft(startzeit, 12, 0) }, // Definiert einen Zeitabschnitt mit Bezeichnung sowie Start- und Endzeit.
            { name: "Geisterstunde", start: gibZeitZukunft(startzeit, 12, 0), end: gibZeitZukunft(startzeit, 13, 0) }, // Definiert einen Zeitabschnitt mit Bezeichnung sowie Start- und Endzeit.
            { name: "Gute Nacht", start: gibZeitZukunft(startzeit, 13, 0), end: gibZeitZukunft(startzeit, 17, 0) }, // Definiert einen Zeitabschnitt mit Bezeichnung sowie Start- und Endzeit.
            { name: "Frühaufsteher", start: gibZeitZukunft(startzeit, 17, 0), end: gibZeitZukunft(startzeit, 18, 0) }, // Definiert einen Zeitabschnitt mit Bezeichnung sowie Start- und Endzeit.
            { name: "Tag2", start: gibZeitZukunft(startzeit, 18, 0), end: gibZeitZukunft(startzeit, 48, 0) } // Definiert einen Zeitabschnitt mit Bezeichnung sowie Start- und Endzeit.
        ]; // Schließt den mehrzeiligen Ausdruck an dieser Stelle.
        //console.log("Spezialzeiten", spezialzeiten);
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    function downloadCSV(headers = ["vorname", "nachname", "istKind", "gruppe", "bahnanzahl"]) { // Definiert die Funktion „downloadCSV“ und ihren Ablauf.
        const maxID = Math.max(...Object.keys(curSwimmerMap).map(s => parseInt(s))); // Speichert den aus „Math.max(...Object.keys(curSwimmerMap).map(s => parseInt(s)))“ berechneten Wert in „max id“.
        console.log("Maximum:", maxID); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        headersspezial = spezialzeiten.map((szeit) => szeit.name); // Wandelt jedes Element der Sammlung in einen neuen Ergebniswert um.
        console.log(`headersspezial: ${headersspezial}`); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        headers = headers.concat(headersspezial); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        console.log("curSwimmerMap", curSwimmerMap); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        const noScale = new Set(['istKind']); // Initialisiert „no scale“ als Sammlung für zugeordnete beziehungsweise eindeutige Werte.
        const spezialNames = new Set(spezialzeiten.map(s => s.name)); // Initialisiert „spezial names“ als Sammlung für zugeordnete beziehungsweise eindeutige Werte.

        let csvRows = [ // Speichert den aus „[“ berechneten Wert in „csv rows“.
            "nummer," + headers.join(',') // Kopfzeile
        ]; // Schließt den mehrzeiligen Ausdruck an dieser Stelle.

        for (let i = 0; i < maxID; i++) { // Durchläuft die Elemente oder Werte des angegebenen Bereichs.
            if (curSwimmerMap[i + 1]) { // Verzweigt abhängig von der Bedingung „curSwimmerMap[i + 1]“.
                const swimmer = curSwimmerMap[i + 1]; // Speichert den aus „curSwimmerMap[i + 1]“ berechneten Wert in „swimmer“.
                // Negative Spezialzeiten auf 0 setzen; Differenz von den größten positiven abziehen
                const spezialWerte = {}; // Initialisiert „spezial werte“ als leeres Objekt.
                spezialzeiten.forEach(szeit => { spezialWerte[szeit.name] = swimmer[szeit.name] ?? 0; }); // Wendet die angegebene Verarbeitung auf jedes Element an.
                let negativSumme = 0; // Speichert den aus „0“ berechneten Wert in „negativ summe“.
                spezialzeiten.forEach(szeit => { // Wendet die angegebene Verarbeitung auf jedes Element an.
                    if (spezialWerte[szeit.name] < 0) { // Verzweigt abhängig von der Bedingung „spezialWerte[szeit.name] < 0“.
                        negativSumme += spezialWerte[szeit.name]; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                        spezialWerte[szeit.name] = 0; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                if (negativSumme < 0) { // Verzweigt abhängig von der Bedingung „negativSumme < 0“.
                    const sorted = Object.keys(spezialWerte).sort((a, b) => spezialWerte[b] - spezialWerte[a]); // Speichert den aus „Object.keys(spezialWerte).sort((a, b) => spezialWerte[b] - spezialWe“ berechneten Wert in „sorted“.
                    let restAbzug = -negativSumme; // Speichert den aus „-negativSumme“ berechneten Wert in „rest abzug“.
                    for (const name of sorted) { // Durchläuft die Elemente oder Werte des angegebenen Bereichs.
                        if (restAbzug <= 0) break; // Verzweigt abhängig von der Bedingung „restAbzug <= 0) break;“.
                        const abzug = Math.min(spezialWerte[name], restAbzug); // Speichert den aus „Math.min(spezialWerte[name], restAbzug)“ berechneten Wert in „abzug“.
                        spezialWerte[name] -= abzug; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                        restAbzug -= abzug; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                csvRows.push(`${i + 1},` + // Ruft „csvRows.push“ mit den angegebenen Argumenten auf.
                    headers.map(header => { // Wandelt jedes Element der Sammlung in einen neuen Ergebniswert um.
                        let value = spezialNames.has(header) ? (spezialWerte[header] ?? 0) : (swimmer[header] ?? ''); // Speichert den aus „spezialNames.has(header) ? (spezialWerte[header] ?? 0) : (swimmer[he“ berechneten Wert in „value“.
                        if (header === 'bahnanzahl' && typeof value === 'number' && value < 0) value = 0; // Verzweigt abhängig von der Bedingung „header === 'bahnanzahl' && typeof value === 'number' && value < 0) value = 0;“.
                        const isNumeric = !noScale.has(header) && (typeof value === 'number' || !isNaN(value)); // Speichert den aus „!noScale.has(header) && (typeof value === 'number' || !isNaN(value))“ berechneten Wert in „is numeric“.
                        if (isNumeric) value *= bahnLaenge; // Verzweigt abhängig von der Bedingung „isNumeric) value *= bahnLaenge;“.
                        const stringValue = value.toString().replace(/"/g, '""');
                        return isNumeric ? stringValue : `"${stringValue}"`;
                    }).join(',')
                );
            } else {
                csvRows.push(`${i + 1},` +
                    headers.map(header => `"0"`).join(',')
                );
            }
        }

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "schwimmerdaten.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    function transformData(eintrag) {
        return {
            kommando: eintrag.kommando,
            parameter: JSON.parse(eintrag.parameter),
            timestamp: eintrag.zeitstempel,
            transmitted: false
        };
    }

    function downloadJSON() {
        // Daten für JSON-Umwandlung in ein Dictionary packen
        const data = { "schwimmer": curSwimmerMap, "actions": curActions.map(transformData) };

        // In JSON-Text umwandeln
        const jsonString = JSON.stringify(data, null, 2);

        // Blob erstellen (Dateiobjekt)
        const blob = new Blob([jsonString], { type: "application/json" });

        // Temporären Download-Link erstellen
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "view_backup.json";

        // Link klicken (Download starten)
        document.body.appendChild(link);
        link.click();

        // Aufräumen
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    function updateBahnen(schwimmerID, anzahl = 1, zeit = new Date().toISOString()) {
        if (curSwimmerMap[schwimmerID]) {
            const s = { ...curSwimmerMap[schwimmerID] }
            s.bahnanzahl += anzahl;
            const zeitD = new Date(zeit);
            spezialzeiten.forEach((t) => {
                if (zeitD >= t.start && zeitD < t.end) {
                    //console.log(`${t.name} bei Schwimmer ${schwimmerID} - Zeit: ${zeit}`);
                    s[t.name] = (s[t.name] ? s[t.name] + anzahl : anzahl);
                }
            })
            curSwimmerMap[schwimmerID] = s;
            setSwimmerMap({ ...curSwimmerMap });
            const newlapcount = s.bahnanzahl
            const lzeit = new Date((new Date(zeit)).getTime() + offsetInMillis);
            setLapLog((prev) => [{
                schwimmer: schwimmerID,
                zeit: lzeit.toISOString(),
                laps: newlapcount,
                vorname: s.vorname
            }, ...prev.slice(0, 19)]);
        }
    }

    function holeNeueDaten(since, nurSchwimmer = false) {
        const parameter = nurSchwimmer ? ["update_swimmer"] : (since ? [since] : []);
        fetch('/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify([{ 'kommando': "VIEW", 'parameter': parameter, 'timestamp': new Date().toISOString() }])
        })
            .then((res) => res.json())
            .then((data) => {
                if (data.swimmerMap) {
                    const isInitialLoad = curActions.length === 0;
                    data.swimmerMap.forEach(s => {
                        if (isInitialLoad || !curSwimmerMap[s.nummer]) {
                            s.bahnanzahl = 0;
                            spezialzeiten.forEach(szeit => s[szeit.name] = 0);
                            curSwimmerMap[s.nummer] = s;
                        } else {
                            const existing = curSwimmerMap[s.nummer];
                            curSwimmerMap[s.nummer] = { ...existing, vorname: s.vorname, nachname: s.nachname, gruppe: s.gruppe, aktiv: s.aktiv, istKind: s.istKind };
                        }
                    });
                    setSwimmerMap({ ...curSwimmerMap });
                }
                if (data.lapLog) setLapLog(data.lapLog);
                if (data.actions) {
                    //console.log("data.actions", JSON.stringify(data.actions));
                    let datasorted = data.actions.filter((x) => x.kommando == "ADD")
                    datasorted.sort((a, b) => a.zeitstempel.localeCompare(b.zeitstempel));
                    const neueElemente = gibNeueEintraege(datasorted, curActions);
                    neueElemente.forEach(element => {
                        // Wenn noch nicht in curActions vorhanden, einfügen
                        curActions.push(element);
                        // Bahnanzahl aktualisieren; unbekannte Schwimmer als Platzhalter anlegen
                        const parameter = JSON.parse(element.parameter);
                        const nummer = parseInt(parameter[0]);
                        if (!curSwimmerMap[nummer]) {
                            //console.log(`Schwimmer ${nummer} unbekannt – Platzhalter angelegt`);
                            const placeholder = { nummer, vorname: `Schwimmer ${nummer}`, nachname: '', gruppe: '', bahnanzahl: 0, aktiv: 1 };
                            spezialzeiten.forEach(szeit => placeholder[szeit.name] = 0);
                            curSwimmerMap[nummer] = placeholder;
                        }
                        if (lastupdate < element.zeitstempel) lastupdate = element.zeitstempel;
                        //console.log(`Update ${nummer} - ${parameter[1]}, ${element.zeitstempel}`);
                        updateBahnen(nummer, parseInt(parameter[1]), element.zeitstempel);
                    });
                }
                if (data.filter) setFilter(data.filter);
            })
            .catch((err) => console.error("Fehler beim Laden:", err));
    }

    // Effekt: immer wenn swimmerMap sich ändert, aktualisiere die Ref
    useEffect(() => {
        swimmerMapRef.current = swimmerMap;
    }, [swimmerMap]);

    //Schriftgrößenänderung
    useEffect(() => {
        document.documentElement.style.setProperty('--font-size', fontSize + 'px');
    }, [fontSize]);

    useEffect(() => {
        function handleKeyDown(e) {
            if (e.shiftKey && e.key === "L") {
                setShiftLockAktiv((prev) => !prev);
            } else if (e.shiftKey && e.key === "D") {
                console.log("Download gedrückt");
                downloadCSV();
            } else if (e.shiftKey && e.key === "Z") {
                console.log("Zweispaltig geändert");
                setZweispaltigAktiv((prev) => !prev);
            } else if (e.shiftKey && e.key === "G") {
                console.log("Gruppenanzeige geändert");
                setGruppenAnzeigeAktiv((prev) => !prev);
            } else if (e.shiftKey && e.key === "N") {
                console.log("Nachnamenanzeige geändert");
                setNachnameAnzeigenAktiv((prev) => !prev);
            } else if (e.shiftKey && e.key === "U") {
                console.log("Einheiten geändert");
                setUnitMeterAktiv((prev) => !prev);
            } else if (e.shiftKey && e.key === "S") {
                holeNeueDaten(null, true);
            } else if (e.shiftKey && e.key === "B") {
                console.log("Download JSON-Backup");
                downloadJSON();
            } else if (e.ctrlKey && e.key === '+') {
                setFontSize(size => Math.min(size + 1, 40));
                e.preventDefault();
            } else if (e.ctrlKey && e.key === '-') {
                setFontSize(size => Math.max(size - 1, 8));
                e.preventDefault();
            } else if (e.shiftKey && e.key === "F") {
                console.log("Footer geändert");
                setFooterAktiv((prev) => !prev);
            }
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        holeNeueDaten();
        initSpezialzeiten(new Date("{{startzeit}}"));
    }, []); // [] - sorgt dafür, dass dieser Effect (diese Funktion) nur ein einziges Mal ausgeführt wird

    // Der Timer für das holen neuer Daten
    useEffect(() => {
        const interval10 = setInterval(() => {
            const date = new Date(lastupdate);
            date.setHours(date.getHours() - 1); // Hole die Daten der letzten Stunde
            holeNeueDaten(date);
        }, 10000); // alle 5 Sekunden
        return () => clearInterval(interval10); // Aufräumen bei Komponentendemontage
    }, []);

    // Periodische Schwimmerlistenaktualisierung (neue Schwimmer integrieren)
    useEffect(() => {
        const intervalSwimmer = setInterval(() => {
            holeNeueDaten(null, true);
        }, SWIMMER_LIST_INTERVAL_MS);
        return () => clearInterval(intervalSwimmer);
    }, []);

    // Der Timer wird in Use-Effect gepackt, damit er erst nach dem ersten Rendern ausgeführt wird
    useEffect(() => {
        if (!shiftLockAktiv) return; // Nur aktivieren wenn Shift Lock aktiv

        const scrollInt = setInterval(() => {
            const container = leftRef.current;
            if (!container) return;
            scrollPosition.current += 8;
            if (scrollPosition.current >= 120+ container.scrollHeight - container.clientHeight) {
                scrollPosition.current = -120;
            }
            container.scrollTop = scrollPosition.current;
        }, 100);

        return () => clearInterval(scrollInt); // Aufräumen
    }, [shiftLockAktiv]); // Neu starten bei Änderung von shiftLockAktiv


    let gefiltert = Object.values(swimmerMap);
    if (filterAuswahl === "nurKinder") {
        gefiltert = gefiltert.filter((s) => s.istKind);
    } else if (filterAuswahl.startsWith("gruppe-")) {
        const gruppe = filterAuswahl.split("-")[1];
        gefiltert = gefiltert.filter((s) => s.gruppe === gruppe);
    }
    gefiltert.sort((a, b) => b.bahnanzahl - a.bahnanzahl);

    // Für zweispaltige Darstellung
    const halb = Math.ceil(gefiltert.length / 2);
    const ersteHaelfte = gefiltert.slice(0, halb);
    const zweiteHaelfte = gefiltert.slice(halb);

    // Für das Gruppenranking
    const gruppenRanking = {};
    if (gruppenAnzeigeAktiv) {
        Object.values(swimmerMap).forEach(s => {
            const gruppe = s.gruppe || '–';
            gruppenRanking[gruppe] = (gruppenRanking[gruppe] || 0) + (s.bahnanzahl || 0);
        });
    }

    // Gruppe "-" entfernen, wenn vorhanden
    delete gruppenRanking['–'];

    // In ein sortiertes Array umwandeln
    const gruppenArray = Object.entries(gruppenRanking)
        .sort((a, b) => b[1] - a[1]); // nach Bahnen absteigend sortieren

    return React.createElement('div', { id: 'root' },
        React.createElement('div', { className: 'left', ref: leftRef },
            React.createElement('div', { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } },
                React.createElement('h2', null, 'Ranking'),
                React.createElement('select', {
                    value: filterAuswahl,
                    onChange: (e) => setFilterAuswahl(e.target.value)
                },
                    React.createElement('option', { value: '' }, 'Alle anzeigen'),
                    React.createElement('option', { value: 'nurKinder' }, 'Nur Kinder')
                )
            ),
            zweispaltigAktiv
                ? React.createElement('div', { style: { display: 'flex', gap: '2rem' } },
                    [ersteHaelfte, zweiteHaelfte].map((liste, spaltenIndex) =>
                        React.createElement('table', { key: spaltenIndex },
                            React.createElement('thead', null,
                                React.createElement('tr', null,
                                    React.createElement('th', null, '#'),
                                    React.createElement('th', null, 'Name'),
                                    React.createElement('th', null, 'Gruppe'),
                                    React.createElement('th', null, (unitMeterAktiv ? 'Strecke(m)' : 'Bahnen'))
                                )
                            ),
                            React.createElement('tbody', null,
                                liste.map((s, i) =>
                                    React.createElement('tr', { key: s.nummer },
                                        React.createElement('td', null, (spaltenIndex === 0 ? i : i + halb) + 1),
                                        React.createElement('td', null, `(${formatNummer(s.nummer)}) ${s.vorname} ${nachnameAnzeigenAktiv ? s.nachname : ""}`),
                                        React.createElement('td', null, s.gruppe),
                                        React.createElement('td', null, (unitMeterAktiv ? s.bahnanzahl * bahnLaenge : s.bahnanzahl))
                                    )
                                )
                            )
                        )
                    )
                )
                : React.createElement('table', null,
                    React.createElement('thead', null,
                        React.createElement('tr', null,
                            React.createElement('th', null, '#'),
                            React.createElement('th', null, 'Name'),
                            React.createElement('th', null, 'Gruppe'),
                            React.createElement('th', null, (unitMeterAktiv ? 'Strecke(m)' : 'Bahnen'))
                        )
                    ),
                    React.createElement('tbody', null,
                        gefiltert.map((s, i) =>
                            React.createElement('tr', { key: s.nummer },
                                React.createElement('td', null, i + 1),
                                React.createElement('td', null, `(${formatNummer(s.nummer)}) ${s.vorname} ${nachnameAnzeigenAktiv ? s.nachname : ""}`),
                                React.createElement('td', null, s.gruppe),
                                React.createElement('td', null, (unitMeterAktiv ? s.bahnanzahl * bahnLaenge : s.bahnanzahl))
                            )
                        )
                    )
                )
        ),
        React.createElement('div', { className: 'right' },
            React.createElement('h2', null, 'Letzte Bahnen'),
            lapLog.map((l, i) =>
                React.createElement('div', { key: i },
                    `${l.zeit.split("T")[1].split(".")[0]} – ${l.vorname} (${l.schwimmer}) hat angeschlagen: ${l.laps} Bahnen`
                )
            ),
            gruppenAnzeigeAktiv
                ? React.createElement('div', null,
                    React.createElement('h3', null, 'Gruppenwertung'),
                    React.createElement('table', null,
                        React.createElement('thead', null,
                            React.createElement('tr', null,
                                React.createElement('th', null, '#'),
                                React.createElement('th', null, 'Gruppe'),
                                React.createElement('th', null, (unitMeterAktiv ? 'Strecke(m)' : 'Bahnen'))
                            )
                        ),
                        React.createElement('tbody', null,
                            gruppenArray.map(([gruppe, bahnen], i) =>
                                React.createElement('tr', { key: gruppe },
                                    React.createElement('td', null, i + 1), // Rang
                                    React.createElement('td', null, gruppe),
                                    React.createElement('td', null, (unitMeterAktiv ? bahnen * bahnLaenge : bahnen))
                                )
                            )
                        )
                    )
                )
                : null
        ),
        footerAktiv
        ? React.createElement('div', { className: 'footer' }, 'Ein Projekt der Informatik-AG des Albert-Einstein-Gymnasiums')
        : null
    );
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));