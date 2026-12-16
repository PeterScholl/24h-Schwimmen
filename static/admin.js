import { showStatusMessage } from './mymodals.js' // Bindet die benötigten Funktionen beziehungsweise Werte aus dem Modul ein.
import { initCSVImport, initJSONImport } from './csvImport.js' // Bindet die benötigten Funktionen beziehungsweise Werte aus dem Modul ein.

// Globale Variablen für die Schwimmer und User Tabelle
let swimmerData = []; // Initialisiert „swimmer data“ als leere Liste.
let userData = []; // Initialisiert „user data“ als leere Liste.
let tableCurrentPage = 1; // Speichert den aus „1“ berechneten Wert in „table current page“.
let tableRowsPerPage = 10; // Speichert den aus „10“ berechneten Wert in „table rows per page“.

const adminButton = document.getElementById("adminAktionen"); // Wählt das benötigte DOM-Element aus und speichert es in „admin button“.
const adminMenu = document.getElementById("adminMenu"); // Wählt das benötigte DOM-Element aus und speichert es in „admin menu“.

adminButton.addEventListener("click", (e) => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    adminMenu.style.left = e.pageX + "px"; // Ändert die Darstellung des ausgewählten Elements.
    adminMenu.style.top = e.pageY + "px"; // Ändert die Darstellung des ausgewählten Elements.
    adminMenu.style.display = "block"; // Ändert die Darstellung des ausgewählten Elements.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

document.addEventListener("click", (e) => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    //console.log("click auf Target", e.target);
    if (e.target !== adminButton) { // Verzweigt abhängig von der Bedingung „e.target !== adminButton“.
        adminMenu.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

document.getElementById("downloadBackupBtn") // Ruft „document.getElementById“ mit den angegebenen Argumenten auf.
    .addEventListener("click", () => window.open('/backupsql')); // Registriert einen Ereignis-Handler für das ausgewählte Element.

document.getElementById("new_password_form").addEventListener("submit", function (e) { // Registriert einen Ereignis-Handler für das ausgewählte Element.
    e.preventDefault(); // Ruft „e.preventDefault“ mit den angegebenen Argumenten auf.

    const formData = new FormData(e.target); // Speichert den aus „new FormData(e.target)“ berechneten Wert in „form data“.
    fetch("/admin", { // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
        method: "POST", // Legt die HTTP-Methode der Anfrage fest.
        body: formData // Übergibt den serialisierten Inhalt im Anfragekörper.
    }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        .then(response => { // Ruft „.then“ mit den angegebenen Argumenten auf.
            return response.text().then(text => { // Gibt response.text().then(text => { an den Aufrufer zurück.
                showStatusMessage(text, response.ok); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        .catch(err => { // Ruft „.catch“ mit den angegebenen Argumenten auf.
            showStatusMessage("NETZWERKFEHLER: " + err.message, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
}); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function initNav() { // Definiert die Funktion „initNav“ und ihren Ablauf.
    //initialisiert die Naviagtionsleiste
    const navbar = document.getElementById('navbar'); // Wählt das benötigte DOM-Element aus und speichert es in „navbar“.
    let button = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „button“.
    button.innerText = "Benutzer"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.addEventListener('click', () => showUserTable()); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    navbar.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    button = document.createElement('button'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.innerText = "Clients"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.addEventListener('click', () => showClientTable()); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    navbar.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    button = document.createElement('button'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.innerText = "Schwimmer"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.addEventListener('click', () => showSwimmerTable()); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    navbar.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    button = document.createElement('button'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.innerText = "Aktionen"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.addEventListener('click', () => showActionsTable()); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    navbar.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    button = document.createElement('button'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.innerText = "Checks"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.addEventListener('click', () => showChecksSection()); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    navbar.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    button = document.createElement('button'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.innerText = "View"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.addEventListener('click', () => showViewSection()); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    navbar.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    button = document.createElement('button'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.innerText = "SchwimmerLog"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.addEventListener('click', () => showSchwimmerLog()); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    navbar.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function initAdminMenu() { // Definiert die Funktion „initAdminMenu“ und ihren Ablauf.
    const adminMenuUL = document.getElementById('adminMenu').querySelector('ul'); // Wählt das benötigte DOM-Element aus und speichert es in „admin menu ul“.
    let li = document.createElement('li'); // Speichert den aus „document.createElement('li')“ berechneten Wert in „li“.
    li.innerText = "Benutzer anlegen"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    li.addEventListener('click', () => showSection('adduser')); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    adminMenuUL.appendChild(li); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    li = document.createElement('li'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    li.innerText = "Schwimmer verwalten"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    li.addEventListener('click', () => showSection('swimmer')); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    adminMenuUL.appendChild(li); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    li = document.createElement('li'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    li.innerText = "Aktionen ansehen"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    li.addEventListener('click', () => showSection('actions')); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    adminMenuUL.appendChild(li); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    li = document.createElement('li'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    li.innerText = "QR - Code"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    li.addEventListener('click', () => showQRSection()); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    adminMenuUL.appendChild(li); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function showSection(id) { // Definiert die Funktion „showSection“ und ihren Ablauf.
    document // Übergibt den angegebenen Wert an den umschließenden Aufruf.
        .querySelectorAll(".admin-section") // Ruft „.querySelectorAll“ mit den angegebenen Argumenten auf.
        .forEach((s) => (s.style.display = "none")); // Ändert die Darstellung des ausgewählten Elements.
    document.getElementById(id).style.display = "block"; // Ändert die Darstellung des ausgewählten Elements.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// ************ Render User Table *****************
function showUserTable() { // Definiert die Funktion „showUserTable“ und ihren Ablauf.
    showSection('user'); // Ruft „showSection“ mit den angegebenen Argumenten auf.
    // Initiales Laden
    fetch('/admin', { // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
        method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, // Setzt die HTTP-Header der Anfrage.
        body: new URLSearchParams({ action: 'get_table_benutzer' }) // Übergibt den serialisierten Inhalt im Anfragekörper.
    }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        .then(response => response.json()) // Liest die Nutzdaten aus der HTTP-Antwort.
        .then(data => { // Ruft „.then“ mit den angegebenen Argumenten auf.
            userData = data; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            console.log("Userdaten gelesen", data); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            const section = document.querySelector('#user'); // Wählt das benötigte DOM-Element aus und speichert es in „section“.
            section.innerHTML = ''; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            const heading = document.createElement('h2'); // Speichert den aus „document.createElement('h2')“ berechneten Wert in „heading“.
            heading.textContent = `Benutzer (${data.length})`; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            heading.style.display = "inline-block"; // Ändert die Darstellung des ausgewählten Elements.
            section.appendChild(heading); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            // Button um CSV herunterzuladen
            const csvbutton = document.createElement('Button'); // Speichert den aus „document.createElement('Button')“ berechneten Wert in „csvbutton“.
            csvbutton.textContent = "CSV-Download"; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            csvbutton.style.margin = "0px 5px 0px 20px"; // oben-rechts-unten-links
            csvbutton.addEventListener("click", () => downloadCSV(userData)); // Registriert einen Ereignis-Handler für das ausgewählte Element.
            section.appendChild(csvbutton); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            // Button um neuen User anzulegen
            const newbutton = document.createElement('Button'); // Speichert den aus „document.createElement('Button')“ berechneten Wert in „newbutton“.
            newbutton.textContent = "Neuer Nutzer"; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            newbutton.style.margin = "0px 0px"; //oben/unten - links/rechts
            newbutton.addEventListener("click", () => showSection('adduser')); // Registriert einen Ereignis-Handler für das ausgewählte Element.
            section.appendChild(newbutton); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            // Seitendarstellungskontrolle
            // Alle alten Divs paginationcontrol löschen - sollte maximal eins sein
            document.querySelectorAll('div#paginationControls').forEach(el => el.remove()); // Entfernt das Element aus dem DOM.
            const controls = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „controls“.
            controls.id = 'paginationControls'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            section.appendChild(controls); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            // Tabelle für die Daten
            const stable = document.createElement('table'); // Speichert den aus „document.createElement('table')“ berechneten Wert in „stable“.
            stable.id = 'userTable'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            section.appendChild(stable); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            // Bereich für den Datenimport
            section.appendChild(document.createElement('hr')); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            const importInfo = document.createElement('p'); // Speichert den aus „document.createElement('p')“ berechneten Wert in „import info“.
            importInfo.style.cssText = 'font-size:0.9rem;color:#555;max-width:600px;'; // Ändert die Darstellung des ausgewählten Elements.
            importInfo.innerHTML = `
                <strong>CSV-Import:</strong> Pflichtfeld ist <code>benutzername</code>.
                Optional: <code>name</code>, <code>passwort</code>, <code>admin</code> (0 oder 1).<br>
                Existiert ein Benutzer mit dem Benutzernamen bereits, werden <em>Name</em> und <em>Admin-Status</em> aktualisiert.
                Das Passwort wird nur geändert, wenn es in der CSV angegeben ist.
                Fehlt das Passwort bei einem neuen Benutzer, wird ein Zufallspasswort vergeben – bitte anschließend ändern.
            `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.
            section.appendChild(importInfo); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            const input = document.createElement('input'); // Speichert den aus „document.createElement('input')“ berechneten Wert in „input“.
            input.type = 'file'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            input.id = 'csvInput'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            section.appendChild(input); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            const div = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „div“.
            div.id = 'csvPreviewContainer'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            section.appendChild(div); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            const button = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „button“.
            button.id = "csvSend"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            button.innerText = 'Importieren'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            section.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            initCSVImport('#csvInput', '#csvPreviewContainer', '#csvSend', { // Ruft „initCSVImport“ mit den angegebenen Argumenten auf.
                url: '/admin', // Setzt das Objektfeld „url“ auf den angegebenen Wert ('/admin').
                action: 'import_benutzer', // Legt die auszuführende Aktion fest.
                knownHeaders: ['', 'benutzername', 'name', 'passwort', 'admin'], // Setzt das Objektfeld „knownHeaders“ auf den angegebenen Wert (['', 'benutzername', 'name', 'passwo).
                importLabel: 'Benutzer', // Setzt das Objektfeld „importLabel“ auf den angegebenen Wert ('Benutzer').
                onSuccess: () => showUserTable() // Setzt das Objektfeld „onSuccess“ auf den angegebenen Wert (() => showUserTable()).
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            renderTable(userData, 'userTable', ['id', 'name', 'benutzername', 'admin'], { 'Del': delUser, 'Edit': editUser }); // Ruft „renderTable“ mit den angegebenen Argumenten auf.
        }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        .catch(error => { // Ruft „.catch“ mit den angegebenen Argumenten auf.
            console.error('Fehler beim Abrufen der Schwimmer-Daten:', error); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function editUser(id) { // Definiert die Funktion „editUser“ und ihren Ablauf.
    const u = userData.find(u => parseInt(u.id) === parseInt(id)); // Speichert den aus „userData.find(u => parseInt(u.id) === parseInt(id))“ berechneten Wert in „u“.
    if (!u) return; // Verzweigt abhängig von der Bedingung „!u) return;“.

    let dlg = document.getElementById('editUserDialog'); // Wählt das benötigte DOM-Element aus und speichert es in „dlg“.
    if (!dlg) { // Verzweigt abhängig von der Bedingung „!dlg“.
        dlg = document.createElement('dialog'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        dlg.id = 'editUserDialog'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        dlg.style.cssText = 'padding:1.5rem; min-width:280px; border-radius:6px;'; // Ändert die Darstellung des ausgewählten Elements.
        document.body.appendChild(dlg); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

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
    `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.

    dlg.querySelector('#euCancel').onclick = () => dlg.close(); // Ruft „dlg.querySelector“ mit den angegebenen Argumenten auf.
    dlg.querySelector('#euSave').onclick = () => { // Ruft „dlg.querySelector“ mit den angegebenen Argumenten auf.
        const payload = { // Speichert den aus „{“ berechneten Wert in „payload“.
            action: 'edit_user', // Legt die auszuführende Aktion fest.
            id: id, // Setzt das Objektfeld „id“ auf den angegebenen Wert (id).
            name:   dlg.querySelector('#euName').value.trim(), // Setzt das Objektfeld „name“ auf den angegebenen Wert (dlg.querySelector('#euName').value.t).
            admin:  dlg.querySelector('#euAdmin').checked ? 1 : 0, // Setzt das Objektfeld „admin“ auf den angegebenen Wert (dlg.querySelector('#euAdmin').checke).
        }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        const pw = dlg.querySelector('#euPasswort').value; // Wählt das benötigte DOM-Element aus und speichert es in „pw“.
        if (pw) payload.passwort = pw; // Verzweigt abhängig von der Bedingung „pw) payload.passwort = pw;“.

        fetch('/admin', { // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
            method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
            headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
            body: JSON.stringify(payload), // Übergibt den serialisierten Inhalt im Anfragekörper.
        }).then(r => r.text().then(text => { // Liest die Nutzdaten aus der HTTP-Antwort.
            if (r.ok) { // Verzweigt abhängig von der Bedingung „r.ok“.
                Object.assign(u, { name: payload.name, admin: payload.admin }); // Ruft „Object.assign“ mit den angegebenen Argumenten auf.
                showStatusMessage(`Benutzer ${u.benutzername} gespeichert`, true); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                dlg.close(); // Ruft „dlg.close“ mit den angegebenen Argumenten auf.
                renderTable(userData, 'userTable', ['id', 'name', 'benutzername', 'admin'], { 'Del': delUser, 'Edit': editUser }); // Ruft „renderTable“ mit den angegebenen Argumenten auf.
            } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
                showStatusMessage(`Fehler: ${text}`, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        })); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    dlg.showModal(); // Ruft „dlg.showModal“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function delUser(nummer) { // Definiert die Funktion „delUser“ und ihren Ablauf.
    if (confirm(`Benutzer ${nummer} wirklich löschen?`)) { // Verzweigt abhängig von der Bedingung „confirm(`Benutzer ${nummer} wirklich löschen?`)“.
        fetch('/admin', { // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
            method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
            headers: { "Content-Type": "application/json" }, // Setzt die HTTP-Header der Anfrage.
            body: JSON.stringify({ // Übergibt den serialisierten Inhalt im Anfragekörper.
                action: "delete_user", // Legt die auszuführende Aktion fest.
                nummer: nummer // Setzt das Objektfeld „nummer“ auf den angegebenen Wert (nummer).
            }), // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            .then(response => response.text().then(text => { // Liest die Nutzdaten aus der HTTP-Antwort.
                if (response.ok) { // Verzweigt abhängig von der Bedingung „response.ok“.
                    showStatusMessage(`Benutzer ${nummer} gelöscht`, true); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                    showUserTable(); // Ruft „showUserTable“ mit den angegebenen Argumenten auf.
                } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
                    showStatusMessage(`Fehler beim Löschen:\n${text}`, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            })) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            .catch(error => { // Ruft „.catch“ mit den angegebenen Argumenten auf.
                showStatusMessage(`Netzwerkfehler: ${error}`, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                console.error('Netzwerkfehler:', error); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.



// ***************** Render Client Table ***************************
function showClientTable() { // Definiert die Funktion „showClientTable“ und ihren Ablauf.
    fetchAndFillTable('client', 'clientTable', 'get_table_clients', 'Clients'); // Ruft „fetchAndFillTable“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// ************ Render Swimmer Table *****************
function showSwimmerTable() { // Definiert die Funktion „showSwimmerTable“ und ihren Ablauf.
    showSection('swimmer'); // Ruft „showSection“ mit den angegebenen Argumenten auf.
    // Initiales Laden
    fetch('/admin', { // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
        method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, // Setzt die HTTP-Header der Anfrage.
        body: new URLSearchParams({ action: 'get_table_swimmer' }) // Übergibt den serialisierten Inhalt im Anfragekörper.
    }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        .then(response => response.json()) // Liest die Nutzdaten aus der HTTP-Antwort.
        .then(data => { // Ruft „.then“ mit den angegebenen Argumenten auf.
            swimmerData = data; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            console.log("Schwimmerdaten gelesen", data); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            const section = document.querySelector('#swimmer'); // Wählt das benötigte DOM-Element aus und speichert es in „section“.
            section.innerHTML = ''; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            const heading = document.createElement('h2'); // Speichert den aus „document.createElement('h2')“ berechneten Wert in „heading“.
            heading.textContent = `Schwimmer (${data.length})`; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            heading.style.display = "inline-block"; // Ändert die Darstellung des ausgewählten Elements.
            section.appendChild(heading); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            // Button um CSV herunterzuladen
            const csvbutton = document.createElement('Button'); // Speichert den aus „document.createElement('Button')“ berechneten Wert in „csvbutton“.
            csvbutton.textContent = "CSV"; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            csvbutton.style.margin = "0px 20px"; // Ändert die Darstellung des ausgewählten Elements.
            csvbutton.addEventListener("click", () => downloadCSV(swimmerData, ["nummer", "vorname", "nachname", "istKind", "gruppe", "bahnanzahl"])); // Registriert einen Ereignis-Handler für das ausgewählte Element.
            section.appendChild(csvbutton); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            // Filter
            const filterWrap = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „filter wrap“.
            filterWrap.style.margin = '8px 0'; // Ändert die Darstellung des ausgewählten Elements.
            const filterLabel = document.createElement('label'); // Speichert den aus „document.createElement('label')“ berechneten Wert in „filter label“.
            filterLabel.textContent = 'Filter: '; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            const filterInput = document.createElement('input'); // Speichert den aus „document.createElement('input')“ berechneten Wert in „filter input“.
            filterInput.type = 'text'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            filterInput.id = 'swimmerFilter'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            filterInput.placeholder = 'Vorname, Nachname oder Gruppe…'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            filterInput.style.width = '220px'; // Ändert die Darstellung des ausgewählten Elements.
            filterWrap.appendChild(filterLabel); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            filterWrap.appendChild(filterInput); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            section.appendChild(filterWrap); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

            // Seitendarstellungskontrolle
            // Alle alten Divs paginationcontrol löschen - sollte maximal eins sein
            document.querySelectorAll('div#paginationControls').forEach(el => el.remove()); // Entfernt das Element aus dem DOM.
            const controls = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „controls“.
            controls.id = 'paginationControls'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            section.appendChild(controls); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            // Tabelle für die Daten
            const stable = document.createElement('table'); // Speichert den aus „document.createElement('table')“ berechneten Wert in „stable“.
            stable.id = 'swimmerTable'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            section.appendChild(stable); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            // Bereich für den Datenimport
            section.appendChild(document.createElement('hr')); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            const importInfo = document.createElement('p'); // Speichert den aus „document.createElement('p')“ berechneten Wert in „import info“.
            importInfo.style.cssText = 'font-size:0.9rem;color:#555;margin:6px 0 10px;'; // Ändert die Darstellung des ausgewählten Elements.
            importInfo.innerHTML = // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                '<strong>CSV-Import:</strong> Spalten der Datei werden im nächsten Schritt den Datenbankfeldern zugeordnet. ' + // Fügt diesen Textabschnitt in den mehrzeiligen Beschreibungstext ein.
                'Pflichtfeld ist <em>nummer</em>. ' + // Fügt diesen Textabschnitt in den mehrzeiligen Beschreibungstext ein.
                'Felder ohne Zuordnung (Ignorieren) bleiben unverändert.<br>' + // Fügt diesen Textabschnitt in den mehrzeiligen Beschreibungstext ein.
                'Existiert ein Schwimmer mit der Nummer bereits, werden nur Name, Gruppe und Kind-Flag aktualisiert — ' + // Fügt diesen Textabschnitt in den mehrzeiligen Beschreibungstext ein.
                'geschwommene Bahnen und der Aktiv-Status bleiben erhalten.'; // Fügt diesen Textabschnitt in den mehrzeiligen Beschreibungstext ein.
            section.appendChild(importInfo); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            const input = document.createElement('input'); // Speichert den aus „document.createElement('input')“ berechneten Wert in „input“.
            input.type = 'file'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            input.id = 'csvInput'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            section.appendChild(input); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            const div = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „div“.
            div.id = 'csvPreviewContainer'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            section.appendChild(div); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            const button = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „button“.
            button.id = "csvSend"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            button.innerText = 'Importieren'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            section.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            initCSVImport('#csvInput', '#csvPreviewContainer', '#csvSend', { url: '/admin', // Ruft „initCSVImport“ mit den angegebenen Argumenten auf.
                action: 'import_schwimmer', // Legt die auszuführende Aktion fest.
                knownHeaders: ['', 'nummer', 'vorname', 'nachname', 'istKind', 'istErw', 'gruppe'], // Setzt das Objektfeld „knownHeaders“ auf den angegebenen Wert (['', 'nummer', 'vorname', 'nachname').
                importLabel: 'Schwimmer', // Setzt das Objektfeld „importLabel“ auf den angegebenen Wert ('Schwimmer').
                onSuccess: () => showSwimmerTable() // Setzt das Objektfeld „onSuccess“ auf den angegebenen Wert (() => showSwimmerTable()).
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

            const swimmerHeader = ['nummer', 'vorname', 'nachname', 'istKind', 'gruppe', 'bahnanzahl', 'auf_bahn', 'aktiv']; // Speichert den aus „['nummer', 'vorname', 'nachname', 'istKind', 'gruppe', 'bahnanzahl',“ berechneten Wert in „swimmer header“.
            const swimmerAktionen = { 'Del': deleteSwimmer, 'Edit': editSwimmer }; // Speichert den aus „{ 'Del': deleteSwimmer, 'Edit': editSwimmer }“ berechneten Wert in „swimmer aktionen“.

            function applySwimmerFilter() { // Definiert die Funktion „applySwimmerFilter“ und ihren Ablauf.
                const term = filterInput.value.trim().toLowerCase(); // Speichert den aus „filterInput.value.trim().toLowerCase()“ berechneten Wert in „term“.
                const filtered = term // Speichert den aus „term“ berechneten Wert in „filtered“.
                    ? swimmerData.filter(s => // Behält nur die Elemente bei, die das Filterkriterium erfüllen.
                        ['vorname', 'nachname', 'gruppe'].some(f => (s[f] ?? '').toLowerCase().includes(term))) // Fügt der Liste den nächsten Eintrag hinzu.
                    : swimmerData; // Verwendet die ungefilterten Schwimmerdaten als Alternative.
                tableCurrentPage = 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                renderTable(filtered, 'swimmerTable', swimmerHeader, swimmerAktionen); // Ruft „renderTable“ mit den angegebenen Argumenten auf.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

            filterInput.addEventListener('input', applySwimmerFilter); // Registriert einen Ereignis-Handler für das ausgewählte Element.
            renderTable(swimmerData, 'swimmerTable', swimmerHeader, swimmerAktionen); // Ruft „renderTable“ mit den angegebenen Argumenten auf.
        }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        .catch(error => { // Ruft „.catch“ mit den angegebenen Argumenten auf.
            console.error('Fehler beim Abrufen der Schwimmer-Daten:', error); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function capitalizeFirstLetter(str) { // Definiert die Funktion „capitalizeFirstLetter“ und ihren Ablauf.
  return str.charAt(0).toUpperCase() + str.slice(1); // Gibt str.charAt(0).toUpperCase() + str.slice(1) an den Aufrufer zurück.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.


function renderTable(data, table_id, header = ['nummer', 'name', 'bahnanzahl', 'auf_bahn', 'aktiv'], aktionen = {}) { // Definiert die Funktion „renderTable“ und ihren Ablauf.
    const table = document.getElementById(table_id); // Wählt das benötigte DOM-Element aus und speichert es in „table“.
    table.innerHTML = ''; // Erst mal löschen
    table.style.margin = '5px auto'; // Ändert die Darstellung des ausgewählten Elements.

    console.log(`Aktionen: ${aktionen}`); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.

    // Tabellen-Header erzeugen
    const headerRow = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „header row“.
    header.concat((Object.keys(aktionen).length > 0 ? ['Aktionen'] : [])).forEach(key => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        const th = document.createElement('th'); // Speichert den aus „document.createElement('th')“ berechneten Wert in „th“.
        th.textContent = capitalizeFirstLetter(key); // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        headerRow.appendChild(th); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    table.appendChild(headerRow); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    // Daten sortieren
    const sorted = [...data].sort((a, b) => parseInt(a.nummer) - parseInt(b.nummer)); // Speichert den aus „[...data].sort((a, b) => parseInt(a.nummer) - parseInt(b.nummer))“ berechneten Wert in „sorted“.

    // Seitenanzahl
    const totalPages = tableRowsPerPage === 0 ? 1 : Math.ceil(data.length / tableRowsPerPage); // Speichert den aus „tableRowsPerPage === 0 ? 1 : Math.ceil(data.length / tableRowsPerPag“ berechneten Wert in „total pages“.
    tableCurrentPage = Math.min(tableCurrentPage, totalPages) // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    const start = (tableCurrentPage - 1) * tableRowsPerPage; // Speichert den aus „(tableCurrentPage - 1) * tableRowsPerPage“ berechneten Wert in „start“.
    const pageData = tableRowsPerPage === 0 ? sorted : sorted.slice(start, start + tableRowsPerPage); // Speichert den aus „tableRowsPerPage === 0 ? sorted : sorted.slice(start, start + tableR“ berechneten Wert in „page data“.

    pageData.forEach(entry => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        //console.log("Entry",entry);
        const row = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „row“.
        // Zellen erstellen
        header.forEach(key => { // Wendet die angegebene Verarbeitung auf jedes Element an.
            const td = document.createElement('td'); // Speichert den aus „document.createElement('td')“ berechneten Wert in „td“.
            const val = entry[key] ? entry[key] : (entry[key] == 0 ? '0' : ''); // Speichert den aus „entry[key] ? entry[key] : (entry[key] == 0 ? '0' : '')“ berechneten Wert in „val“.
            td.style.whiteSpace = 'nowrap'; // Ändert die Darstellung des ausgewählten Elements.
            if (table_id === 'swimmerTable' && key === 'nummer') { // Verzweigt abhängig von der Bedingung „table_id === 'swimmerTable' && key === 'nummer'“.
                const link = document.createElement('a'); // Speichert den aus „document.createElement('a')“ berechneten Wert in „link“.
                link.textContent = schwimmerNrLen > 0 ? String(val).padStart(schwimmerNrLen, '0') : val; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                link.href = '#'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                link.style.cssText = 'cursor:pointer;color:#0066cc;'; // Ändert die Darstellung des ausgewählten Elements.
                link.addEventListener('click', e => { e.preventDefault(); showSchwimmerLog(val); }); // Registriert einen Ereignis-Handler für das ausgewählte Element.
                td.appendChild(link); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
                td.textContent = val; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            row.appendChild(td); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        // Aktionen
        if (Object.keys(aktionen).length > 0) { // Verzweigt abhängig von der Bedingung „Object.keys(aktionen).length > 0“.
            console.log("Creating Aktion TD"); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            const actionTd = document.createElement('td'); // Speichert den aus „document.createElement('td')“ berechneten Wert in „action td“.
            actionTd.style.whiteSpace = 'nowrap'; // Ändert die Darstellung des ausgewählten Elements.
            for (const [key, value] of Object.entries(aktionen)) { // Durchläuft die Elemente oder Werte des angegebenen Bereichs.
                const delBtn = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „del btn“.
                delBtn.textContent = key; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                delBtn.onclick = () => value(entry[header[0].toLowerCase()]); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                actionTd.appendChild(delBtn); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            row.appendChild(actionTd); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        table.appendChild(row); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    renderPaginationControls(data, table_id, header, aktionen); // Ruft „renderPaginationControls“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.


function renderPaginationControls(data, table_id, header, aktionen = {}) { // Definiert die Funktion „renderPaginationControls“ und ihren Ablauf.
    const controls = document.getElementById('paginationControls'); // Wählt das benötigte DOM-Element aus und speichert es in „controls“.
    controls.innerHTML = ''; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    const totalPages = tableRowsPerPage === 0 ? 1 : Math.ceil(data.length / tableRowsPerPage); // Speichert den aus „tableRowsPerPage === 0 ? 1 : Math.ceil(data.length / tableRowsPerPag“ berechneten Wert in „total pages“.

    const back = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „back“.
    back.textContent = 'Zurück'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    back.disabled = tableCurrentPage === 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    back.onclick = () => { tableCurrentPage--; renderTable(data, table_id, header, aktionen); }; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.

    const next = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „next“.
    next.textContent = 'Weiter'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    next.disabled = tableCurrentPage === totalPages; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    next.onclick = () => { tableCurrentPage++; renderTable(data, table_id, header, aktionen); }; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.

    const label = document.createElement('span'); // Speichert den aus „document.createElement('span')“ berechneten Wert in „label“.
    label.innerText = 'Einträge pro Seite:'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    label.style.marginLeft = '20px'; // Ändert die Darstellung des ausgewählten Elements.

    const select = document.createElement('select'); // Speichert den aus „document.createElement('select')“ berechneten Wert in „select“.
    select.style.margin = '0px 20px 0px 0px'; // Ändert die Darstellung des ausgewählten Elements.
    [10, 20, 50, 0].forEach(size => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        const option = document.createElement('option'); // Speichert den aus „document.createElement('option')“ berechneten Wert in „option“.
        option.value = size; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        option.textContent = size === 0 ? 'Alle' : size; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        if (tableRowsPerPage === size) option.selected = true; // Verzweigt abhängig von der Bedingung „tableRowsPerPage === size) option.selected = true;“.
        select.appendChild(option); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    select.onchange = (e) => { // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        tableRowsPerPage = parseInt(e.target.value); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        tableCurrentPage = 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        renderTable(data, table_id, header, aktionen); // Ruft „renderTable“ mit den angegebenen Argumenten auf.
    }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    controls.appendChild(back); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    controls.appendChild(label); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    controls.appendChild(select); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    controls.appendChild(next); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function editSwimmer(nummer) { // Definiert die Funktion „editSwimmer“ und ihren Ablauf.
    const s = swimmerData.find(s => parseInt(s.nummer) === parseInt(nummer)); // Speichert den aus „swimmerData.find(s => parseInt(s.nummer) === parseInt(nummer))“ berechneten Wert in „s“.
    if (!s) return; // Verzweigt abhängig von der Bedingung „!s) return;“.

    // Dialog einmalig anlegen oder wiederverwenden
    let dlg = document.getElementById('editSwimmerDialog'); // Wählt das benötigte DOM-Element aus und speichert es in „dlg“.
    if (!dlg) { // Verzweigt abhängig von der Bedingung „!dlg“.
        dlg = document.createElement('dialog'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        dlg.id = 'editSwimmerDialog'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        dlg.style.cssText = 'padding:1.5rem; min-width:280px; border-radius:6px;'; // Ändert die Darstellung des ausgewählten Elements.
        document.body.appendChild(dlg); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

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
    `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.

    dlg.querySelector('#esCancel').onclick = () => dlg.close(); // Ruft „dlg.querySelector“ mit den angegebenen Argumenten auf.
    dlg.querySelector('#esSave').onclick = () => { // Ruft „dlg.querySelector“ mit den angegebenen Argumenten auf.
        const payload = { // Speichert den aus „{“ berechneten Wert in „payload“.
            action: 'edit_swimmer', // Legt die auszuführende Aktion fest.
            nummer: nummer, // Setzt das Objektfeld „nummer“ auf den angegebenen Wert (nummer).
            vorname:  dlg.querySelector('#esVorname').value.trim(), // Setzt das Objektfeld „vorname“ auf den angegebenen Wert (dlg.querySelector('#esVorname').valu).
            nachname: dlg.querySelector('#esNachname').value.trim(), // Setzt das Objektfeld „nachname“ auf den angegebenen Wert (dlg.querySelector('#esNachname').val).
            gruppe:   dlg.querySelector('#esGruppe').value.trim(), // Setzt das Objektfeld „gruppe“ auf den angegebenen Wert (dlg.querySelector('#esGruppe').value).
            istKind:  dlg.querySelector('#esIstKind').checked ? 1 : 0, // Setzt das Objektfeld „istKind“ auf den angegebenen Wert (dlg.querySelector('#esIstKind').chec).
        }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        fetch('/admin', { // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
            method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
            headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
            body: JSON.stringify(payload), // Übergibt den serialisierten Inhalt im Anfragekörper.
        }).then(r => r.text().then(text => { // Liest die Nutzdaten aus der HTTP-Antwort.
            if (r.ok) { // Verzweigt abhängig von der Bedingung „r.ok“.
                // Lokale Daten aktualisieren
                Object.assign(s, { vorname: payload.vorname, nachname: payload.nachname, // Ruft „Object.assign“ mit den angegebenen Argumenten auf.
                                   gruppe: payload.gruppe, istKind: payload.istKind }); // Setzt das Objektfeld „gruppe“ auf den angegebenen Wert (payload.gruppe, istKind: payload.ist).
                showStatusMessage(`Schwimmer ${nummer} gespeichert`, true); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                dlg.close(); // Ruft „dlg.close“ mit den angegebenen Argumenten auf.
                // Tabelle neu rendern mit aktuellem Filter
                const filterInput = document.getElementById('swimmerFilter'); // Wählt das benötigte DOM-Element aus und speichert es in „filter input“.
                const term = filterInput ? filterInput.value.trim().toLowerCase() : ''; // Speichert den aus „filterInput ? filterInput.value.trim().toLowerCase() : ''“ berechneten Wert in „term“.
                const filtered = term // Speichert den aus „term“ berechneten Wert in „filtered“.
                    ? swimmerData.filter(s => ['vorname','nachname','gruppe'].some(f => (s[f]??'').toLowerCase().includes(term))) // Behält nur die Elemente bei, die das Filterkriterium erfüllen.
                    : swimmerData; // Verwendet die ungefilterten Schwimmerdaten als Alternative.
                renderTable(filtered, 'swimmerTable', // Ruft „renderTable“ mit den angegebenen Argumenten auf.
                    ['nummer','vorname','nachname','istKind','gruppe','bahnanzahl','auf_bahn','aktiv'], // Fügt der Liste den nächsten Eintrag hinzu.
                    { 'Del': deleteSwimmer, 'Edit': editSwimmer }); // Setzt den mehrzeiligen Ausdruck fort: „{ 'Del': deleteSwimmer, 'Edit': editSwimmer });“.
            } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
                showStatusMessage(`Fehler: ${text}`, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        })); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    dlg.showModal(); // Ruft „dlg.showModal“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function deleteSwimmer(nummer) { // Definiert die Funktion „deleteSwimmer“ und ihren Ablauf.
    if (confirm(`Schwimmer ${nummer} wirklich löschen?`)) { // Verzweigt abhängig von der Bedingung „confirm(`Schwimmer ${nummer} wirklich löschen?`)“.
        fetch('/admin', { // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
            method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
            headers: { "Content-Type": "application/json" }, // Setzt die HTTP-Header der Anfrage.
            body: JSON.stringify({ // Übergibt den serialisierten Inhalt im Anfragekörper.
                action: "delete_swimmer", // Legt die auszuführende Aktion fest.
                nummer: nummer // Setzt das Objektfeld „nummer“ auf den angegebenen Wert (nummer).
            }), // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            .then(response => response.text().then(text => { // Liest die Nutzdaten aus der HTTP-Antwort.
                if (response.ok) { // Verzweigt abhängig von der Bedingung „response.ok“.
                    showStatusMessage(`Benutzer ${nummer} gelöscht`, true); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                    showSwimmerTable(); // Ruft „showSwimmerTable“ mit den angegebenen Argumenten auf.
                } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
                    showStatusMessage(`Fehler beim Löschen:\n${text}`, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            })) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            .catch(error => { // Ruft „.catch“ mit den angegebenen Argumenten auf.
                showStatusMessage(`Netzwerkfehler: ${error}`, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                console.error('Netzwerkfehler:', error); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

// *****************Ende Swimmer-Tabelle **************

// --- Paginierter State für die Actions-Tabelle ---
let actionsPage  = 1; // Speichert den aus „1“ berechneten Wert in „actions page“.
let actionsLimit = 50; // Einträge pro Seite

function showActionsTable() { // Definiert die Funktion „showActionsTable“ und ihren Ablauf.
    actionsPage = 1; // beim Öffnen immer auf Seite 1 (= neueste Einträge)
    showSection('actions'); // Ruft „showSection“ mit den angegebenen Argumenten auf.
    fetchActionsPage(); // Ruft „fetchActionsPage“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function fetchActionsPage() { // Definiert die Funktion „fetchActionsPage“ und ihren Ablauf.
    fetch('/admin', { // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
        method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
        headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
        body: JSON.stringify({ // Übergibt den serialisierten Inhalt im Anfragekörper.
            action: 'get_table_actions_paged', // Legt die auszuführende Aktion fest.
            page:   actionsPage, // Setzt das Objektfeld „page“ auf den angegebenen Wert (actionsPage).
            limit:  actionsLimit // Setzt das Objektfeld „limit“ auf den angegebenen Wert (actionsLimit).
        }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    .then(r => r.json()) // Liest die Nutzdaten aus der HTTP-Antwort.
    .then(resp => renderActionsTable(resp)) // Ruft „.then“ mit den angegebenen Argumenten auf.
    .catch(err => console.error('Fehler beim Laden der Actions:', err)); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

const WOCHENTAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']; // Speichert den aus „['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']“ berechneten Wert in „wochentage“.
function formatZeitstempel(isoString) { // Definiert die Funktion „formatZeitstempel“ und ihren Ablauf.
    try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
        const d = new Date(isoString); // Ermittelt den aktuellen Zeitpunkt für „d“.
        if (isNaN(d)) return isoString; // Verzweigt abhängig von der Bedingung „isNaN(d)) return isoString;“.
        const tag = WOCHENTAGE[d.getDay()]; // Speichert den aus „WOCHENTAGE[d.getDay()]“ berechneten Wert in „tag“.
        const zeit = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); // Speichert den aus „d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', “ berechneten Wert in „zeit“.
        return `${tag} ${zeit}`; // Gibt `${tag} ${zeit}` an den Aufrufer zurück.
    } catch { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
        return isoString ?? ''; // Gibt isoString ?? '' an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function renderActionsTable({ data, total, page, limit }) { // Definiert die Funktion „renderActionsTable“ und ihren Ablauf.
    const section = document.getElementById('actions'); // Wählt das benötigte DOM-Element aus und speichert es in „section“.
    section.innerHTML = ''; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.

    // Überschrift mit Gesamtanzahl
    const heading = document.createElement('h2'); // Speichert den aus „document.createElement('h2')“ berechneten Wert in „heading“.
    const totalPages = Math.ceil(total / limit); // Speichert den aus „Math.ceil(total / limit)“ berechneten Wert in „total pages“.
    heading.textContent = `Aktionen (${total} gesamt) – Seite ${page} / ${totalPages}`; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    section.appendChild(heading); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    // Steuerleiste: Einträge pro Seite + Navigation
    const controls = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „controls“.
    controls.style.margin = '8px 0'; // Ändert die Darstellung des ausgewählten Elements.

    const selectLabel = document.createElement('span'); // Speichert den aus „document.createElement('span')“ berechneten Wert in „select label“.
    selectLabel.textContent = 'Einträge pro Seite: '; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    controls.appendChild(selectLabel); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    const select = document.createElement('select'); // Speichert den aus „document.createElement('select')“ berechneten Wert in „select“.
    select.style.marginRight = '16px'; // Ändert die Darstellung des ausgewählten Elements.
    [25, 50, 100, 250].forEach(n => { // Wendet die angegebene Verarbeitung auf jedes Element an.
        const opt = document.createElement('option'); // Speichert den aus „document.createElement('option')“ berechneten Wert in „opt“.
        opt.value = n; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        opt.textContent = n; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        if (n === actionsLimit) opt.selected = true; // Verzweigt abhängig von der Bedingung „n === actionsLimit) opt.selected = true;“.
        select.appendChild(opt); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    select.onchange = e => { // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        actionsLimit = parseInt(e.target.value); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        actionsPage  = 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        fetchActionsPage(); // Ruft „fetchActionsPage“ mit den angegebenen Argumenten auf.
    }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    controls.appendChild(select); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    const btnPrev = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „btn prev“.
    btnPrev.textContent = '← Neuer'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    btnPrev.disabled = page <= 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    btnPrev.onclick = () => { actionsPage--; fetchActionsPage(); }; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    controls.appendChild(btnPrev); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    const pageInfo = document.createElement('span'); // Speichert den aus „document.createElement('span')“ berechneten Wert in „page info“.
    pageInfo.textContent = ` Seite ${page} / ${totalPages} `; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    pageInfo.style.margin = '0 8px'; // Ändert die Darstellung des ausgewählten Elements.
    controls.appendChild(pageInfo); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    const btnNext = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „btn next“.
    btnNext.textContent = 'Älter →'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    btnNext.disabled = page >= totalPages; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    btnNext.onclick = () => { actionsPage++; fetchActionsPage(); }; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    controls.appendChild(btnNext); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    const jumpLabel = document.createElement('span'); // Speichert den aus „document.createElement('span')“ berechneten Wert in „jump label“.
    jumpLabel.textContent = '  Seite: '; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    jumpLabel.style.marginLeft = '16px'; // Ändert die Darstellung des ausgewählten Elements.
    controls.appendChild(jumpLabel); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    const jumpInput = document.createElement('input'); // Speichert den aus „document.createElement('input')“ berechneten Wert in „jump input“.
    jumpInput.type = 'number'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    jumpInput.min = 1; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    jumpInput.max = totalPages; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    jumpInput.value = page; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    jumpInput.style.cssText = 'width: 60px; margin-right: 4px;'; // Ändert die Darstellung des ausgewählten Elements.
    jumpInput.onkeydown = e => { // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        if (e.key === 'Enter') { // Verzweigt abhängig von der Bedingung „e.key === 'Enter'“.
            const target = parseInt(jumpInput.value); // Liest eine Ganzzahl für „target“ aus der Eingabe.
            if (target >= 1 && target <= totalPages) { // Verzweigt abhängig von der Bedingung „target >= 1 && target <= totalPages“.
                actionsPage = target; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                fetchActionsPage(); // Ruft „fetchActionsPage“ mit den angegebenen Argumenten auf.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    controls.appendChild(jumpInput); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    const btnJump = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „btn jump“.
    btnJump.textContent = 'Gehe zu'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    btnJump.onclick = () => { // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        const target = parseInt(jumpInput.value); // Liest eine Ganzzahl für „target“ aus der Eingabe.
        if (target >= 1 && target <= totalPages) { // Verzweigt abhängig von der Bedingung „target >= 1 && target <= totalPages“.
            actionsPage = target; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            fetchActionsPage(); // Ruft „fetchActionsPage“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    controls.appendChild(btnJump); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    section.appendChild(controls); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    // Tabelle
    const table = document.createElement('table'); // Speichert den aus „document.createElement('table')“ berechneten Wert in „table“.
    table.style.margin = '5px auto'; // Ändert die Darstellung des ausgewählten Elements.
    if (data.length === 0) { // Verzweigt abhängig von der Bedingung „data.length === 0“.
        table.innerHTML = '<tr><th>Keine Einträge</th></tr>'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        const headerRow = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „header row“.
        Object.keys(data[0]).forEach(key => { // Wendet die angegebene Verarbeitung auf jedes Element an.
            const th = document.createElement('th'); // Speichert den aus „document.createElement('th')“ berechneten Wert in „th“.
            th.textContent = key.charAt(0).toUpperCase() + key.slice(1); // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            headerRow.appendChild(th); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        table.appendChild(headerRow); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
        data.forEach(entry => { // Wendet die angegebene Verarbeitung auf jedes Element an.
            const row = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „row“.
            Object.entries(entry).forEach(([key, value]) => { // Wendet die angegebene Verarbeitung auf jedes Element an.
                const td = document.createElement('td'); // Speichert den aus „document.createElement('td')“ berechneten Wert in „td“.
                td.classList.add('truncated'); // Ruft „td.classList.add“ mit den angegebenen Argumenten auf.
                td.textContent = key === 'zeitstempel' ? formatZeitstempel(value) : (value ?? ''); // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                row.appendChild(td); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            table.appendChild(row); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    section.appendChild(table); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function showChecksSection() { // Definiert die Funktion „showChecksSection“ und ihren Ablauf.
    showSection('checks'); // Ruft „showSection“ mit den angegebenen Argumenten auf.
    const checkSection = document.getElementById('checks'); // Wählt das benötigte DOM-Element aus und speichert es in „check section“.
    checkSection.innerHTML = ''; // erst leeren 
    let button = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „button“.
    button.innerText = "Anzahlen Prüfen"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.addEventListener('click', () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        fetch('/admin', { // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
            method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, // Setzt die HTTP-Header der Anfrage.
            body: new URLSearchParams({ action: 'get_checkAnzahlTable' }) // Übergibt den serialisierten Inhalt im Anfragekörper.
        }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            .then(r => r.json()) // Liest die Nutzdaten aus der HTTP-Antwort.
            .then(data => { // Ruft „.then“ mit den angegebenen Argumenten auf.
                const table = document.getElementById('checkAnzahlenTable'); // Wählt das benötigte DOM-Element aus und speichert es in „table“.
                table.innerHTML = ''; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                if (data.length === 0) { // Verzweigt abhängig von der Bedingung „data.length === 0“.
                    table.innerHTML = '<tr><th>Keine Abweichungen gefunden</th></tr>'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                    return; // Gibt den berechneten Wert an den Aufrufer zurück.
                } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                // "Alle übernehmen"-Button (ggf. alten ersetzen)
                document.getElementById('checkAllBtn')?.remove(); // Entfernt das Element aus dem DOM.
                const allBtn = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „all btn“.
                allBtn.id = 'checkAllBtn'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                allBtn.textContent = 'Alle übernehmen'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                allBtn.style.cssText = 'margin-bottom:8px;'; // Ändert die Darstellung des ausgewählten Elements.
                table.insertAdjacentElement('beforebegin', allBtn); // Ruft „table.insertAdjacentElement“ mit den angegebenen Argumenten auf.

                const rowMeta = []; // { entry, row, btn } – für "Alle übernehmen"

                const applyEntry = async (e) => { // Speichert den aus „async (e) => {“ berechneten Wert in „apply entry“.
                    const res = await fetch('/admin', { // Startet die HTTP-Anfrage und speichert die Antwort in „res“.
                        method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
                        headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
                        body: JSON.stringify({ action: 'edit_swimmer', nummer: e.schwimmerID, bahnanzahl: e.ActionAnzErwartet }) // Übergibt den serialisierten Inhalt im Anfragekörper.
                    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                    return res.ok; // Gibt res.ok an den Aufrufer zurück.
                }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.

                const headerRow = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „header row“.
                [...Object.keys(data[0]), 'Aktion'].forEach(k => { // Wendet die angegebene Verarbeitung auf jedes Element an.
                    const th = document.createElement('th'); // Speichert den aus „document.createElement('th')“ berechneten Wert in „th“.
                    th.textContent = k.charAt(0).toUpperCase() + k.slice(1); // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                    headerRow.appendChild(th); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                table.appendChild(headerRow); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
                data.forEach(entry => { // Wendet die angegebene Verarbeitung auf jedes Element an.
                    const row = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „row“.
                    Object.values(entry).forEach(value => { // Wendet die angegebene Verarbeitung auf jedes Element an.
                        const td = document.createElement('td'); // Speichert den aus „document.createElement('td')“ berechneten Wert in „td“.
                        td.textContent = value; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                        row.appendChild(td); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
                    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                    const tdBtn = document.createElement('td'); // Speichert den aus „document.createElement('td')“ berechneten Wert in „td btn“.
                    const btn = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „btn“.
                    btn.textContent = 'Übernehmen'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                    btn.title = `ActionAnzErwartet (${entry.ActionAnzErwartet}) als Bahnanzahl speichern`; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                    btn.addEventListener('click', async () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
                        if (await applyEntry(entry)) { // Verzweigt abhängig von der Bedingung „await applyEntry(entry)“.
                            row.style.opacity = '0.4'; // Ändert die Darstellung des ausgewählten Elements.
                            btn.disabled = true; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                            showStatusMessage(`Schwimmer ${entry.schwimmerID}: Bahnanzahl auf ${entry.ActionAnzErwartet} gesetzt`); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                        } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
                            showStatusMessage(`Fehler bei Schwimmer ${entry.schwimmerID}`, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                    rowMeta.push({ entry, row, btn }); // Ruft „rowMeta.push“ mit den angegebenen Argumenten auf.
                    tdBtn.appendChild(btn); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
                    row.appendChild(tdBtn); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
                    table.appendChild(row); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

                allBtn.addEventListener('click', async () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
                    allBtn.disabled = true; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
                    const results = await Promise.all(rowMeta.map(m => applyEntry(m.entry).then(ok => ({ ...m, ok })))); // Speichert den aus „await Promise.all(rowMeta.map(m => applyEntry(m.entry).then(ok => ({“ berechneten Wert in „results“.
                    const failed = results.filter(r => !r.ok); // Speichert den aus „results.filter(r => !r.ok)“ berechneten Wert in „failed“.
                    results.filter(r => r.ok).forEach(r => { r.row.style.opacity = '0.4'; r.btn.disabled = true; }); // Ändert die Darstellung des ausgewählten Elements.
                    if (failed.length === 0) { // Verzweigt abhängig von der Bedingung „failed.length === 0“.
                        showStatusMessage(`Alle ${results.length} Schwimmer aktualisiert`); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
                        showStatusMessage(`${results.length - failed.length} aktualisiert, ${failed.length} Fehler`, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
                    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    checkSection.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    const info = document.createElement('span'); // Speichert den aus „document.createElement('span')“ berechneten Wert in „info“.
    info.innerText = "Gibt Schwimmer aus, bei denen die Anzahlen in Actions nicht denen in der Schwimmer-Tabelle entspricht" // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    checkSection.appendChild(info); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    let table = document.createElement('table'); // Speichert den aus „document.createElement('table')“ berechneten Wert in „table“.
    table.id = "checkAnzahlenTable"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    checkSection.appendChild(table); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    checkSection.appendChild(document.createElement('hr')); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    let heading = document.createElement('h2'); // Speichert den aus „document.createElement('h2')“ berechneten Wert in „heading“.
    heading.innerText = "Korrektur-ADD"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    checkSection.appendChild(heading); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    const corrForm = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „corr form“.
    corrForm.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-bottom:12px;'; // Ändert die Darstellung des ausgewählten Elements.

    function labeledInput(labelText, type, value, min) { // Definiert die Funktion „labeledInput“ und ihren Ablauf.
        const wrap = document.createElement('label'); // Speichert den aus „document.createElement('label')“ berechneten Wert in „wrap“.
        wrap.style.cssText = 'display:flex;flex-direction:column;font-size:0.9rem;'; // Ändert die Darstellung des ausgewählten Elements.
        wrap.textContent = labelText; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        const inp = document.createElement('input'); // Speichert den aus „document.createElement('input')“ berechneten Wert in „inp“.
        inp.type = type; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        inp.value = value; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        if (min !== undefined) inp.min = min; // Verzweigt abhängig von der Bedingung „min !== undefined) inp.min = min;“.
        inp.style.cssText = 'width:6em;padding:4px;margin-top:2px;'; // Ändert die Darstellung des ausgewählten Elements.
        wrap.appendChild(inp); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
        return { wrap, inp }; // Gibt { wrap, inp } an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    const { wrap: wNr,   inp: inpNr   } = labeledInput('Schwimmernr.', 'number', '1', '1'); // Erstellt die Eingabe samt Beschriftung und speichert beide Elemente.
    const { wrap: wAnz,  inp: inpAnz  } = labeledInput('Anzahl',       'number', '1'); // Erstellt die Eingabe samt Beschriftung und speichert beide Elemente.
    const { wrap: wBahn, inp: inpBahn } = labeledInput('Bahnnr.',       'number', '1', '0'); // Erstellt die Eingabe samt Beschriftung und speichert beide Elemente.
    const { wrap: wText, inp: inpText } = labeledInput('Kommentar',     'text',   'correction'); // Erstellt die Eingabe samt Beschriftung und speichert beide Elemente.
    inpText.style.cssText = 'width:12em;padding:4px;margin-top:2px;'; // Ändert die Darstellung des ausgewählten Elements.

    const sendBtn = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „send btn“.
    sendBtn.textContent = 'ADD senden'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    sendBtn.style.cssText = 'padding:6px 14px;cursor:pointer;'; // Ändert die Darstellung des ausgewählten Elements.
    sendBtn.addEventListener('click', async () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        const nummer = parseInt(inpNr.value); // Liest eine Ganzzahl für „nummer“ aus der Eingabe.
        const anzahl = parseInt(inpAnz.value); // Liest eine Ganzzahl für „anzahl“ aus der Eingabe.
        const bahnnr = parseInt(inpBahn.value); // Liest eine Ganzzahl für „bahnnr“ aus der Eingabe.
        const kommentar = inpText.value.trim() || 'correction'; // Speichert den aus „inpText.value.trim() || 'correction'“ berechneten Wert in „kommentar“.
        if (isNaN(nummer) || nummer < 1 || isNaN(anzahl) || isNaN(bahnnr)) { // Verzweigt abhängig von der Bedingung „isNaN(nummer) || nummer < 1 || isNaN(anzahl) || isNaN(bahnnr)“.
            showStatusMessage('Ungültige Eingabe', false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
            return; // Gibt den berechneten Wert an den Aufrufer zurück.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        try { // Beginnt den Block, dessen Fehler im folgenden catch-Zweig behandelt werden.
            const response = await fetch('/action', { // Startet die HTTP-Anfrage und speichert die Antwort in „response“.
                method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
                headers: { 'Content-Type': 'application/json' }, // Setzt die HTTP-Header der Anfrage.
                body: JSON.stringify([{ // Übergibt den serialisierten Inhalt im Anfragekörper.
                    kommando: 'ADD', // Setzt das Objektfeld „kommando“ auf den angegebenen Wert ('ADD').
                    parameter: [nummer, anzahl, bahnnr, kommentar], // Übergibt die Parameter der Aktion.
                    timestamp: new Date().toISOString() // Hängt den aktuellen Zeitpunkt als Zeitstempel an.
                }]) // Schließt den mehrzeiligen Ausdruck an dieser Stelle.
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            const result = await response.json(); // Liest die JSON-Antwort aus und speichert sie in „result“.
            const status = result?.results?.[0]?.status ?? '?'; // Speichert den aus „result?.results?.[0]?.status ?? '?'“ berechneten Wert in „status“.
            showStatusMessage(`ADD gesendet — Status: ${status}`, response.ok && status === 'erfolgreich'); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        } catch (err) { // Fängt Fehler ab, die im zugehörigen try-Block auftreten.
            showStatusMessage(`Netzwerkfehler: ${err}`, false); // Ruft „showStatusMessage“ mit den angegebenen Argumenten auf.
        } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    corrForm.appendChild(wNr); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    corrForm.appendChild(wAnz); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    corrForm.appendChild(wBahn); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    corrForm.appendChild(wText); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    corrForm.appendChild(sendBtn); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    checkSection.appendChild(corrForm); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    checkSection.appendChild(document.createElement('hr')); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    heading = document.createElement('h2'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    heading.innerText = "ACTIONS importieren (JSON)"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    checkSection.appendChild(heading); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    // Bereich für die ImportDaten
    const adiv = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „adiv“.
    adiv.id = 'actionsDiv'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    checkSection.appendChild(adiv); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    // Bereich für den Datenimport
    checkSection.appendChild(document.createElement('hr')); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    const input = document.createElement('input'); // Speichert den aus „document.createElement('input')“ berechneten Wert in „input“.
    input.type = 'file'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    input.id = 'jsonInput'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    checkSection.appendChild(input); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    const div = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „div“.
    div.id = 'jsonPreviewContainer'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    checkSection.appendChild(div); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    button = document.createElement('button'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.id = "jsonSend"; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    button.innerText = 'Importieren'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    checkSection.appendChild(button); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    initJSONImport('#jsonInput', '#jsonPreviewContainer', '#jsonSend', { url: '/action'}); // Ruft „initJSONImport“ mit den angegebenen Argumenten auf.

} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function showViewSection() { // Definiert die Funktion „showViewSection“ und ihren Ablauf.
    showSection('view'); // Ruft „showSection“ mit den angegebenen Argumenten auf.
    const section = document.getElementById('view'); // Wählt das benötigte DOM-Element aus und speichert es in „section“.
    section.innerHTML = ''; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.

    const heading = document.createElement('h2'); // Speichert den aus „document.createElement('h2')“ berechneten Wert in „heading“.
    heading.textContent = 'View-Seite'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    section.appendChild(heading); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    // Buttons: View / View2 in neuem Fenster öffnen
    const btnRow = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „btn row“.
    btnRow.style.cssText = 'display: flex; gap: 10px; margin-bottom: 20px;'; // Ändert die Darstellung des ausgewählten Elements.
    const openBtn = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „open btn“.
    openBtn.textContent = 'View2 in neuem Fenster öffnen'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    openBtn.style.cssText = 'font-size: 1rem; padding: 8px 16px; cursor: pointer;'; // Ändert die Darstellung des ausgewählten Elements.
    openBtn.addEventListener('click', () => window.open('/view2', '_blank')); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    const openBtn2 = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „open btn2“.
    openBtn2.textContent = 'View (alt) in neuem Fenster öffnen'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    openBtn2.style.cssText = 'font-size: 1rem; padding: 8px 16px; cursor: pointer;'; // Ändert die Darstellung des ausgewählten Elements.
    openBtn2.addEventListener('click', () => window.open('/view', '_blank')); // Registriert einen Ereignis-Handler für das ausgewählte Element.
    btnRow.appendChild(openBtn); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    btnRow.appendChild(openBtn2); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    section.appendChild(btnRow); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    // Tastenkombinationen – aufgeteilt auf zwei Tabellen nebeneinander
    const shortcuts = [ // Speichert den aus „[“ berechneten Wert in „shortcuts“.
        ['Shift + D', 'CSV-Datei herunterladen'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + B', 'JSON-Backup der Actions herunterladen'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + Z', 'Ein-/zweispaltige Darstellung wechseln'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + G', 'Gruppentabelle ein-/ausblenden'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + N', 'Nachnamen ein-/ausblenden'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + U', 'Anzeige Bahnen ↔ Strecke (Meter)'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + F', 'Footer ein-/ausblenden'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + P', 'Platzierung ausblenden / Nummer fett (nur View2)'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + 1', 'Auto-Intervall –1 Sekunde (nur View2)'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + 2', 'Auto-Intervall +1 Sekunde (nur View2)'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + 3', 'Letzte Bahnen: –1 Zeile (nur View2)'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + 4', 'Letzte Bahnen: +1 Zeile (nur View2)'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Shift + L', 'Shift-Lock (Kürzel ohne Shift-Taste)'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Strg + +', 'Schriftgröße vergrößern'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
        ['Strg + −', 'Schriftgröße verkleinern'], // Definiert einen Eintrag der Tastenkürzel-Hilfe.
    ]; // Schließt den mehrzeiligen Ausdruck an dieser Stelle.

    const cellStyle = 'padding: 5px 10px; border: 1px solid #bbb;'; // Speichert den aus „'padding: 5px 10px; border: 1px solid #bbb;'“ berechneten Wert in „cell style“.
    const thStyle   = cellStyle + 'background: #e8eaf0; font-weight: bold; white-space: nowrap;'; // Speichert den aus „cellStyle + 'background: #e8eaf0; font-weight: bold; white-space: no“ berechneten Wert in „th style“.
    const keyStyle  = cellStyle + 'font-family: monospace; white-space: nowrap;'; // Speichert den aus „cellStyle + 'font-family: monospace; white-space: nowrap;'“ berechneten Wert in „key style“.

    function buildTable(rows) { // Definiert die Funktion „buildTable“ und ihren Ablauf.
        const t = document.createElement('table'); // Speichert den aus „document.createElement('table')“ berechneten Wert in „t“.
        t.style.cssText = 'border-collapse: collapse; margin: 8px;'; // Ändert die Darstellung des ausgewählten Elements.
        const hr = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „hr“.
        ['Tastenkombination', 'Funktion'].forEach(label => { // Wendet die angegebene Verarbeitung auf jedes Element an.
            const th = document.createElement('th'); // Speichert den aus „document.createElement('th')“ berechneten Wert in „th“.
            th.textContent = label; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            th.style.cssText = thStyle; // Ändert die Darstellung des ausgewählten Elements.
            hr.appendChild(th); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        t.appendChild(hr); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
        rows.forEach(([key, desc]) => { // Wendet die angegebene Verarbeitung auf jedes Element an.
            const row = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „row“.
            const tdKey = document.createElement('td'); // Speichert den aus „document.createElement('td')“ berechneten Wert in „td key“.
            tdKey.textContent = key; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            tdKey.style.cssText = keyStyle; // Ändert die Darstellung des ausgewählten Elements.
            const tdDesc = document.createElement('td'); // Speichert den aus „document.createElement('td')“ berechneten Wert in „td desc“.
            tdDesc.textContent = desc; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            tdDesc.style.cssText = cellStyle; // Ändert die Darstellung des ausgewählten Elements.
            row.appendChild(tdKey); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            row.appendChild(tdDesc); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            t.appendChild(row); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        return t; // Gibt t an den Aufrufer zurück.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.

    const half = Math.ceil(shortcuts.length / 2); // Speichert den aus „Math.ceil(shortcuts.length / 2)“ berechneten Wert in „half“.
    const wrapper = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „wrapper“.
    wrapper.style.cssText = 'display: flex; flex-wrap: wrap; gap: 16px; margin-top: 12px;'; // Ändert die Darstellung des ausgewählten Elements.
    wrapper.appendChild(buildTable(shortcuts.slice(0, half))); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    wrapper.appendChild(buildTable(shortcuts.slice(half))); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    section.appendChild(wrapper); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function showQRSection() { // Definiert die Funktion „showQRSection“ und ihren Ablauf.
    showSection('qr'); // Ruft „showSection“ mit den angegebenen Argumenten auf.
    const section = document.getElementById('qr'); // Wählt das benötigte DOM-Element aus und speichert es in „section“.
    section.innerHTML = ''; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.

    const heading = document.createElement('h2'); // Speichert den aus „document.createElement('h2')“ berechneten Wert in „heading“.
    heading.textContent = 'QR-Code'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    section.appendChild(heading); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    // Checkbox + Zahlenfeld für size-Parameter
    const rowSize = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „row size“.
    rowSize.style.cssText = 'display: flex; align-items: center; gap: 10px; margin-bottom: 10px;'; // Ändert die Darstellung des ausgewählten Elements.

    const checkbox = document.createElement('input'); // Speichert den aus „document.createElement('input')“ berechneten Wert in „checkbox“.
    checkbox.type = 'checkbox'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    checkbox.id = 'qrSizeCheck'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.

    const label = document.createElement('label'); // Speichert den aus „document.createElement('label')“ berechneten Wert in „label“.
    label.htmlFor = 'qrSizeCheck'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    label.textContent = 'size-Parameter setzen:'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.

    const input = document.createElement('input'); // Speichert den aus „document.createElement('input')“ berechneten Wert in „input“.
    input.type = 'number'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    input.id = 'qrSizeInput'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    input.value = '5'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    input.min = '1'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    input.max = '20'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    input.style.cssText = 'width: 4em; padding: 4px;'; // Ändert die Darstellung des ausgewählten Elements.
    input.disabled = true; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.

    checkbox.addEventListener('change', () => { input.disabled = !checkbox.checked; }); // Registriert einen Ereignis-Handler für das ausgewählte Element.

    rowSize.appendChild(checkbox); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    rowSize.appendChild(label); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    rowSize.appendChild(input); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    section.appendChild(rowSize); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    // Checkbox für dbgfkt-Parameter
    const rowDbg = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „row dbg“.
    rowDbg.style.cssText = 'display: flex; align-items: center; gap: 10px; margin-bottom: 16px;'; // Ändert die Darstellung des ausgewählten Elements.

    const checkboxDbg = document.createElement('input'); // Speichert den aus „document.createElement('input')“ berechneten Wert in „checkbox dbg“.
    checkboxDbg.type = 'checkbox'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    checkboxDbg.id = 'qrDbgCheck'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.

    const labelDbg = document.createElement('label'); // Speichert den aus „document.createElement('label')“ berechneten Wert in „label dbg“.
    labelDbg.htmlFor = 'qrDbgCheck'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    labelDbg.textContent = 'Debug-Funktion aktivieren (dbgfkt=true)'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.

    rowDbg.appendChild(checkboxDbg); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    rowDbg.appendChild(labelDbg); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
    section.appendChild(rowDbg); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    const btn = document.createElement('button'); // Speichert den aus „document.createElement('button')“ berechneten Wert in „btn“.
    btn.textContent = 'QR-Code öffnen'; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    btn.style.cssText = 'font-size: 1rem; padding: 8px 16px; cursor: pointer;'; // Ändert die Darstellung des ausgewählten Elements.
    btn.addEventListener('click', () => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
        const params = new URLSearchParams(); // Speichert den aus „new URLSearchParams()“ berechneten Wert in „params“.
        if (checkbox.checked && input.value) params.set('size', input.value); // Verzweigt abhängig von der Bedingung „checkbox.checked && input.value) params.set('size', input.value);“.
        if (checkboxDbg.checked) params.set('dbgfkt', 'true'); // Verzweigt abhängig von der Bedingung „checkboxDbg.checked) params.set('dbgfkt', 'true');“.
        const query = params.toString(); // Speichert den aus „params.toString()“ berechneten Wert in „query“.
        fetch('/api/ips') // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
            .then(r => r.json()) // Liest die Nutzdaten aus der HTTP-Antwort.
            .then(ips => { // Ruft „.then“ mit den angegebenen Argumenten auf.
                const host = (ips && ips.length > 0) ? ips[0] : window.location.hostname; // Speichert den aus „(ips && ips.length > 0) ? ips[0] : window.location.hostname“ berechneten Wert in „host“.
                const port = window.location.port ? ':' + window.location.port : ''; // Speichert den aus „window.location.port ? ':' + window.location.port : ''“ berechneten Wert in „port“.
                const base = window.location.protocol + '//' + host + port; // Speichert den aus „window.location.protocol + '//' + host + port“ berechneten Wert in „base“.
                const url = base + '/v2' + (query ? '?' + query : ''); // Speichert den aus „base + '/v2' + (query ? '?' + query : '')“ berechneten Wert in „url“.
                window.open('/show_qr?ip=' + encodeURIComponent(url), '_blank'); // Ruft „window.open“ mit den angegebenen Argumenten auf.
            }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    section.appendChild(btn); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function fetchAndFillTable(sectionId, tableId, actionName, titleName) { // Definiert die Funktion „fetchAndFillTable“ und ihren Ablauf.
    if (sectionId) showSection(sectionId); // Verzweigt abhängig von der Bedingung „sectionId) showSection(sectionId);“.
    fetch('/admin', { // Startet eine HTTP-Anfrage an den angegebenen Endpunkt.
        method: 'POST', // Legt die HTTP-Methode der Anfrage fest.
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, // Setzt die HTTP-Header der Anfrage.
        body: new URLSearchParams({ action: actionName }) // Übergibt den serialisierten Inhalt im Anfragekörper.
    }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        .then(response => response.json()) // Liest die Nutzdaten aus der HTTP-Antwort.
        .then(data => { // Ruft „.then“ mit den angegebenen Argumenten auf.
            console.log(`${titleName}-Table füllen, data.length`, data.length); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.

            if (sectionId) { // Verzweigt abhängig von der Bedingung „sectionId“.
                const sectionTitle = document.querySelector(`#${sectionId} h2`); // Wählt das benötigte DOM-Element aus und speichert es in „section title“.
                sectionTitle.textContent = `${titleName} (${data.length})`; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            const table = document.getElementById(tableId); // Wählt das benötigte DOM-Element aus und speichert es in „table“.
            table.innerHTML = ''; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.

            if (data.length > 0) { // Verzweigt abhängig von der Bedingung „data.length > 0“.
                const headerRow = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „header row“.
                Object.keys(data[0]).forEach(key => { // Wendet die angegebene Verarbeitung auf jedes Element an.
                    const th = document.createElement('th'); // Speichert den aus „document.createElement('th')“ berechneten Wert in „th“.
                    th.textContent = key.charAt(0).toUpperCase() + key.slice(1); // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                    headerRow.appendChild(th); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                table.appendChild(headerRow); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

                data.forEach(entry => { // Wendet die angegebene Verarbeitung auf jedes Element an.
                    const row = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „row“.
                    Object.values(entry).forEach(value => { // Wendet die angegebene Verarbeitung auf jedes Element an.
                        const td = document.createElement('td'); // Speichert den aus „document.createElement('td')“ berechneten Wert in „td“.
                        td.classList.add('truncated'); // Ruft „td.classList.add“ mit den angegebenen Argumenten auf.
                        td.textContent = value; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                        row.appendChild(td); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
                    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
                    table.appendChild(row); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
                }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
            } else { //Data length == 0 - leere Rückgabe
                const headerRow = document.createElement('tr'); // Speichert den aus „document.createElement('tr')“ berechneten Wert in „header row“.
                const th = document.createElement('th'); // Speichert den aus „document.createElement('th')“ berechneten Wert in „th“.
                th.textContent = "Leere Tabelle" // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
                headerRow.appendChild(th); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
                table.appendChild(headerRow); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.
            } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        }) // Schließt den zuvor geöffneten Block beziehungsweise Callback.
        .catch(error => { // Ruft „.catch“ mit den angegebenen Argumenten auf.
            console.error(`Fehler beim Abrufen der ${titleName}-Daten:`, error); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function downloadCSV(data, customHeaders = null) { // Definiert die Funktion „downloadCSV“ und ihren Ablauf.
    if (!data.length) return; // Verzweigt abhängig von der Bedingung „!data.length) return;“.

    const headers = customHeaders || Object.keys(data[0]); // Speichert den aus „customHeaders || Object.keys(data[0])“ berechneten Wert in „headers“.
    const csvRows = [ // Speichert den aus „[“ berechneten Wert in „csv rows“.
        headers.join(','), // Kopfzeile
        ...data.map(obj => // Wandelt jedes Element der Sammlung in einen neuen Ergebniswert um.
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

//Navigationsleiste initialisieren
initNav();
// Admin-Menü (hambuger-Menü-links) initialisieren
initAdminMenu();
// Create User bekannt machen
window.createUser = createUser;

document.addEventListener("DOMContentLoaded", () => showSection("adduser"));
