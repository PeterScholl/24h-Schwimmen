import { showStatusMessage } from './mymodals.js'
import { initCSVImport, initJSONImport } from './csvImport.js'

// Globale Variablen für die Schwimmer und User Tabelle
let swimmerData = [];
let userData = [];
let tableCurrentPage = 1;
let tableRowsPerPage = 10;

const adminButton = document.getElementById("adminAktionen");
const adminMenu = document.getElementById("adminMenu");

adminButton.addEventListener("click", (e) => {
    adminMenu.style.left = e.pageX + "px";
    adminMenu.style.top = e.pageY + "px";
    adminMenu.style.display = "block";
});

document.addEventListener("click", (e) => {
    //console.log("click auf Target", e.target);
    if (e.target !== adminButton) {
        adminMenu.style.display = "none";
    }
});

document.getElementById("downloadBackupBtn")
    .addEventListener("click", () => window.open('/backupsql'));

document.getElementById("new_password_form").addEventListener("submit", function (e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    fetch("/admin", {
        method: "POST",
        body: formData
    })
        .then(response => {
            return response.text().then(text => {
                showStatusMessage(text, response.ok);
            });
        })
        .catch(err => {
            showStatusMessage("NETZWERKFEHLER: " + err.message, false);
        });
});

function initNav() {
    //initialisiert die Naviagtionsleiste
    const navbar = document.getElementById('navbar');
    let button = document.createElement('button');
    button.innerText = "Benutzer";
    button.addEventListener('click', () => showUserTable());
    navbar.appendChild(button);
    button = document.createElement('button');
    button.innerText = "Clients";
    button.addEventListener('click', () => showClientTable());
    navbar.appendChild(button);
    button = document.createElement('button');
    button.innerText = "Schwimmer";
    button.addEventListener('click', () => showSwimmerTable());
    navbar.appendChild(button);
    button = document.createElement('button');
    button.innerText = "Aktionen";
    button.addEventListener('click', () => showActionsTable());
    navbar.appendChild(button);
    button = document.createElement('button');
    button.innerText = "Checks";
    button.addEventListener('click', () => showChecksSection());
    navbar.appendChild(button);
    button = document.createElement('button');
    button.innerText = "View";
    button.addEventListener('click', () => showViewSection());
    navbar.appendChild(button);
    button = document.createElement('button');
    button.innerText = "SchwimmerLog";
    button.addEventListener('click', () => showSchwimmerLog());
    navbar.appendChild(button);
    button = document.createElement('button');
    button.innerText = "Konfiguration";
    button.addEventListener('click', () => showConfigSection());
    navbar.appendChild(button);
}

function initAdminMenu() {
    const adminMenuUL = document.getElementById('adminMenu').querySelector('ul');
    let li = document.createElement('li');
    li.innerText = "Benutzer anlegen";
    li.addEventListener('click', () => showSection('adduser'));
    adminMenuUL.appendChild(li);
    li = document.createElement('li');
    li.innerText = "Schwimmer verwalten";
    li.addEventListener('click', () => showSection('swimmer'));
    adminMenuUL.appendChild(li);
    li = document.createElement('li');
    li.innerText = "Aktionen ansehen";
    li.addEventListener('click', () => showSection('actions'));
    adminMenuUL.appendChild(li);
    li = document.createElement('li');
    li.innerText = "QR - Code";
    li.addEventListener('click', () => showQRSection());
    adminMenuUL.appendChild(li);
    li = document.createElement('li');
    li.innerText = "Für neues Event zurücksetzen";
    li.style.color = '#c62828';
    li.addEventListener('click', () => showResetSection());
    adminMenuUL.appendChild(li);
}

function showSection(id) {
    document
        .querySelectorAll(".admin-section")
        .forEach((s) => (s.style.display = "none"));
    document.getElementById(id).style.display = "block";
}

// ************ Render User Table *****************
function showUserTable() {
    showSection('user');
    // Initiales Laden
    fetch('/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ action: 'get_table_benutzer' })
    })
        .then(response => response.json())
        .then(data => {
            userData = data;
            console.log("Userdaten gelesen", data);
            const section = document.querySelector('#user');
            section.innerHTML = '';
            const heading = document.createElement('h2');
            heading.textContent = `Benutzer (${data.length})`;
            heading.style.display = "inline-block";
            section.appendChild(heading);
            // Button um CSV herunterzuladen
            const csvbutton = document.createElement('Button');
            csvbutton.textContent = "CSV-Download";
            csvbutton.style.margin = "0px 5px 0px 20px"; // oben-rechts-unten-links
            csvbutton.addEventListener("click", () => downloadCSV(userData));
            section.appendChild(csvbutton);
            // Button um neuen User anzulegen
            const newbutton = document.createElement('Button');
            newbutton.textContent = "Neuer Nutzer";
            newbutton.style.margin = "0px 0px"; //oben/unten - links/rechts
            newbutton.addEventListener("click", () => showSection('adduser'));
            section.appendChild(newbutton);
            // Seitendarstellungskontrolle
            // Alle alten Divs paginationcontrol löschen - sollte maximal eins sein
            document.querySelectorAll('div#paginationControls').forEach(el => el.remove());
            const controls = document.createElement('div');
            controls.id = 'paginationControls';
            section.appendChild(controls);
            // Tabelle für die Daten
            const stable = document.createElement('table');
            stable.id = 'userTable';
            section.appendChild(stable);
            // Bereich für den Datenimport
            section.appendChild(document.createElement('hr'));
            const importInfo = document.createElement('p');
            importInfo.style.cssText = 'font-size:0.9rem;color:#555;max-width:600px;';
            importInfo.innerHTML = `
                <strong>CSV-Import:</strong> Pflichtfeld ist <code>benutzername</code>.
                Optional: <code>name</code>, <code>passwort</code>, <code>admin</code> (0 oder 1).<br>
                Existiert ein Benutzer mit dem Benutzernamen bereits, werden <em>Name</em> und <em>Admin-Status</em> aktualisiert.
                Das Passwort wird nur geändert, wenn es in der CSV angegeben ist.
                Fehlt das Passwort bei einem neuen Benutzer, wird ein Zufallspasswort vergeben – bitte anschließend ändern.
            `;
            section.appendChild(importInfo);
            const input = document.createElement('input');
            input.type = 'file';
            input.id = 'csvInput';
            section.appendChild(input);
            const div = document.createElement('div');
            div.id = 'csvPreviewContainer';
            section.appendChild(div);
            const button = document.createElement('button');
            button.id = "csvSend";
            button.innerText = 'Importieren';
            section.appendChild(button);
            initCSVImport('#csvInput', '#csvPreviewContainer', '#csvSend', {
                url: '/admin',
                action: 'import_benutzer',
                knownHeaders: ['', 'benutzername', 'name', 'passwort', 'admin'],
                importLabel: 'Benutzer',
                onSuccess: () => showUserTable()
            });
            renderTable(userData, 'userTable', ['id', 'name', 'benutzername', 'admin'], { 'Del': delUser, 'Edit': editUser });
        })
        .catch(error => {
            console.error('Fehler beim Abrufen der Schwimmer-Daten:', error);
        });
}

function editUser(id) {
    const u = userData.find(u => parseInt(u.id) === parseInt(id));
    if (!u) return;

    let dlg = document.getElementById('editUserDialog');
    if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.id = 'editUserDialog';
        dlg.style.cssText = 'padding:1.5rem; min-width:280px; border-radius:6px;';
        document.body.appendChild(dlg);
    }

    dlg.innerHTML = `
        <h3 style="margin-top:0">Benutzer „${u.benutzername}" bearbeiten</h3>
        <label style="display:block;margin-bottom:6px">Anzeigename<br>
            <input id="euName" type="text" value="${u.name ?? ''}" style="width:100%;box-sizing:border-box">
        </label>
        <label style="display:block;margin-bottom:6px">Neues Passwort <span style="color:#888;font-size:0.85em">(leer lassen = unverändert)</span><br>
            <input id="euPasswort" type="password" style="width:100%;box-sizing:border-box">
        </label>
        <label style="display:block;margin-bottom:12px">
            <input id="euAdmin" type="checkbox" ${u.admin ? 'checked' : ''}> Admin-Rechte
        </label>
        <div style="display:flex;gap:8px;justify-content:flex-end">
            <button id="euSave">Speichern</button>
            <button id="euCancel">Abbrechen</button>
        </div>
    `;

    dlg.querySelector('#euCancel').onclick = () => dlg.close();
    dlg.querySelector('#euSave').onclick = () => {
        const payload = {
            action: 'edit_user',
            id: id,
            name:   dlg.querySelector('#euName').value.trim(),
            admin:  dlg.querySelector('#euAdmin').checked ? 1 : 0,
        };
        const pw = dlg.querySelector('#euPasswort').value;
        if (pw) payload.passwort = pw;

        fetch('/admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        }).then(r => r.text().then(text => {
            if (r.ok) {
                Object.assign(u, { name: payload.name, admin: payload.admin });
                showStatusMessage(`Benutzer ${u.benutzername} gespeichert`, true);
                dlg.close();
                renderTable(userData, 'userTable', ['id', 'name', 'benutzername', 'admin'], { 'Del': delUser, 'Edit': editUser });
            } else {
                showStatusMessage(`Fehler: ${text}`, false);
            }
        }));
    };

    dlg.showModal();
}

function delUser(nummer) {
    if (confirm(`Benutzer ${nummer} wirklich löschen?`)) {
        fetch('/admin', {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "delete_user",
                nummer: nummer
            }),
        })
            .then(response => response.text().then(text => {
                if (response.ok) {
                    showStatusMessage(`Benutzer ${nummer} gelöscht`, true);
                    showUserTable();
                } else {
                    showStatusMessage(`Fehler beim Löschen:\n${text}`, false);
                }
            }))
            .catch(error => {
                showStatusMessage(`Netzwerkfehler: ${error}`, false);
                console.error('Netzwerkfehler:', error);
            });
    }
}



// ***************** Render Client Table ***************************
let clientData     = [];
let clientSortCol  = 'zeitpunkt_letzte_aktion';
let clientSortDir  = 'desc';
let clientDeleteMode = false;

function showClientTable() {
    showSection('client');
    fetch('/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ action: 'get_table_clients' })
    })
    .then(r => r.json())
    .then(data => {
        clientData = data;
        clientDeleteMode = false;
        renderClientTable();
    });
}

function renderClientTable() {
    const section = document.getElementById('client');
    const titleEl = section.querySelector('h2');

    if (titleEl) {
        titleEl.style.cssText = 'display:flex; align-items:center; gap:10px; flex-wrap:wrap;';
        titleEl.innerHTML = '';
        const titleText = document.createElement('span');
        titleText.textContent = `Clients (${clientData.length})`;
        titleEl.appendChild(titleText);

        const deleteBtn = document.createElement('button');
        if (clientDeleteMode) {
            deleteBtn.textContent = 'Abbrechen';
            deleteBtn.style.cssText = 'font-size:0.75em;padding:2px 8px;cursor:pointer;border-radius:3px;';
            deleteBtn.onclick = () => { clientDeleteMode = false; renderClientTable(); };
            titleEl.appendChild(deleteBtn);
            const info = document.createElement('span');
            info.style.cssText = 'font-size:0.75em;color:#555;font-weight:normal;';
            info.textContent = 'Klicke auf den Zeitstempel des zuletzt aktiven Clients, der noch behalten werden soll — alle älteren werden gelöscht.';
            titleEl.appendChild(info);
        } else {
            deleteBtn.textContent = 'Inaktive Clients löschen …';
            deleteBtn.style.cssText = 'font-size:0.75em;background:#8b2020;color:white;border:none;padding:2px 8px;cursor:pointer;border-radius:3px;';
            deleteBtn.onclick = () => { clientDeleteMode = true; renderClientTable(); };
            titleEl.appendChild(deleteBtn);
        }
    }

    const table = document.getElementById('clientTable');
    table.innerHTML = '';

    if (clientData.length === 0) {
        table.innerHTML = '<tr><th>Keine Einträge</th></tr>';
        return;
    }

    // Sortieren
    const sorted = [...clientData].sort((a, b) => {
        const va = a[clientSortCol] ?? '';
        const vb = b[clientSortCol] ?? '';
        const cmp = String(va).localeCompare(String(vb), undefined, { numeric: true });
        return clientSortDir === 'asc' ? cmp : -cmp;
    });

    // Header
    const headerRow = document.createElement('tr');
    Object.keys(clientData[0]).forEach(key => {
        const th = document.createElement('th');
        th.style.cssText = 'cursor:pointer;user-select:none;';
        const label = key.charAt(0).toUpperCase() + key.slice(1);
        th.textContent = key === clientSortCol
            ? label + (clientSortDir === 'asc' ? ' ↑' : ' ↓')
            : label;
        th.addEventListener('click', () => {
            if (clientSortCol === key) {
                clientSortDir = clientSortDir === 'asc' ? 'desc' : 'asc';
            } else {
                clientSortCol = key;
                clientSortDir = 'asc';
            }
            renderClientTable();
        });
        headerRow.appendChild(th);
    });
    table.appendChild(headerRow);

    // Zeilen
    sorted.forEach(entry => {
        const row = document.createElement('tr');
        Object.entries(entry).forEach(([key, value]) => {
            const td = document.createElement('td');
            if (!key.includes('zeitpunkt')) td.classList.add('truncated');
            td.textContent = value ?? '';
            if (clientDeleteMode && key === 'zeitpunkt_letzte_aktion') {
                td.style.cssText = 'cursor:pointer;color:#1565c0;text-decoration:underline;white-space:nowrap;';
                td.title = 'Klicken: diesen Client behalten, alle älteren löschen';
                td.addEventListener('click', () => {
                    const ts = value;
                    const readable = ts ? new Date(ts).toLocaleString('de-DE') : ts;
                    if (confirm(`Alle Clients löschen, die vor dem ${readable} zuletzt aktiv waren?\n\nClient ${entry.id} (${entry.ip}) und neuere Clients bleiben erhalten.\nClients, auf die noch Aktionen oder Schwimmer verweisen, bleiben ebenfalls erhalten.`)) {
                        fetch('/admin', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ action: 'delete_clients_before', zeitpunkt: ts })
                        })
                        .then(r => r.json())
                        .then(result => {
                            if (result.error) {
                                showStatusMessage(`Fehler: ${result.error}`, false);
                                return;
                            }
                            showStatusMessage(`${result.deleted} Client(s) gelöscht, ${result.kept} wegen Verweisen behalten`);
                            clientDeleteMode = false;
                            showClientTable();
                        })
                        .catch(err => showStatusMessage(`Fehler: ${err}`, false));
                    }
                });
            }
            row.appendChild(td);
        });
        table.appendChild(row);
    });
}

// ************ Render Swimmer Table *****************
function showSwimmerTable() {
    showSection('swimmer');
    // Initiales Laden
    fetch('/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ action: 'get_table_swimmer' })
    })
        .then(response => response.json())
        .then(data => {
            swimmerData = data;
            console.log("Schwimmerdaten gelesen", data);
            const section = document.querySelector('#swimmer');
            section.innerHTML = '';
            const heading = document.createElement('h2');
            heading.textContent = `Schwimmer (${data.length})`;
            heading.style.display = "inline-block";
            section.appendChild(heading);
            // Button um CSV herunterzuladen
            const csvbutton = document.createElement('Button');
            csvbutton.textContent = "CSV";
            csvbutton.style.margin = "0px 10px";
            csvbutton.addEventListener("click", () => downloadCSV(swimmerData, ["nummer", "vorname", "nachname", "istKind", "gruppe", "bahnanzahl"]));
            section.appendChild(csvbutton);
            const addbutton = document.createElement('button');
            addbutton.textContent = "+ Anlegen";
            addbutton.style.margin = "0px 10px";
            addbutton.addEventListener("click", () => addSwimmer());
            section.appendChild(addbutton);
            // Filter
            const filterWrap = document.createElement('div');
            filterWrap.style.margin = '8px 0';
            const filterLabel = document.createElement('label');
            filterLabel.textContent = 'Filter: ';
            const filterInput = document.createElement('input');
            filterInput.type = 'text';
            filterInput.id = 'swimmerFilter';
            filterInput.placeholder = 'Vorname, Nachname oder Gruppe…';
            filterInput.style.width = '220px';
            filterWrap.appendChild(filterLabel);
            filterWrap.appendChild(filterInput);
            section.appendChild(filterWrap);

            // Seitendarstellungskontrolle
            // Alle alten Divs paginationcontrol löschen - sollte maximal eins sein
            document.querySelectorAll('div#paginationControls').forEach(el => el.remove());
            const controls = document.createElement('div');
            controls.id = 'paginationControls';
            section.appendChild(controls);
            // Tabelle für die Daten
            const stable = document.createElement('table');
            stable.id = 'swimmerTable';
            section.appendChild(stable);
            // Bereich für den Datenimport
            section.appendChild(document.createElement('hr'));
            const importInfo = document.createElement('p');
            importInfo.style.cssText = 'font-size:0.9rem;color:#555;margin:6px 0 10px;';
            importInfo.innerHTML =
                '<strong>CSV-Import:</strong> Spalten der Datei werden im nächsten Schritt den Datenbankfeldern zugeordnet. ' +
                'Pflichtfeld ist <em>nummer</em>. ' +
                'Felder ohne Zuordnung (Ignorieren) bleiben unverändert.<br>' +
                'Existiert ein Schwimmer mit der Nummer bereits, werden nur Name, Gruppe und Kind-Flag aktualisiert — ' +
                'geschwommene Bahnen und der Aktiv-Status bleiben erhalten.';
            section.appendChild(importInfo);
            const input = document.createElement('input');
            input.type = 'file';
            input.id = 'csvInput';
            section.appendChild(input);
            const div = document.createElement('div');
            div.id = 'csvPreviewContainer';
            section.appendChild(div);
            const button = document.createElement('button');
            button.id = "csvSend";
            button.innerText = 'Importieren';
            section.appendChild(button);
            initCSVImport('#csvInput', '#csvPreviewContainer', '#csvSend', { url: '/admin',
                action: 'import_schwimmer',
                knownHeaders: ['', 'nummer', 'vorname', 'nachname', 'istKind', 'istErw', 'gruppe'],
                importLabel: 'Schwimmer',
                onSuccess: () => showSwimmerTable()
            });

            const swimmerHeader = ['nummer', 'vorname', 'nachname', 'istKind', 'gruppe', 'bahnanzahl', 'auf_bahn', 'aktiv'];
            const swimmerAktionen = { 'Del': deleteSwimmer, 'Edit': editSwimmer };

            function applySwimmerFilter() {
                const term = filterInput.value.trim().toLowerCase();
                const filtered = term
                    ? swimmerData.filter(s =>
                        ['vorname', 'nachname', 'gruppe'].some(f => (s[f] ?? '').toLowerCase().includes(term)))
                    : swimmerData;
                tableCurrentPage = 1;
                renderTable(filtered, 'swimmerTable', swimmerHeader, swimmerAktionen);
            }

            filterInput.addEventListener('input', applySwimmerFilter);
            renderTable(swimmerData, 'swimmerTable', swimmerHeader, swimmerAktionen);
        })
        .catch(error => {
            console.error('Fehler beim Abrufen der Schwimmer-Daten:', error);
        });
}

function capitalizeFirstLetter(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}


function renderTable(data, table_id, header = ['nummer', 'name', 'bahnanzahl', 'auf_bahn', 'aktiv'], aktionen = {}) {
    const table = document.getElementById(table_id);
    table.innerHTML = ''; // Erst mal löschen
    table.style.margin = '5px auto';

    console.log(`Aktionen: ${aktionen}`);

    // Tabellen-Header erzeugen
    const headerRow = document.createElement('tr');
    header.concat((Object.keys(aktionen).length > 0 ? ['Aktionen'] : [])).forEach(key => {
        const th = document.createElement('th');
        th.textContent = capitalizeFirstLetter(key);
        headerRow.appendChild(th);
    });
    table.appendChild(headerRow);

    // Daten sortieren
    const sorted = [...data].sort((a, b) => parseInt(a.nummer) - parseInt(b.nummer));

    // Seitenanzahl
    const totalPages = tableRowsPerPage === 0 ? 1 : Math.ceil(data.length / tableRowsPerPage);
    tableCurrentPage = Math.min(tableCurrentPage, totalPages)
    const start = (tableCurrentPage - 1) * tableRowsPerPage;
    const pageData = tableRowsPerPage === 0 ? sorted : sorted.slice(start, start + tableRowsPerPage);

    pageData.forEach(entry => {
        //console.log("Entry",entry);
        const row = document.createElement('tr');
        // Zellen erstellen
        header.forEach(key => {
            const td = document.createElement('td');
            const val = entry[key] ? entry[key] : (entry[key] == 0 ? '0' : '');
            td.style.whiteSpace = 'nowrap';
            if (table_id === 'swimmerTable' && key === 'nummer') {
                const link = document.createElement('a');
                link.textContent = schwimmerNrLen > 0 ? String(val).padStart(schwimmerNrLen, '0') : val;
                link.href = '#';
                link.style.cssText = 'cursor:pointer;color:#0066cc;';
                link.addEventListener('click', e => { e.preventDefault(); showSchwimmerLog(val); });
                td.appendChild(link);
            } else {
                td.textContent = val;
            }
            row.appendChild(td);
        });

        // Aktionen
        if (Object.keys(aktionen).length > 0) {
            console.log("Creating Aktion TD");
            const actionTd = document.createElement('td');
            actionTd.style.whiteSpace = 'nowrap';
            for (const [key, value] of Object.entries(aktionen)) {
                const delBtn = document.createElement('button');
                delBtn.textContent = key;
                delBtn.onclick = () => value(entry[header[0].toLowerCase()]);
                actionTd.appendChild(delBtn);
            }
            row.appendChild(actionTd);
        }

        table.appendChild(row);
    });

    renderPaginationControls(data, table_id, header, aktionen);
}


function renderPaginationControls(data, table_id, header, aktionen = {}) {
    const controls = document.getElementById('paginationControls');
    controls.innerHTML = '';
    const totalPages = tableRowsPerPage === 0 ? 1 : Math.ceil(data.length / tableRowsPerPage);

    const back = document.createElement('button');
    back.textContent = 'Zurück';
    back.disabled = tableCurrentPage === 1;
    back.onclick = () => { tableCurrentPage--; renderTable(data, table_id, header, aktionen); };

    const next = document.createElement('button');
    next.textContent = 'Weiter';
    next.disabled = tableCurrentPage === totalPages;
    next.onclick = () => { tableCurrentPage++; renderTable(data, table_id, header, aktionen); };

    const label = document.createElement('span');
    label.innerText = 'Einträge pro Seite:';
    label.style.marginLeft = '20px';

    const select = document.createElement('select');
    select.style.margin = '0px 20px 0px 0px';
    [10, 20, 50, 0].forEach(size => {
        const option = document.createElement('option');
        option.value = size;
        option.textContent = size === 0 ? 'Alle' : size;
        if (tableRowsPerPage === size) option.selected = true;
        select.appendChild(option);
    });
    select.onchange = (e) => {
        tableRowsPerPage = parseInt(e.target.value);
        tableCurrentPage = 1;
        renderTable(data, table_id, header, aktionen);
    };

    controls.appendChild(back);
    controls.appendChild(label);
    controls.appendChild(select);
    controls.appendChild(next);
}

function editSwimmer(nummer) {
    const s = swimmerData.find(s => parseInt(s.nummer) === parseInt(nummer));
    if (!s) return;

    // Dialog einmalig anlegen oder wiederverwenden
    let dlg = document.getElementById('editSwimmerDialog');
    if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.id = 'editSwimmerDialog';
        dlg.style.cssText = 'padding:1.5rem; min-width:280px; border-radius:6px;';
        document.body.appendChild(dlg);
    }

    dlg.innerHTML = `
        <h3 style="margin-top:0">Schwimmer ${String(s.nummer).padStart(schwimmerNrLen, '0')} bearbeiten</h3>
        <label style="display:block;margin-bottom:6px">Vorname<br>
            <input id="esVorname" type="text" value="${s.vorname ?? ''}" style="width:100%;box-sizing:border-box">
        </label>
        <label style="display:block;margin-bottom:6px">Nachname<br>
            <input id="esNachname" type="text" value="${s.nachname ?? ''}" style="width:100%;box-sizing:border-box">
        </label>
        <label style="display:block;margin-bottom:6px">Gruppe<br>
            <input id="esGruppe" type="text" value="${s.gruppe ?? ''}" style="width:100%;box-sizing:border-box">
        </label>
        <label style="display:block;margin-bottom:12px">
            <input id="esIstKind" type="checkbox" ${s.istKind ? 'checked' : ''}> Kind
        </label>
        <div style="display:flex;gap:8px;justify-content:flex-end">
            <button id="esSave">Speichern</button>
            <button id="esCancel">Abbrechen</button>
        </div>
    `;

    dlg.querySelector('#esCancel').onclick = () => dlg.close();
    dlg.querySelector('#esSave').onclick = () => {
        const payload = {
            action: 'edit_swimmer',
            nummer: nummer,
            vorname:  dlg.querySelector('#esVorname').value.trim(),
            nachname: dlg.querySelector('#esNachname').value.trim(),
            gruppe:   dlg.querySelector('#esGruppe').value.trim(),
            istKind:  dlg.querySelector('#esIstKind').checked ? 1 : 0,
        };
        fetch('/admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        }).then(r => r.text().then(text => {
            if (r.ok) {
                // Lokale Daten aktualisieren
                Object.assign(s, { vorname: payload.vorname, nachname: payload.nachname,
                                   gruppe: payload.gruppe, istKind: payload.istKind });
                showStatusMessage(`Schwimmer ${nummer} gespeichert`, true);
                dlg.close();
                // Tabelle neu rendern mit aktuellem Filter
                const filterInput = document.getElementById('swimmerFilter');
                const term = filterInput ? filterInput.value.trim().toLowerCase() : '';
                const filtered = term
                    ? swimmerData.filter(s => ['vorname','nachname','gruppe'].some(f => (s[f]??'').toLowerCase().includes(term)))
                    : swimmerData;
                renderTable(filtered, 'swimmerTable',
                    ['nummer','vorname','nachname','istKind','gruppe','bahnanzahl','auf_bahn','aktiv'],
                    { 'Del': deleteSwimmer, 'Edit': editSwimmer });
            } else {
                showStatusMessage(`Fehler: ${text}`, false);
            }
        }));
    };

    dlg.showModal();
}

function addSwimmer() {
    let dlg = document.getElementById('editSwimmerDialog');
    if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.id = 'editSwimmerDialog';
        dlg.style.cssText = 'padding:1.5rem; min-width:280px; border-radius:6px;';
        document.body.appendChild(dlg);
    }

    dlg.innerHTML = `
        <h3 style="margin-top:0">Neuen Schwimmer anlegen</h3>
        <label style="display:block;margin-bottom:6px">Nummer<br>
            <input id="esNummer" type="number" min="1" style="width:100%;box-sizing:border-box">
        </label>
        <label style="display:block;margin-bottom:6px">Vorname<br>
            <input id="esVorname" type="text" style="width:100%;box-sizing:border-box">
        </label>
        <label style="display:block;margin-bottom:6px">Nachname<br>
            <input id="esNachname" type="text" style="width:100%;box-sizing:border-box">
        </label>
        <label style="display:block;margin-bottom:6px">Gruppe<br>
            <input id="esGruppe" type="text" style="width:100%;box-sizing:border-box">
        </label>
        <label style="display:block;margin-bottom:12px">
            <input id="esIstKind" type="checkbox"> Kind
        </label>
        <div style="display:flex;gap:8px;justify-content:flex-end">
            <button id="esSave">Anlegen</button>
            <button id="esCancel">Abbrechen</button>
        </div>
    `;

    dlg.querySelector('#esCancel').onclick = () => dlg.close();
    dlg.querySelector('#esSave').onclick = () => {
        const nummer = parseInt(dlg.querySelector('#esNummer').value);
        if (!nummer || nummer < 1) { showStatusMessage('Bitte eine gültige Nummer eingeben', false); return; }
        const payload = {
            action:   'create_swimmer',
            nummer,
            vorname:  dlg.querySelector('#esVorname').value.trim(),
            nachname: dlg.querySelector('#esNachname').value.trim(),
            gruppe:   dlg.querySelector('#esGruppe').value.trim(),
            istKind:  dlg.querySelector('#esIstKind').checked ? 1 : 0,
        };
        fetch('/admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        }).then(r => r.text().then(text => {
            if (r.ok) {
                showStatusMessage(`Schwimmer ${nummer} angelegt`, true);
                dlg.close();
                showSwimmerTable();
            } else {
                showStatusMessage(`Fehler: ${text}`, false);
            }
        }));
    };

    dlg.showModal();
    dlg.querySelector('#esNummer').focus();
}

function deleteSwimmer(nummer) {
    if (confirm(`Schwimmer ${nummer} wirklich löschen?`)) {
        fetch('/admin', {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "delete_swimmer",
                nummer: nummer
            }),
        })
            .then(response => response.text().then(text => {
                if (response.ok) {
                    showStatusMessage(`Benutzer ${nummer} gelöscht`, true);
                    showSwimmerTable();
                } else {
                    showStatusMessage(`Fehler beim Löschen:\n${text}`, false);
                }
            }))
            .catch(error => {
                showStatusMessage(`Netzwerkfehler: ${error}`, false);
                console.error('Netzwerkfehler:', error);
            });
    }
}

// *****************Ende Swimmer-Tabelle **************

// --- Paginierter State für die Actions-Tabelle ---
let actionsPage  = 1;
let actionsLimit = 50; // Einträge pro Seite
let actionsTotal = 0;  // wird nach erstem Laden gesetzt

function showActionsTable() {
    actionsPage = 1; // beim Öffnen immer auf Seite 1 (= neueste Einträge)
    showSection('actions');
    fetchActionsPage();
}

function fetchActionsPage() {
    fetch('/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            action: 'get_table_actions_paged',
            page:   actionsPage,
            limit:  actionsLimit
        })
    })
    .then(r => r.json())
    .then(resp => renderActionsTable(resp))
    .catch(err => console.error('Fehler beim Laden der Actions:', err));
}

const WOCHENTAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
function formatZeitstempel(isoString) {
    try {
        const d = new Date(isoString);
        if (isNaN(d)) return isoString;
        const tag = WOCHENTAGE[d.getDay()];
        const zeit = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        return `${tag} ${zeit}`;
    } catch {
        return isoString ?? '';
    }
}

function renderActionsTable({ data, total, page, limit }) {
    const section = document.getElementById('actions');
    section.innerHTML = '';

    actionsTotal = total;

    // Überschrift mit Gesamtanzahl
    const heading = document.createElement('h2');
    const totalPages = Math.ceil(total / limit);
    heading.textContent = `Aktionen (${total} gesamt) – Seite ${page} / ${totalPages}`;
    section.appendChild(heading);

    // Steuerleiste: Einträge pro Seite + Navigation
    const controls = document.createElement('div');
    controls.style.margin = '8px 0';

    const alleGeladen = limit >= total;

    if (alleGeladen) {
        const btnPaginierung = document.createElement('button');
        btnPaginierung.textContent = '← Seitenansicht';
        btnPaginierung.style.cssText = 'margin-right:16px;';
        btnPaginierung.onclick = () => { actionsLimit = 50; actionsPage = 1; fetchActionsPage(); };
        controls.appendChild(btnPaginierung);
    } else {
        const selectLabel = document.createElement('span');
        selectLabel.textContent = 'Einträge pro Seite: ';
        controls.appendChild(selectLabel);

        const select = document.createElement('select');
        select.style.marginRight = '16px';
        [25, 50, 100, 250].forEach(n => {
            const opt = document.createElement('option');
            opt.value = n;
            opt.textContent = n;
            if (n === actionsLimit) opt.selected = true;
            select.appendChild(opt);
        });
        select.onchange = e => {
            actionsLimit = parseInt(e.target.value);
            actionsPage  = 1;
            fetchActionsPage();
        };
        controls.appendChild(select);
    }

    const btnPrev = document.createElement('button');
    btnPrev.textContent = '← Neuer';
    btnPrev.disabled = page <= 1;
    btnPrev.onclick = () => { actionsPage--; fetchActionsPage(); };
    controls.appendChild(btnPrev);

    const pageInfo = document.createElement('span');
    pageInfo.textContent = ` Seite ${page} / ${totalPages} `;
    pageInfo.style.margin = '0 8px';
    controls.appendChild(pageInfo);

    const btnNext = document.createElement('button');
    btnNext.textContent = 'Älter →';
    btnNext.disabled = page >= totalPages;
    btnNext.onclick = () => { actionsPage++; fetchActionsPage(); };
    controls.appendChild(btnNext);

    const jumpLabel = document.createElement('span');
    jumpLabel.textContent = '  Seite: ';
    jumpLabel.style.marginLeft = '16px';
    controls.appendChild(jumpLabel);

    const jumpInput = document.createElement('input');
    jumpInput.type = 'number';
    jumpInput.min = 1;
    jumpInput.max = totalPages;
    jumpInput.value = page;
    jumpInput.style.cssText = 'width: 60px; margin-right: 4px;';
    jumpInput.onkeydown = e => {
        if (e.key === 'Enter') {
            const target = parseInt(jumpInput.value);
            if (target >= 1 && target <= totalPages) {
                actionsPage = target;
                fetchActionsPage();
            }
        }
    };
    controls.appendChild(jumpInput);

    const btnJump = document.createElement('button');
    btnJump.textContent = 'Gehe zu';
    btnJump.onclick = () => {
        const target = parseInt(jumpInput.value);
        if (target >= 1 && target <= totalPages) {
            actionsPage = target;
            fetchActionsPage();
        }
    };
    controls.appendChild(btnJump);

    const btnAll = document.createElement('button');
    btnAll.textContent = 'Alle laden';
    btnAll.style.cssText = 'margin-left:24px;background:#8b2020;color:white;border:none;padding:3px 10px;cursor:pointer;border-radius:3px;';
    btnAll.onclick = () => {
        if (confirm(`Alle ${actionsTotal} Einträge laden?\n\nDas kann je nach Datenmenge einige Sekunden dauern und den Browser kurzzeitig verlangsamen. Der Filter arbeitet dann über alle Einträge.`)) {
            actionsLimit = actionsTotal;
            actionsPage  = 1;
            fetchActionsPage();
        }
    };
    controls.appendChild(btnAll);

    section.appendChild(controls);

    // Suchfilter
    const filterWrap = document.createElement('div');
    filterWrap.style.margin = '6px 0';
    const filterLabel = document.createElement('label');
    filterLabel.textContent = 'Suche: ';
    const filterInput = document.createElement('input');
    filterInput.type = 'text';
    filterInput.placeholder = 'z.B. Bahnanzahl reset';
    filterInput.style.cssText = 'padding:4px;width:220px;margin-left:4px;';
    filterLabel.appendChild(filterInput);
    filterWrap.appendChild(filterLabel);
    section.appendChild(filterWrap);

    // Tabelle
    const table = document.createElement('table');
    table.style.margin = '5px auto';
    if (data.length === 0) {
        table.innerHTML = '<tr><th>Keine Einträge</th></tr>';
    } else {
        const hasReset = data.some(e => e.parameter && e.parameter.includes('Bahnanzahl reset'));
        const headerRow = document.createElement('tr');
        Object.keys(data[0]).forEach(key => {
            const th = document.createElement('th');
            th.textContent = key.charAt(0).toUpperCase() + key.slice(1);
            headerRow.appendChild(th);
        });
        if (hasReset) {
            const th = document.createElement('th');
            th.textContent = 'Aktion';
            th.title = 'Bei „Bahnanzahl reset“-Einträgen kann hier ein Korrektureintrag zur Rücknahme erstellt werden';
            headerRow.appendChild(th);
        }
        table.appendChild(headerRow);
        data.forEach(entry => {
            const row = document.createElement('tr');
            Object.entries(entry).forEach(([key, value]) => {
                const td = document.createElement('td');
                td.classList.add('truncated');
                td.textContent = key === 'zeitstempel' ? formatZeitstempel(value) : (value ?? '');
                row.appendChild(td);
            });
            if (hasReset) {
                const tdAktion = document.createElement('td');
                if (entry.parameter && entry.parameter.includes('Bahnanzahl reset')) {
                    const btn = document.createElement('button');
                    btn.textContent = 'Korrektureintrag';
                    btn.style.cssText = 'font-size:0.8em;padding:2px 6px;cursor:pointer;white-space:nowrap;';
                    btn.addEventListener('click', () => {
                        try {
                            const params = JSON.parse(entry.parameter);
                            showChecksSection({
                                nummer:      params[0],
                                anzahl:      -params[1],
                                bahnnr:      params[2] ?? 0,
                                kommentar:   'Rücknahme Bahnreset',
                                zeitstempel: entry.zeitstempel
                            });
                        } catch {
                            showChecksSection({ kommentar: 'Rücknahme Bahnreset', zeitstempel: entry.zeitstempel });
                        }
                    });
                    tdAktion.appendChild(btn);
                }
                row.appendChild(tdAktion);
            }
            table.appendChild(row);
        });
    }
    section.appendChild(table);

    filterInput.addEventListener('input', () => {
        const term = filterInput.value.toLowerCase();
        table.querySelectorAll('tr:not(:first-child)').forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
        });
    });
}

function showChecksSection(prefill = {}) {
    showSection('checks');
    const checkSection = document.getElementById('checks');
    checkSection.innerHTML = ''; // erst leeren

    const logLink = document.createElement('a');
    logLink.href = '/tail.php';
    logLink.target = '_blank';
    logLink.rel = 'noopener';
    logLink.textContent = '📋 Log-Viewer';
    logLink.style.cssText = 'display:inline-block;margin-bottom:16px;padding:5px 12px;border:1px solid #ccc;border-radius:6px;font-size:0.9rem;text-decoration:none;';
    checkSection.appendChild(logLink);

    let button = document.createElement('button');
    button.innerText = "Anzahlen Prüfen";
    button.addEventListener('click', () => {
        fetch('/admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ action: 'get_checkAnzahlTable' })
        })
            .then(r => r.json())
            .then(data => {
                const table = document.getElementById('checkAnzahlenTable');
                table.innerHTML = '';
                if (data.length === 0) {
                    table.innerHTML = '<tr><th>Keine Abweichungen gefunden</th></tr>';
                    return;
                }
                // "Alle übernehmen"-Button (ggf. alten ersetzen)
                document.getElementById('checkAllBtn')?.remove();
                const allBtn = document.createElement('button');
                allBtn.id = 'checkAllBtn';
                allBtn.textContent = 'Alle übernehmen';
                allBtn.style.cssText = 'margin-bottom:8px;';
                table.insertAdjacentElement('beforebegin', allBtn);

                const rowMeta = []; // { entry, row, btn } – für "Alle übernehmen"

                const applyEntry = async (e) => {
                    const res = await fetch('/admin', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'edit_swimmer', nummer: e.schwimmerID, bahnanzahl: e.ActionAnzErwartet })
                    });
                    return res.ok;
                };

                const headerRow = document.createElement('tr');
                [...Object.keys(data[0]), 'Aktion'].forEach(k => {
                    const th = document.createElement('th');
                    th.textContent = k.charAt(0).toUpperCase() + k.slice(1);
                    headerRow.appendChild(th);
                });
                table.appendChild(headerRow);
                data.forEach(entry => {
                    const row = document.createElement('tr');
                    Object.values(entry).forEach(value => {
                        const td = document.createElement('td');
                        td.textContent = value;
                        row.appendChild(td);
                    });
                    const tdBtn = document.createElement('td');
                    const btn = document.createElement('button');
                    btn.textContent = 'Übernehmen';
                    btn.title = `ActionAnzErwartet (${entry.ActionAnzErwartet}) als Bahnanzahl speichern`;
                    btn.addEventListener('click', async () => {
                        if (await applyEntry(entry)) {
                            row.style.opacity = '0.4';
                            btn.disabled = true;
                            showStatusMessage(`Schwimmer ${entry.schwimmerID}: Bahnanzahl auf ${entry.ActionAnzErwartet} gesetzt`);
                        } else {
                            showStatusMessage(`Fehler bei Schwimmer ${entry.schwimmerID}`, false);
                        }
                    });
                    rowMeta.push({ entry, row, btn });
                    tdBtn.appendChild(btn);
                    row.appendChild(tdBtn);
                    table.appendChild(row);
                });

                allBtn.addEventListener('click', async () => {
                    allBtn.disabled = true;
                    const results = await Promise.all(rowMeta.map(m => applyEntry(m.entry).then(ok => ({ ...m, ok }))));
                    const failed = results.filter(r => !r.ok);
                    results.filter(r => r.ok).forEach(r => { r.row.style.opacity = '0.4'; r.btn.disabled = true; });
                    if (failed.length === 0) {
                        showStatusMessage(`Alle ${results.length} Schwimmer aktualisiert`);
                    } else {
                        showStatusMessage(`${results.length - failed.length} aktualisiert, ${failed.length} Fehler`, false);
                    }
                });
            });
    });
    checkSection.appendChild(button);
    const info = document.createElement('span');
    info.innerText = "Gibt Schwimmer aus, bei denen die Anzahlen in Actions nicht denen in der Schwimmer-Tabelle entspricht. "
        + "„Übernehmen“ setzt die Bahnanzahl direkt in der Schwimmer-Tabelle auf den Wert aus den Actions – dabei wird kein Eintrag in Actions angelegt."
    checkSection.appendChild(info);
    let table = document.createElement('table');
    table.id = "checkAnzahlenTable";
    checkSection.appendChild(table);
    checkSection.appendChild(document.createElement('hr'));
    let heading = document.createElement('h2');
    heading.innerText = "Korrektur-ADD";
    checkSection.appendChild(heading);

    const corrInfo = document.createElement('p');
    corrInfo.style.cssText = 'font-size:0.85rem;color:#444;max-width:760px;line-height:1.5;margin-top:0;';
    corrInfo.innerHTML = `
        Legt <strong>immer einen zusätzlichen ADD-Eintrag</strong> in den Actions an und ändert die Bahnanzahl des
        Schwimmers um die angegebene Anzahl (negativ = abziehen, die Bahnanzahl wird nie kleiner als 0).
        Der Schwimmer wird dabei auf die angegebene Bahn gesetzt; existiert die Nummer noch nicht, wird er angelegt.<br>
        <strong>Bestehende Einträge werden nie überschrieben oder gelöscht</strong> – auch nicht mit manuellem Zeitstempel.
        Der Zeitstempel legt nur fest, welchem Zeitpunkt (z.B. einer Spezialzeit) die Korrektur zugeordnet wird.
        Gibt es bereits einen Eintrag mit genau gleichem Zeitstempel, gleicher Nummer, Anzahl, Bahn und gleichem Kommentar,
        wird die Korrektur als Duplikat ignoriert (Status „existierte bereits“) – ein doppelt abgeschicktes Formular zählt so nicht doppelt.`;
    checkSection.appendChild(corrInfo);

    const corrForm = document.createElement('div');
    corrForm.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-bottom:12px;';

    function labeledInput(labelText, type, value, min) {
        const wrap = document.createElement('label');
        wrap.style.cssText = 'display:flex;flex-direction:column;font-size:0.9rem;';
        wrap.textContent = labelText;
        const inp = document.createElement('input');
        inp.type = type;
        inp.value = value;
        if (min !== undefined) inp.min = min;
        inp.style.cssText = 'width:6em;padding:4px;margin-top:2px;';
        wrap.appendChild(inp);
        return { wrap, inp };
    }

    const { wrap: wNr,   inp: inpNr   } = labeledInput('Schwimmernr.', 'number', prefill.nummer    ?? '1',          '1');
    const { wrap: wAnz,  inp: inpAnz  } = labeledInput('Anzahl',       'number', prefill.anzahl    ?? '1');
    const { wrap: wBahn, inp: inpBahn } = labeledInput('Bahnnr.',       'number', prefill.bahnnr   ?? '1',          '0');
    const { wrap: wText, inp: inpText } = labeledInput('Kommentar',     'text',   prefill.kommentar ?? 'correction');
    const { wrap: wTs,   inp: inpTs   } = labeledInput('Zeitstempel',   'text',   prefill.zeitstempel ?? '');
    inpText.style.cssText = 'width:12em;padding:4px;margin-top:2px;';
    inpTs.style.cssText   = 'width:18em;padding:4px;margin-top:2px;';

    // Checkbox "Zeitstempel manuell setzen"
    const cbWrap = document.createElement('label');
    cbWrap.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:0.9rem;align-self:flex-end;';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!prefill.zeitstempel;
    wTs.style.display = cb.checked ? '' : 'none';
    cb.addEventListener('change', () => {
        wTs.style.display = cb.checked ? '' : 'none';
        if (cb.checked && !inpTs.value) inpTs.value = new Date().toISOString();
    });
    cbWrap.appendChild(cb);
    cbWrap.appendChild(document.createTextNode('Zeitstempel manuell'));

    const sendBtn = document.createElement('button');
    sendBtn.textContent = 'ADD senden';
    sendBtn.style.cssText = 'padding:6px 14px;cursor:pointer;align-self:flex-end;';
    sendBtn.addEventListener('click', async () => {
        const nummer = parseInt(inpNr.value);
        const anzahl = parseInt(inpAnz.value);
        const bahnnr = parseInt(inpBahn.value);
        const kommentar = inpText.value.trim() || 'correction';
        const timestamp = (cb.checked && inpTs.value.trim()) ? inpTs.value.trim() : new Date().toISOString();
        if (isNaN(nummer) || nummer < 1 || isNaN(anzahl) || isNaN(bahnnr)) {
            showStatusMessage('Ungültige Eingabe', false);
            return;
        }
        try {
            const response = await fetch('/action', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify([{
                    kommando: 'ADD',
                    parameter: [nummer, anzahl, bahnnr, kommentar],
                    timestamp
                }])
            });
            const result = await response.json();
            const status = result?.results?.[0]?.status ?? '?';
            showStatusMessage(`ADD gesendet — Status: ${status}`, response.ok && status === 'erfolgreich');
        } catch (err) {
            showStatusMessage(`Netzwerkfehler: ${err}`, false);
        }
        inpNr.focus();
        inpNr.select();
    });

    corrForm.appendChild(wNr);
    corrForm.appendChild(wAnz);
    corrForm.appendChild(wBahn);
    corrForm.appendChild(wText);
    corrForm.appendChild(sendBtn);
    checkSection.appendChild(corrForm);

    const infoBtn = document.createElement('button');
    infoBtn.type = 'button';
    infoBtn.innerHTML = '<i class="fa-solid fa-circle-info"></i>';
    infoBtn.title = 'Info zu UTC/GMT';
    infoBtn.style.cssText = 'background:none;border:none;cursor:pointer;font-size:1rem;color:#555;padding:0;';

    const infoText = document.createElement('span');
    infoText.style.cssText = 'display:none;font-size:0.8rem;color:#444;background:#f5f5f5;border:1px solid #ccc;border-radius:4px;padding:6px 10px;max-width:340px;line-height:1.5;';
    infoText.innerHTML = `
        <strong>UTC</strong> (Coordinated Universal Time)<br>
        Zeitstempel werden intern immer in UTC gespeichert und enden auf <code>Z</code>.<br>
        <strong>Deutschland:</strong> UTC+1 im Winter (MEZ/CET) &nbsp;|&nbsp; UTC+2 im Sommer (MESZ/CEST)<br>
        <em>Beispiel:</em> 14:00 Uhr Ortszeit im Sommer → <code>12:00:00Z</code>
    `;
    infoBtn.addEventListener('click', () => {
        infoText.style.display = infoText.style.display === 'none' ? 'inline-block' : 'none';
    });

    const tsRow = document.createElement('div');
    tsRow.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:12px;';
    tsRow.appendChild(cbWrap);
    tsRow.appendChild(wTs);
    tsRow.appendChild(infoBtn);
    tsRow.appendChild(infoText);
    checkSection.appendChild(tsRow);

    if (prefill.zeitstempel) {
        corrForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    checkSection.appendChild(document.createElement('hr'));
    heading = document.createElement('h2');
    heading.innerText = "ACTIONS importieren (JSON)";
    checkSection.appendChild(heading);
    // Bereich für die ImportDaten
    const adiv = document.createElement('div');
    adiv.id = 'actionsDiv';
    checkSection.appendChild(adiv);
    // Bereich für den Datenimport
    checkSection.appendChild(document.createElement('hr'));
    const input = document.createElement('input');
    input.type = 'file';
    input.id = 'jsonInput';
    checkSection.appendChild(input);
    const div = document.createElement('div');
    div.id = 'jsonPreviewContainer';
    checkSection.appendChild(div);
    button = document.createElement('button');
    button.id = "jsonSend";
    button.innerText = 'Importieren';
    checkSection.appendChild(button);
    initJSONImport('#jsonInput', '#jsonPreviewContainer', '#jsonSend', { url: '/action'});

}

function showViewSection() {
    showSection('view');
    const section = document.getElementById('view');
    section.innerHTML = '';

    const heading = document.createElement('h2');
    heading.textContent = 'View-Seite';
    section.appendChild(heading);

    // Buttons: View / View2 in neuem Fenster öffnen
    const btnRow = document.createElement('div');
    btnRow.style.cssText = 'display: flex; gap: 10px; margin-bottom: 20px;';
    const openBtn = document.createElement('button');
    openBtn.textContent = 'View2 in neuem Fenster öffnen';
    openBtn.style.cssText = 'font-size: 1rem; padding: 8px 16px; cursor: pointer;';
    openBtn.addEventListener('click', () => window.open('/view2', '_blank'));
    const openBtn2 = document.createElement('button');
    openBtn2.textContent = 'View (alt) in neuem Fenster öffnen';
    openBtn2.style.cssText = 'font-size: 1rem; padding: 8px 16px; cursor: pointer;';
    openBtn2.addEventListener('click', () => window.open('/view', '_blank'));
    btnRow.appendChild(openBtn);
    btnRow.appendChild(openBtn2);
    section.appendChild(btnRow);

    // Tastenkombinationen – aufgeteilt auf zwei Tabellen nebeneinander
    const shortcuts = [
        ['Shift + D', 'CSV-Datei herunterladen'],
        ['Shift + B', 'JSON-Backup der Actions herunterladen'],
        ['Shift + Z', 'Ein-/zweispaltige Darstellung wechseln'],
        ['Shift + G', 'Gruppentabelle ein-/ausblenden'],
        ['Shift + N', 'Nachnamen ein-/ausblenden'],
        ['Shift + U', 'Anzeige Bahnen ↔ Strecke (Meter)'],
        ['Shift + F', 'Footer ein-/ausblenden'],
        ['Shift + P', 'Platzierung ausblenden / Nummer fett (nur View2)'],
        ['Shift + 1', 'Auto-Intervall –1 Sekunde (nur View2)'],
        ['Shift + 2', 'Auto-Intervall +1 Sekunde (nur View2)'],
        ['Shift + 3', 'Letzte Bahnen: –1 Zeile (nur View2)'],
        ['Shift + 4', 'Letzte Bahnen: +1 Zeile (nur View2)'],
        ['Shift + L', 'Shift-Lock (Kürzel ohne Shift-Taste)'],
        ['Strg + +', 'Schriftgröße vergrößern'],
        ['Strg + −', 'Schriftgröße verkleinern'],
    ];

    const cellStyle = 'padding: 5px 10px; border: 1px solid #bbb;';
    const thStyle   = cellStyle + 'background: #e8eaf0; font-weight: bold; white-space: nowrap;';
    const keyStyle  = cellStyle + 'font-family: monospace; white-space: nowrap;';

    function buildTable(rows) {
        const t = document.createElement('table');
        t.style.cssText = 'border-collapse: collapse; margin: 8px;';
        const hr = document.createElement('tr');
        ['Tastenkombination', 'Funktion'].forEach(label => {
            const th = document.createElement('th');
            th.textContent = label;
            th.style.cssText = thStyle;
            hr.appendChild(th);
        });
        t.appendChild(hr);
        rows.forEach(([key, desc]) => {
            const row = document.createElement('tr');
            const tdKey = document.createElement('td');
            tdKey.textContent = key;
            tdKey.style.cssText = keyStyle;
            const tdDesc = document.createElement('td');
            tdDesc.textContent = desc;
            tdDesc.style.cssText = cellStyle;
            row.appendChild(tdKey);
            row.appendChild(tdDesc);
            t.appendChild(row);
        });
        return t;
    }

    const half = Math.ceil(shortcuts.length / 2);
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'display: flex; flex-wrap: wrap; gap: 16px; margin-top: 12px;';
    wrapper.appendChild(buildTable(shortcuts.slice(0, half)));
    wrapper.appendChild(buildTable(shortcuts.slice(half)));
    section.appendChild(wrapper);
}

function showQRSection() {
    showSection('qr');
    const section = document.getElementById('qr');
    section.innerHTML = '';

    const heading = document.createElement('h2');
    heading.textContent = 'QR-Code';
    section.appendChild(heading);

    const rowStyle = 'display: flex; align-items: center; gap: 10px; margin-bottom: 10px;';

    // --- Adresse ---
    const addrHeading = document.createElement('h3');
    addrHeading.textContent = 'Adresse';
    addrHeading.style.cssText = 'margin: 12px 0 6px;';
    section.appendChild(addrHeading);

    const addrGroup = document.createElement('div');
    addrGroup.id = 'qrAddrGroup';
    section.appendChild(addrGroup);

    fetch('/api/ips')
        .then(r => r.json())
        .then(ips => {
            const port = window.location.port ? ':' + window.location.port : '';
            const proto = window.location.protocol + '//';
            const fqdn = window.location.hostname;
            const isFqdn = /[a-zA-Z]/.test(fqdn);

            // Alle Optionen: IPs aus API + ggf. FQDN aus Browser-URL
            const options = [...ips];
            if (isFqdn && !options.includes(fqdn)) options.unshift(fqdn);

            options.forEach((host, idx) => {
                const row = document.createElement('div');
                row.style.cssText = rowStyle;

                const rb = document.createElement('input');
                rb.type = 'radio';
                rb.name = 'qrAddr';
                rb.id = 'qrAddr_' + idx;
                rb.value = proto + host + port;
                // FQDN vorauswählen wenn vorhanden, sonst erste IP
                if ((isFqdn && host === fqdn) || (!isFqdn && idx === 0)) rb.checked = true;

                const lbl = document.createElement('label');
                lbl.htmlFor = rb.id;
                lbl.textContent = proto + host + port;
                if (isFqdn && host === fqdn) {
                    const badge = document.createElement('span');
                    badge.textContent = ' (FQDN)';
                    badge.style.cssText = 'font-size:0.8em; color:#555;';
                    lbl.appendChild(badge);
                }

                row.appendChild(rb);
                row.appendChild(lbl);
                addrGroup.appendChild(row);
            });
        });

    // --- Version ---
    const verHeading = document.createElement('h3');
    verHeading.textContent = 'Version';
    verHeading.style.cssText = 'margin: 12px 0 6px;';
    section.appendChild(verHeading);

    [['v3', 'v3 (Standard)'], ['v2', 'v2 (Legacy)']].forEach(([val, lbl], idx) => {
        const row = document.createElement('div');
        row.style.cssText = rowStyle;
        const rb = document.createElement('input');
        rb.type = 'radio';
        rb.name = 'qrVersion';
        rb.id = 'qrVer_' + val;
        rb.value = val;
        if (idx === 0) rb.checked = true;
        const label = document.createElement('label');
        label.htmlFor = rb.id;
        label.textContent = lbl;
        row.appendChild(rb);
        row.appendChild(label);
        section.appendChild(row);
    });

    // --- Optionen ---
    const optHeading = document.createElement('h3');
    optHeading.textContent = 'Optionen';
    optHeading.style.cssText = 'margin: 12px 0 6px;';
    section.appendChild(optHeading);

    // size-Parameter
    const rowSize = document.createElement('div');
    rowSize.style.cssText = rowStyle + ' margin-bottom: 10px;';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = 'qrSizeCheck';
    const label = document.createElement('label');
    label.htmlFor = 'qrSizeCheck';
    label.textContent = 'size-Parameter setzen:';
    const input = document.createElement('input');
    input.type = 'number';
    input.id = 'qrSizeInput';
    input.value = '5';
    input.min = '1';
    input.max = '20';
    input.style.cssText = 'width: 4em; padding: 4px;';
    input.disabled = true;
    checkbox.addEventListener('change', () => { input.disabled = !checkbox.checked; });
    rowSize.appendChild(checkbox);
    rowSize.appendChild(label);
    rowSize.appendChild(input);
    section.appendChild(rowSize);

    // Debug-Funktion
    const rowDbg = document.createElement('div');
    rowDbg.style.cssText = rowStyle + ' margin-bottom: 16px;';
    const checkboxDbg = document.createElement('input');
    checkboxDbg.type = 'checkbox';
    checkboxDbg.id = 'qrDbgCheck';
    const labelDbg = document.createElement('label');
    labelDbg.htmlFor = 'qrDbgCheck';
    labelDbg.textContent = 'Debug-Funktion aktivieren (dbgfkt=true)';
    rowDbg.appendChild(checkboxDbg);
    rowDbg.appendChild(labelDbg);
    section.appendChild(rowDbg);

    // --- Button ---
    const btn = document.createElement('button');
    btn.textContent = 'QR-Code öffnen';
    btn.style.cssText = 'font-size: 1rem; padding: 8px 16px; cursor: pointer;';
    btn.addEventListener('click', () => {
        const base = document.querySelector('input[name="qrAddr"]:checked')?.value
            || window.location.protocol + '//' + window.location.host;
        const version = document.querySelector('input[name="qrVersion"]:checked')?.value || 'v3';
        const params = new URLSearchParams();
        if (checkbox.checked && input.value) params.set('size', input.value);
        if (checkboxDbg.checked) params.set('dbgfkt', 'true');
        const query = params.toString();
        const url = base + '/' + version + (query ? '?' + query : '');
        window.open('/show_qr?ip=' + encodeURIComponent(url), '_blank');
    });
    section.appendChild(btn);
}


// ***************** Konfiguration ***************************
const CONFIG_SCHEMA = [
    { key: 'default_admin_pass',            label: 'Admin-Passwort (Standard)',      type: 'text',   group: 'Allgemein', desc: 'Initiales Passwort des admin-Benutzers' },
    { key: 'laenge_schwimmerNr_digits',     label: 'Schwimmernummer-Stellen',        type: 'number', group: 'Allgemein', desc: 'Anzahl Stellen (z.B. 3 → 001–999)' },
    { key: 'laenge_bahn_m',                 label: 'Bahnlänge (m)',                  type: 'number', group: 'Allgemein', desc: 'Länge einer Bahn in Metern' },
    { key: 'startzeit',                     label: 'Startzeit (UTC)',                 type: 'text',   group: 'Allgemein', desc: 'ISO-Timestamp z.B. 2025-06-14T08:00:00Z' },
    { key: 'session_lifetime_h',            label: 'Session-Dauer (h)',               type: 'number', group: 'Allgemein', desc: 'Stunden bis zur automatischen Abmeldung — Standard: 24' },
    { key: 'fade_time_s',                   label: 'Inaktivität bis grau (s)',        type: 'number', group: 'v2 / v3',   desc: 'Sekunden ohne Klick bis Karte ausgegraut wird — 0 = deaktiviert' },
    { key: 'max_bahnen',                    label: 'Maximale Bahnen',                 type: 'number', group: 'v3',        desc: 'Anzahl Bahnbuttons im v3-Interface' },
    { key: 'v3_timer_dauer_ms',             label: 'Klick-Verzögerung (ms)',          type: 'number',   group: 'v3',        desc: 'Wartezeit nach Kachelklick bis Aktion in Warteschlange landet' },
    { key: 'v3_sende_intervall_ms',        label: 'Sende-Intervall (ms)',            type: 'number',   group: 'v3',        desc: 'Intervall für automatisches Paket-Senden aller ausstehenden Aktionen — Standard: 30000' },
    { key: 'v3_senden_btn',                label: 'Senden-Button anzeigen',          type: 'checkbox', group: 'v3',        desc: 'Zeigt einen Senden-Button an, der alle offenen Kachelklicks sofort überträgt' },
    { key: 'mobile_cards_col',              label: 'Mobil: Spalten pro Zeile',        type: 'number', group: 'v2',        desc: 'Schwimmerkarten nebeneinander auf kleinen Bildschirmen (≤ 600 px)' },
    { key: 'view2_page_interval_s',         label: 'View2: Seite alle (s)',           type: 'number', group: 'View',      desc: 'Sekunden pro Seite im Kiosk-Modus (Shift-Lock)' },
    { key: 'swimmer_list_update_interval_s',label: 'View: Aktualisierung (s)',        type: 'number', group: 'View',      desc: 'Intervall für automatischen Schwimmerlisten-Update' },
    { key: 'db_host',                       label: 'Datenbank-Host',                  type: 'text',   group: 'Datenbank', desc: 'Nur PHP/MySQL-Backend relevant' },
    { key: 'db_name',                       label: 'Datenbank-Name',                  type: 'text',   group: 'Datenbank', desc: 'Nur PHP/MySQL-Backend relevant' },
    { key: 'db_user',                       label: 'Datenbank-Benutzer',              type: 'text',   group: 'Datenbank', desc: 'Nur PHP/MySQL-Backend relevant' },
    { key: 'db_pass',                       label: 'Datenbank-Passwort',              type: 'password', group: 'Datenbank', desc: 'Nur PHP/MySQL-Backend relevant — Auge zum Anzeigen' },
];

function showConfigSection() {
    showSection('config');
    const section = document.getElementById('config');
    section.innerHTML = '<h2>Konfiguration</h2><p style="color:#555;font-size:0.9em">Änderungen wirken nach dem nächsten Seiten-Reload des v2/v3-Interfaces. Labels mit ? zeigen eine Beschreibung beim Hover.</p>';

    fetch('/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ action: 'get_config' })
    })
    .then(r => r.json())
    .then(current => {
        const form = document.createElement('form');
        form.style.cssText = 'max-width:640px;margin-top:10px;';
        form.onsubmit = e => e.preventDefault();

        const groups = [...new Set(CONFIG_SCHEMA.map(s => s.group))];
        groups.forEach(group => {
            const fs = document.createElement('fieldset');
            fs.style.cssText = 'margin-bottom:14px;border:1px solid #ccc;border-radius:4px;padding:10px 14px;';
            const legend = document.createElement('legend');
            legend.textContent = group;
            legend.style.cssText = 'font-weight:bold;padding:0 6px;';
            fs.appendChild(legend);

            CONFIG_SCHEMA.filter(s => s.group === group).forEach(field => {
                const row = document.createElement('div');
                row.style.cssText = 'margin-bottom:7px;display:grid;grid-template-columns:220px 1fr;align-items:center;gap:8px;';

                const lbl = document.createElement('label');
                lbl.htmlFor = `cfg_${field.key}`;
                lbl.title = field.desc;
                lbl.style.cssText = 'font-size:0.9em;cursor:help;';
                lbl.textContent = field.label + ' ⓘ';

                const inp = document.createElement('input');
                inp.id = `cfg_${field.key}`;
                inp.dataset.key = field.key;
                inp.dataset.ftype = field.type;
                if (field.type === 'checkbox') {
                    inp.type = 'checkbox';
                    inp.checked = !!current[field.key];
                } else {
                    inp.type = field.type === 'number' ? 'number' : (field.type === 'password' ? 'password' : 'text');
                    inp.value = current[field.key] ?? '';
                    inp.style.cssText = 'width:100%;box-sizing:border-box;padding:2px 6px;';
                    if (field.type === 'number') inp.step = '1';
                }

                row.appendChild(lbl);
                if (field.type === 'password') {
                    const wrap = document.createElement('div');
                    wrap.style.cssText = 'display:flex;align-items:center;gap:4px;';
                    inp.style.cssText = 'flex:1;box-sizing:border-box;padding:2px 6px;';
                    const eye = document.createElement('button');
                    eye.type = 'button';
                    eye.innerHTML = '<i class="fa-solid fa-eye"></i>';
                    eye.title = 'Passwort anzeigen / verbergen';
                    eye.style.cssText = 'background:none;border:1px solid #ccc;border-radius:3px;cursor:pointer;padding:1px 6px;';
                    eye.addEventListener('click', () => {
                        const visible = inp.type === 'text';
                        inp.type = visible ? 'password' : 'text';
                        eye.innerHTML = visible ? '<i class="fa-solid fa-eye"></i>' : '<i class="fa-solid fa-eye-slash"></i>';
                    });
                    wrap.appendChild(inp);
                    wrap.appendChild(eye);
                    row.appendChild(wrap);
                } else {
                    row.appendChild(inp);
                }
                fs.appendChild(row);
            });
            form.appendChild(fs);
        });

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.textContent = 'Konfiguration speichern';
        saveBtn.addEventListener('click', () => {
            const payload = { action: 'save_config' };
            form.querySelectorAll('input[data-key]').forEach(inp => {
                if (inp.dataset.ftype === 'checkbox') {
                    payload[inp.dataset.key] = inp.checked ? 1 : 0;
                } else {
                    const val = inp.value.trim();
                    payload[inp.dataset.key] = inp.dataset.ftype === 'number' ? parseFloat(val) : val;
                }
            });
            fetch('/admin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }).then(r => r.text().then(text => showStatusMessage(text, r.ok)));
        });
        form.appendChild(saveBtn);
        section.appendChild(form);
    });
}

function downloadCSV(data, customHeaders = null) {
    if (!data.length) return;

    const headers = customHeaders || Object.keys(data[0]);
    const csvRows = [
        headers.join(','), // Kopfzeile
        ...data.map(obj =>
            headers.map(header => `"${(obj[header] ?? '').toString().replace(/"/g, '""')}"`).join(',')
        )
    ];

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


function createUser(event) {
    event.preventDefault();

    const realname = document.getElementById("realname").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const isAdmin = document.getElementById("admin").checked;

    console.log("Benuzter anlegen", realname, username, isAdmin);
    const nameValid = /^[A-Za-zÄÖÜäöüß\s]+$/.test(realname);
    const usernameValid = /^[A-Za-z0-9]+$/.test(username);
    const passwordValid = password.length >= 3; // einfache Mindestlänge

    if (!nameValid || !usernameValid || !passwordValid) {
        alert("Bitte gültige Eingaben machen:\n- Name: nur Buchstaben/Leerzeichen\n- Benutzername: nur Buchstaben/Zahlen\n- Passwort: min. 6 Zeichen");
        return;
    }

    fetch("/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            action: "create_user",
            realname,
            username,
            password,
            admin: isAdmin
        }),
    })
        .then((res) => res.text())
        .then((msg) => alert(msg));
}

// ── SchwimmerLog ──────────────────────────────────────────────────────────────

function showSchwimmerLog(nummer) {
    showSection('swimmerlog');
    const section = document.getElementById('swimmerlog');
    section.innerHTML = '';

    const heading = document.createElement('h2');
    heading.textContent = 'Schwimmer-Protokoll';
    section.appendChild(heading);

    const form = document.createElement('div');
    form.style.cssText = 'display: flex; align-items: center; gap: 10px; margin-bottom: 16px;';

    const label = document.createElement('label');
    label.textContent = 'Schwimmernummer:';

    const input = document.createElement('input');
    input.type = 'number';
    input.min = '1';
    input.style.cssText = 'width: 6em; padding: 4px;';
    input.placeholder = 'Nummer';
    if (nummer) input.value = nummer;

    const btn = document.createElement('button');
    btn.textContent = 'Protokoll laden';
    btn.style.cssText = 'padding: 4px 14px; cursor: pointer;';

    const resultDiv = document.createElement('div');
    resultDiv.id = 'swimmerLogResult';

    btn.addEventListener('click', () => loadSchwimmerLog(parseInt(input.value), resultDiv));
    input.addEventListener('keydown', e => { if (e.key === 'Enter') btn.click(); });

    form.appendChild(label);
    form.appendChild(input);
    form.appendChild(btn);
    section.appendChild(form);
    section.appendChild(resultDiv);

    if (nummer) loadSchwimmerLog(parseInt(nummer), resultDiv);
}

function loadSchwimmerLog(nummer, resultDiv) {
    if (!nummer) return;
    resultDiv.innerHTML = '<em>Lade…</em>';
    fetch('/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get_swimmer_log', nummer })
    })
        .then(r => r.json())
        .then(data => renderSchwimmerLog(data, resultDiv))
        .catch(() => { resultDiv.innerHTML = '<em>Fehler beim Laden.</em>'; });
}

function renderSchwimmerLog(data, resultDiv) {
    resultDiv.innerHTML = '';
    const s = data.schwimmer;
    if (!s || !s.nummer) {
        resultDiv.innerHTML = '<em>Schwimmer nicht gefunden.</em>';
        return;
    }

    const numStr = String(s.nummer).padStart(schwimmerNrLen, '0');
    const info = document.createElement('div');
    info.style.cssText = 'background:#e8eaf0;padding:10px 14px;border-radius:6px;margin-bottom:14px;line-height:1.7;';
    info.innerHTML =
        `<strong>#${numStr} – ${s.vorname || ''} ${s.nachname || ''}</strong>` +
        ` &nbsp;|&nbsp; Gruppe: <strong>${s.gruppe || '–'}</strong>` +
        ` &nbsp;|&nbsp; ${s.istKind ? 'Kind' : 'Erwachsener'}` +
        ` &nbsp;|&nbsp; Bahnen gesamt: <strong>${s.bahnanzahl ?? 0}</strong>`;
    resultDiv.appendChild(info);

    const actions = data.actions || [];
    if (actions.length === 0) {
        resultDiv.appendChild(document.createTextNode('Keine Einträge vorhanden.'));
        return;
    }

    const thStyle = 'padding:5px 10px;border:1px solid #bbb;background:#e8eaf0;text-align:left;white-space:nowrap;';
    const tdStyle = 'padding:5px 10px;border:1px solid #ddd;white-space:nowrap;';
    const tdDeltaStyle = tdStyle + 'color:#555;font-style:italic;';
    const tdActStyle  = tdStyle + 'color:#c07000;';

    const table = document.createElement('table');
    table.style.cssText = 'border-collapse:collapse;width:100%;';

    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    ['Zeit (lokal)', 'Kommando', 'Bahn-Nr', 'Wert / Aktion', 'Δt zum Vorherigen'].forEach(h => {
        const th = document.createElement('th');
        th.textContent = h;
        th.style.cssText = thStyle;
        hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    let lastAddTime = null;

    actions.forEach((a, i) => {
        const row = document.createElement('tr');
        row.style.background = i % 2 === 0 ? '#fff' : '#f5f7ff';

        const ts = new Date(a.zeitstempel);
        const timeStr = ts.toLocaleString('de-DE', {
            weekday: 'short', day: '2-digit', month: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });

        let params = [];
        try { params = JSON.parse(a.parameter); } catch (_) {}

        let bahnNr = '';
        let wert = '';
        let isAct = false;

        if (a.kommando === 'ADD') {
            const n = params[1] ?? 1;
            bahnNr = params[2] ? String(params[2]) : '';
            wert = (n >= 0 ? `+${n}` : `${n}`) + ` Bahn${Math.abs(n) !== 1 ? 'en' : ''}`;
        } else if (a.kommando === 'ACT') {
            const aktiv = (params[1] === 1 || params[1] === '1');
            wert = `Aktiv: ${aktiv ? 'ja ✓' : 'nein ✗'}`;
            isAct = true;
        } else {
            wert = params.slice(1).join(', ');
        }

        let delta = '';
        if (a.kommando === 'ADD') {
            if (lastAddTime !== null) {
                const diffSec = Math.round((ts - lastAddTime) / 1000);
                const min = Math.floor(diffSec / 60);
                const sec = diffSec % 60;
                delta = min > 0 ? `${min} min ${sec} s` : `${sec} s`;
            }
            lastAddTime = ts;
        }

        [timeStr, `${a.kommando} ${a.parameter}`, bahnNr, wert, delta].forEach((val, ci) => {
            const td = document.createElement('td');
            td.textContent = val;
            if (ci === 4) td.style.cssText = tdDeltaStyle;
            else if (ci === 3 && isAct) td.style.cssText = tdActStyle;
            else td.style.cssText = tdStyle;
            row.appendChild(td);
        });

        tbody.appendChild(row);
    });

    table.appendChild(tbody);
    resultDiv.appendChild(table);
}

// ************ Für neues Event zurücksetzen *****************
const RESET_BESTAETIGUNG = 'ZURÜCKSETZEN';

function showResetSection() {
    showSection('reset');
    const section = document.getElementById('reset');
    section.innerHTML = `
        <h2 style="color:#c62828">Für neues Event zurücksetzen</h2>
        <div style="max-width:640px">
          <p>Löscht <b>alle Aktionen</b> und setzt die Schwimmer zurück. Benutzer bleiben erhalten.
             Dieser Schritt kann nicht rückgängig gemacht werden.</p>
          <p><b>Vorher:</b></p>
          <ul>
            <li>Daten sichern: <button type="button" id="resetBackupBtn">SQL-Backup herunterladen</button>
                und ggf. CSV-Export der Schwimmer</li>
            <li>Sicherstellen, dass alle Erfassungsgeräte ihre Bahnen gesendet haben. Ungesendete Bahnen
                bleiben bis zu 24&nbsp;h im Browser gespeichert und würden nach dem Zurücksetzen neu gezählt.</li>
          </ul>
          <fieldset style="margin-bottom:12px;border:1px solid #ccc;border-radius:4px;padding:10px 14px">
            <legend style="font-weight:bold;padding:0 6px">Schwimmer</legend>
            <label><input type="radio" name="resetSchwimmer" value="zuruecksetzen" checked>
              Teilnehmer behalten, nur Bahnzahlen auf 0 setzen</label><br>
            <label><input type="radio" name="resetSchwimmer" value="loeschen">
              Alle Schwimmer löschen (danach neu importieren)</label>
          </fieldset>
          <label><input type="checkbox" id="resetClients" checked>
            Clients löschen (der eigene Client und Clients, die Schwimmer angelegt haben, bleiben erhalten)</label>
          <p>Zur Bestätigung <b>${RESET_BESTAETIGUNG}</b> eingeben:<br>
            <input type="text" id="resetBestaetigung" autocomplete="off" style="margin-top:4px">
            <button type="button" id="resetAusfuehrenBtn" disabled
              style="background:#c62828;color:white;border:none;border-radius:4px;padding:6px 12px;cursor:pointer">
              Jetzt zurücksetzen</button>
          </p>
          <p style="color:#555;font-size:0.9em">Danach die <b>Startzeit</b> unter Konfiguration auf das neue Event setzen.</p>
        </div>`;

    document.getElementById('resetBackupBtn').addEventListener('click', () => window.open('/backupsql'));
    const eingabe = document.getElementById('resetBestaetigung');
    const ausfuehrenBtn = document.getElementById('resetAusfuehrenBtn');
    eingabe.addEventListener('input', () => {
        ausfuehrenBtn.disabled = eingabe.value.trim() !== RESET_BESTAETIGUNG;
    });

    ausfuehrenBtn.addEventListener('click', () => {
        const schwimmer = section.querySelector('input[name="resetSchwimmer"]:checked').value;
        const clients = document.getElementById('resetClients').checked;
        ausfuehrenBtn.disabled = true;
        fetch('/admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'reset_event', schwimmer, clients })
        })
        .then(r => r.json())
        .then(result => {
            if (result.error) {
                showStatusMessage(`Fehler: ${result.error}`, false);
                ausfuehrenBtn.disabled = false;
                return;
            }
            const schwimmerText = schwimmer === 'loeschen' ? 'gelöscht' : 'zurückgesetzt';
            showStatusMessage(`Zurückgesetzt: ${result.actions} Aktionen gelöscht, `
                + `${result.schwimmer} Schwimmer ${schwimmerText}, ${result.clients} Clients gelöscht`);
            eingabe.value = '';
        })
        .catch(err => {
            showStatusMessage(`Fehler: ${err}`, false);
            ausfuehrenBtn.disabled = false;
        });
    });
}

//Navigationsleiste initialisieren
initNav();
// Admin-Menü (hambuger-Menü-links) initialisieren
initAdminMenu();
// Create User bekannt machen
window.createUser = createUser;

document.addEventListener("DOMContentLoaded", () => showSection("adduser"));
