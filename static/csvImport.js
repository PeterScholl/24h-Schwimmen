import { showStatusMessage } from "./mymodals.js"; // Bindet die benötigten Funktionen beziehungsweise Werte aus dem Modul ein.

// const knownHeaders = ['', 'Nummer', 'Name', 'Bahnanzahl', 'auf_bahn', 'aktiv', 'Aktionen'];

/**
 * Initialisiert den CSV-Import 
 * 
 * @param {String} fileInputSelector  // id des zu holenden Schwimmers -1 gleich alle
 * @param {String} previewContainerSelector
 * @param {String} sendButtonSelector
 * @param {String} options // Dictionary z.B. {url: '/admin', knownHeaders: ['','Nummer']}
 * @returns {void}
 */
export function initCSVImport(fileInputSelector, previewContainerSelector, sendButtonSelector, options = {}) { // Definiert die Funktion „initCSVImport“ und ihren Ablauf.
    const fileInput = document.querySelector(fileInputSelector); // Wählt das benötigte DOM-Element aus und speichert es in „file input“.
    const previewContainer = document.querySelector(previewContainerSelector); // Wählt das benötigte DOM-Element aus und speichert es in „preview container“.
    const sendButton = document.querySelector(sendButtonSelector); // Wählt das benötigte DOM-Element aus und speichert es in „send button“.

    let parsedData = []; // Initialisiert „parsed data“ als leere Liste.

    fileInput.addEventListener('change', async (e) => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        const file = e.target.files[0]; // Speichert den aus „e.target.files[0]“ berechneten Wert in „file“.
        if (!file) return; // Verzweigt abhängig von der Bedingung „!file) return;“.

        const text = await file.text(); // Speichert den aus „await file.text()“ berechneten Wert in „text“.
        // Welcher Separator ist häufiger
        const sepCounts = { ',': (text.match(/,/g) || []).length, ';': (text.match(/;/g) || []).length }; // Initialisiert „sep counts“ als leere Liste.
        const separator = sepCounts[','] > sepCounts[';'] ? ',' : ';'; // Speichert den aus „sepCounts[','] > sepCounts[';'] ? ',' : ';'“ berechneten Wert in „separator“.

        const lines = text.split(/\r?\n/).filter(l => l.trim() !== ''); // Speichert den aus „text.split(/\r?\n/).filter(l => l.trim() !== '')“ berechneten Wert in „lines“.
        const headers = lines[0].split(separator).map(h => h.trim()); // Speichert den aus „lines[0].split(separator).map(h => h.trim())“ berechneten Wert in „headers“.
        if (options.knownHeaders) { // Verzweigt abhängig von der Bedingung „options.knownHeaders“.
            showHeaderMappingModal(headers, mapping => { // Ruft „showHeaderMappingModal“ mit den angegebenen Argumenten auf.
                parsedData = lines.slice(1).map(line => { // Wandelt jedes Element der Sammlung in einen neuen Ergebniswert um.
                    const values = line.split(separator).map(v => // Speichert den aus „line.split(separator).map(v =>“ berechneten Wert in „values“.
                        v.trim().replace(/^"(.*)"$/, '$1') // Ruft „v.trim“ mit den angegebenen Argumenten auf.
                    ); // Schließt den mehrzeiligen Ausdruck an dieser Stelle.
                    const entry = {}; // Initialisiert „entry“ als leeres Objekt.
                    mapping.forEach((key, i) => { // Wendet die angegebene Verarbeitung auf jedes Element an.
                        if (key) entry[key] = values[i]; // Verzweigt abhängig von der Bedingung „key) entry[key] = values[i];“.
                    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                    return entry; // Gibt entry an den Aufrufer zurück.
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                renderPreview(Object.values(mapping).filter(k => k), parsedData, previewContainer); // Behält nur die Elemente bei, die das Filterkriterium erfüllen.
            }, options.knownHeaders, () => { fileInput.value = ''; previewContainer.innerHTML = ''; parsedData = []; }, options.action); // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.

            parsedData = lines.slice(1).map(line => { // Wandelt jedes Element der Sammlung in einen neuen Ergebniswert um.
                const values = line.split(separator).map(v => // Speichert den aus „line.split(separator).map(v =>“ berechneten Wert in „values“.
                    v.trim().replace(/^"(.*)"$/, '$1') // Ruft „v.trim“ mit den angegebenen Argumenten auf.
                ); // Schließt den mehrzeiligen Ausdruck an dieser Stelle.
                return Object.fromEntries(headers.map((h, i) => [h, values[i]])); // Gibt Object.fromEntries(headers.map((h, i) => [h, values[i]])) an den Aufrufer zurück.
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

            renderPreview(headers, parsedData, previewContainer); // Ruft „renderPreview“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    sendButton.addEventListener('click', async () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        if (parsedData.length === 0) return; // Verzweigt abhängig von der Bedingung „parsedData.length === 0) return;“.
        try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
            const url = options.url || '/admin'; // Speichert den aus „options.url || '/admin'“ berechneten Wert in „url“.
            const response = await fetch(url, { // Startet die HTTP-Anfrage und speichert die Antwort in „response“.
                method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
                headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
                body: JSON.stringify({ // Übergibt den serialisierten Inhalt im Anfragekörper.
                    action: options.action || 'import_schwimmer', // Legt die auszuführende Aktion fest.
                    data: parsedData // Übergibt die zu verarbeitenden Datensätze.
                }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            const result = await response.json(); // Liest die JSON-Antwort aus und speichert sie in „result“.
            const label = options.importLabel || 'Einträge'; // Speichert den aus „options.importLabel || 'Einträge'“ berechneten Wert in „label“.
            const detail = (result['neu'] != null) // Speichert den aus „(result['neu'] != null)“ berechneten Wert in „detail“.
                ? `${result['neu']} neu, ${result['aktualisiert']} aktualisiert` // Legt den Ergebniswert für diesen Zweig des bedingten Ausdrucks fest.
                : `${result['importiert']} importiert bzw. aktualisiert`; // Legt den Ergebniswert für diesen Zweig des bedingten Ausdrucks fest.
            showStatusMessage(`${label}: ${detail}`); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
            if (options.onSuccess) options.onSuccess(); // Verzweigt abhängig von der Bedingung „options.onSuccess) options.onSuccess();“.
        } catch (error) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
            showStatusMessage(`Fehler beim Import`, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

/**
 * Initialisiert den JSON-Import 
 * 
 * @param {String} fileInputSelector  
 * @param {String} previewContainerSelector
 * @param {String} sendButtonSelector
 * @param {String} options // Dictionary z.B. {url: '/admin', knownHeaders: ['','Nummer']}
 * @returns {void}
 */
export function initJSONImport(fileInputSelector, previewContainerSelector, sendButtonSelector, options = {}) { // Definiert die Funktion „initJSONImport“ und ihren Ablauf.
    const fileInput = document.querySelector(fileInputSelector); // Wählt das benötigte DOM-Element aus und speichert es in „file input“.
    const previewContainer = document.querySelector(previewContainerSelector); // Wählt das benötigte DOM-Element aus und speichert es in „preview container“.
    const sendButton = document.querySelector(sendButtonSelector); // Wählt das benötigte DOM-Element aus und speichert es in „send button“.

    let parsedJSON = {}; // Initialisiert „parsed json“ als leeres Objekt.

    fileInput.addEventListener('change', async (e) => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        const file = e.target.files[0]; // Speichert den aus „e.target.files[0]“ berechneten Wert in „file“.
        if (!file) return; // Verzweigt abhängig von der Bedingung „!file) return;“.

        try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
            const text = await file.text(); // Speichert den aus „await file.text()“ berechneten Wert in „text“.
            parsedJSON = JSON.parse(text); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.

            // Optionales Preview: Anzahl anzeigen
            previewContainer.innerHTML = `
                <div>Schwimmer: ${parsedJSON.schwimmer?.length || 0}</div>
                <div>Alle Schwimmer: ${Object.keys(parsedJSON.alleSchwimmer || {}).length}</div>
                <div>Actions: ${parsedJSON.actions?.length || 0}</div>
            `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.
        } catch (err) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
            previewContainer.innerHTML = '<div>Fehler beim Einlesen der JSON-Datei.</div>'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            parsedJSON = {}; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    sendButton.addEventListener('click', async () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        if (Object.keys(parsedJSON).length === 0) return; // Verzweigt abhängig von der Bedingung „Object.keys(parsedJSON).length === 0) return;“.

        try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
            const url = options.url || '/admin'; // Speichert den aus „options.url || '/admin'“ berechneten Wert in „url“.
            
            const response = await fetch(url, { // Startet die HTTP-Anfrage und speichert die Antwort in „response“.
                method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
                headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
                body: JSON.stringify(parsedJSON.actions) // Übergibt den serialisierten Inhalt im Anfragekörper.
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            const result = await response.json(); // Liest die JSON-Antwort aus und speichert sie in „result“.
            showStatusMessage(`Import abgeschlossen: ${JSON.stringify(result)}`); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        } catch (err) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
            showStatusMessage('Fehler beim JSON-Import.',false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.


let currentPage = 0; // Speichert den aus „0“ berechneten Wert in „current page“.
let csvHeaders = []; // Initialisiert „csv headers“ als leere Liste.
let csvData = []; // Initialisiert „csv data“ als leere Liste.

function renderPreview(headers, data, container) { // Definiert die Funktion „renderPreview“ und ihren Ablauf.
    // Bei erstem Aufruf: Initialisiere Daten und baue Steuerelemente
    if (headers && data) { // Verzweigt abhängig von der Bedingung „headers && data“.
        csvHeaders = headers; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        csvData = data; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        currentPage = 0; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.

        container.innerHTML = `
      <div>
        Zeige
        <input type="number" id="previewSize" value="20" min="1" style="width: 4ch;"> Einträge pro Seite
      </div>
      <div id="csvTableContainer"></div>
      <div>
        <button id="prevPage">Zurück</button>
        <span id="pageInfo"></span>
        <button id="nextPage">Weiter</button>
      </div>
    `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.

        document.getElementById("previewSize").addEventListener("input", () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
            currentPage = 0; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            renderPreview(); // Nur Tabelle neu
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        document.getElementById("prevPage").addEventListener("click", () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
            if (currentPage > 0) { // Verzweigt abhängig von der Bedingung „currentPage > 0“.
                currentPage--; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                renderPreview(); // Ruft „renderPreview“ mit den angegebenen Argumenten auf.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        document.getElementById("nextPage").addEventListener("click", () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
            const previewSize = parseInt(document.getElementById("previewSize").value, 10) || 20; // Wählt das benötigte DOM-Element aus und speichert es in „preview size“.
            if ((currentPage + 1) * previewSize < csvData.length) { // Verzweigt abhängig von der Bedingung „(currentPage + 1) * previewSize < csvData.length“.
                currentPage++; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                renderPreview(); // Ruft „renderPreview“ mit den angegebenen Argumenten auf.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    // Tabelle neu rendern
    const tableContainer = document.getElementById("csvTableContainer"); // Wählt das benötigte DOM-Element aus und speichert es in „table container“.
    const previewSize = parseInt(document.getElementById("previewSize").value, 10) || 20; // Wählt das benötigte DOM-Element aus und speichert es in „preview size“.
    const start = currentPage * previewSize; // Speichert den aus „currentPage * previewSize“ berechneten Wert in „start“.
    const end = start + previewSize; // Speichert den aus „start + previewSize“ berechneten Wert in „end“.
    const pageRows = csvData.slice(start, end); // Speichert den aus „csvData.slice(start, end)“ berechneten Wert in „page rows“.

    const table = document.createElement("table"); // Speichert den aus „document.createElement("table")“ berechneten Wert in „table“.
    table.innerHTML = `<thead><tr>${csvHeaders.map(h => `<th>${h}</th>`).join("")}</tr></thead>`; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.

    const tbody = document.createElement("tbody"); // Speichert den aus „document.createElement("tbody")“ berechneten Wert in „tbody“.
    for (const row of pageRows) { // Durchläuft die Elemente oder Werte des angegebenen Bereichs.
        const tr = document.createElement("tr"); // Speichert den aus „document.createElement("tr")“ berechneten Wert in „tr“.
        tr.innerHTML = csvHeaders.map(h => `<td>${row[h] ?? ""}</td>`).join(""); // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        tbody.appendChild(tr); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    table.appendChild(tbody); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    tableContainer.innerHTML = ""; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    tableContainer.appendChild(table); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    // Seiteninfo aktualisieren
    const totalPages = Math.ceil(csvData.length / previewSize); // Speichert den aus „Math.ceil(csvData.length / previewSize)“ berechneten Wert in „total pages“.
    document.getElementById("pageInfo").textContent = `Seite ${currentPage + 1} / ${totalPages}`; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function showHeaderMappingModal(headers, onConfirm, knownHeaders, onCancel, cookieKey) { // Definiert die Funktion „showHeaderMappingModal“ und ihren Ablauf.
    const storageKey = cookieKey ? `csvMapping_${cookieKey}` : null; // Speichert den aus „cookieKey ? `csvMapping_${cookieKey}` : null“ berechneten Wert in „storage key“.
    const savedMapping = storageKey ? JSON.parse(localStorage.getItem(storageKey) || '{}') : {}; // Liest JSON-Daten ein und speichert das Ergebnis in „saved mapping“.

    const modal = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „modal“.
    modal.innerHTML = `
        <div class="modal" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        background: white; border: 1px solid #ccc; padding: 1em; box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        z-index: 1000; width: 380px; max-width: 95%; max-height: 80vh; overflow-y: auto;">
            <h3 style="margin-top:0;">Spalten zuordnen</h3>
            <p style="font-size:0.85rem;color:#555;margin:0 0 0.8em;">
                Jede <strong>Spalte der CSV-Datei</strong> (fett) wird einer Datenbankspalte zugeordnet.
                Nicht benötigte Spalten auf <em>Ignorieren</em> lassen.
            </p>
            <form id="headerMappingForm">
                <table style="width:100%;border-collapse:collapse;">
                    <thead>
                        <tr>
                            <th style="text-align:left;padding:4px 6px;border-bottom:1px solid #ccc;font-size:0.85rem;color:#555;">CSV-Spalte</th>
                            <th style="text-align:left;padding:4px 6px;border-bottom:1px solid #ccc;font-size:0.85rem;color:#555;">→ Datenbankfeld</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${headers.map((h, i) => { // Wandelt jedes Element der Sammlung in einen neuen Ergebniswert um.
                            const saved = savedMapping[h] ?? ''; // Speichert den aus „savedMapping[h] ?? ''“ berechneten Wert in „saved“.
                            return `
                            <tr>
                                <td style="padding:4px 6px;"><strong>${h}</strong></td>
                                <td style="padding:4px 6px;">
                                    <select data-index="${i}" data-csvcol="${h}" style="width:100%;">
                                        ${knownHeaders.map(opt => `<option value="${opt}" ${opt === saved ? 'selected' : ''}>${opt || 'Ignorieren'}</option>`).join('')}
                                    </select>
                                </td>
                            </tr>`; // Setzt den mehrzeiligen Ausdruck fort: „</tr>`;“.
                        }).join('')}
                    </tbody>
                </table>
                <div id="mappingError" style="color:red;font-size:0.85rem;min-height:1.2em;margin-top:0.5em;"></div>
                <div style="display:flex;gap:8px;margin-top:0.5em;">
                    <button type="submit">Importieren</button>
                    <button type="button" id="headerMappingCancel">Abbrechen</button>
                </div>
            </form>
        </div>`; // Setzt den mehrzeiligen Ausdruck fort: „</div>`;“.
    document.body.appendChild(modal); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    function checkDuplicates() { // Definiert die Funktion „checkDuplicates“ und ihren Ablauf.
        const selects = Array.from(modal.querySelectorAll('select')); // Wählt das benötigte DOM-Element aus und speichert es in „selects“.
        const values = selects.map(sel => sel.value).filter(v => v !== ''); // Speichert den aus „selects.map(sel => sel.value).filter(v => v !== '')“ berechneten Wert in „values“.
        const dupes = values.filter((v, i) => values.indexOf(v) !== i); // Speichert den aus „values.filter((v, i) => values.indexOf(v) !== i)“ berechneten Wert in „dupes“.
        selects.forEach(sel => { // Wendet die angegebene Verarbeitung auf jedes Element an.
            sel.style.outline = (sel.value !== '' && dupes.includes(sel.value)) ? '2px solid red' : ''; // Ändert die Darstellung des ausgewählten Elements.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        const errEl = modal.querySelector('#mappingError'); // Wählt das benötigte DOM-Element aus und speichert es in „err el“.
        errEl.textContent = dupes.length > 0 // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            ? `Doppelte Zuordnung: ${[...new Set(dupes)].join(', ')}` // Legt den Ergebniswert für diesen Zweig des bedingten Ausdrucks fest.
            : ''; // Legt den Ergebniswert für diesen Zweig des bedingten Ausdrucks fest.
        return dupes.length === 0; // Gibt dupes.length === 0 an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    modal.querySelectorAll('select').forEach(sel => sel.addEventListener('change', checkDuplicates)); // Registriert einen Ereignis-Handler für das ausgewählte Element.

    document.getElementById('headerMappingForm').onsubmit = e => { // Ruft „document.getElementById“ mit den angegebenen Argumenten auf.
        e.preventDefault(); // Ruft „e.preventDefault“ mit den angegebenen Argumenten auf.
        if (!checkDuplicates()) return; // Verzweigt abhängig von der Bedingung „!checkDuplicates()) return;“.
        const selects = Array.from(modal.querySelectorAll('select')); // Wählt das benötigte DOM-Element aus und speichert es in „selects“.
        const mapping = selects.map(sel => sel.value); // Speichert den aus „selects.map(sel => sel.value)“ berechneten Wert in „mapping“.
        if (storageKey) { // Verzweigt abhängig von der Bedingung „storageKey“.
            const toSave = {}; // Initialisiert „to save“ als leeres Objekt.
            selects.forEach(sel => { toSave[sel.dataset.csvcol] = sel.value; }); // Wendet die angegebene Verarbeitung auf jedes Element an.
            localStorage.setItem(storageKey, JSON.stringify(toSave)); // Ruft „localStorage.setItem“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        modal.remove(); // Entfernt das Element aus dem DOM.
        onConfirm(mapping); // Ruft „onConfirm“ mit den angegebenen Argumenten auf.
    }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    document.getElementById('headerMappingCancel').onclick = () => { modal.remove(); if (onCancel) onCancel(); }; // Entfernt das Element aus dem DOM.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.
