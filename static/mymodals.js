let regexp = /^\d\d\d$/; // regular Expression um die SchwimmerNummern zu prüfen

export function initStatusMessage() { // Definiert die Funktion „initStatusMessage“ und ihren Ablauf.
    // erst die CSS-Styles
    const style = document.createElement('style'); // Speichert den aus „document.createElement('style')“ berechneten Wert in „style“.
    style.textContent = ``; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    // document.head.appendChild(style);

    // dann die HTML-Zeilen
    const modalHTML = `
    <div id="statusMessage" style="display:none; position:fixed; top:0px; left:50%; transform:translateX(-50%);
padding: 0em 0.5em 0.2em; color:white; border-radius:5px; opacity: 0.9; z-index:1000;"></div>
    `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.
    const wrapper = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „wrapper“.
    wrapper.innerHTML = modalHTML; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    document.body.insertBefore(wrapper.firstElementChild, document.body.firstChild); // Ruft „document.body.insertBefore“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.


export function initMyModal() { // Definiert die Funktion „initMyModal“ und ihren Ablauf.
    // erst die CSS-Styles
    const style = document.createElement('style'); // Speichert den aus „document.createElement('style')“ berechneten Wert in „style“.
    style.textContent = `
    .mymodal {
        display: none;
        position: fixed;
        z-index: 1;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
    }
    .mymodal-content {
        background-color: white;
        padding: 20px;
        border-radius: 10px;
        position: relative;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 300px;
    }

    .mymodal-content button:disabled {
        background-color: grey;
    }
    `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.
    document.head.appendChild(style); // Fügt das Element an der angegebenen Stelle in den DOM-Baum ein.

    // dann die HTML-Zeilen
    const modalHTML = `
    <div id="myModal" class="mymodal">
        <div id="modalContent" class="mymodal-content" style="text-align: center;">
        </div>
    </div>
    `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.
    const wrapper = document.createElement('div'); // Speichert den aus „document.createElement('div')“ berechneten Wert in „wrapper“.
    wrapper.innerHTML = modalHTML; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    document.body.insertBefore(wrapper.firstElementChild, document.body.firstChild); // Ruft „document.body.insertBefore“ mit den angegebenen Argumenten auf.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

export function showStatusMessage(text, isSuccess = true, duration = 3000) { // Definiert die Funktion „showStatusMessage“ und ihren Ablauf.
    const msg = document.getElementById("statusMessage"); // Wählt das benötigte DOM-Element aus und speichert es in „msg“.
    msg.zIndex = '1000'; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    msg.textContent = text; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
    msg.style.backgroundColor = isSuccess ? "#4CAF50" : "#f44336"; // Ändert die Darstellung des ausgewählten Elements.
    msg.style.display = "block"; // Ändert die Darstellung des ausgewählten Elements.

    setTimeout(() => { // Ruft „setTimeout“ mit den angegebenen Argumenten auf.
        msg.style.display = "none"; // Ändert die Darstellung des ausgewählten Elements.
    }, duration); // Setzt den mehrzeiligen Ausdruck fort: „}, duration);“.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.


// Funktion um das Modal anzuzeigen und die Nummer zu erfragen
export function schwimmerNummerErfragen(length = 3) { // Definiert die Funktion „schwimmerNummerErfragen“ und ihren Ablauf.
    if (length<=0) { // Verzweigt abhängig von der Bedingung „length<=0“.
        regexp = new RegExp('^\\d+$'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        regexp = new RegExp('^' + '\\d'.repeat(length) + '$'); // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    console.log("Regexp", regexp); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.
    return new Promise(resolve => { // Gibt new Promise(resolve => { an den Aufrufer zurück.
        const innerHTML = `
            <h2 style="color: black;">Schwimmer Nummer:</h2>
            <input type="number" id="nummer" name="nummer" placeholder="${'x'.repeat(length>=0?length:0)}" maxlength="3"
                   style="font-size: 3em; text-align: center; width: 100%; box-sizing: border-box; margin-bottom: 16px; display: block;">
            <div style="display: flex; gap: 8px; justify-content: center;">
                <button id="closeBtn">Schließen</button>
                <button id="confirmBtn">Bestätigen</button>
            </div>
        `; // Beendet die Zuweisung des zuvor aufgebauten Template-Strings.
        document.getElementById('modalContent').innerHTML = innerHTML; // Aktualisiert den Inhalt des ausgewählten DOM-Elements.
        const modal = document.getElementById('myModal'); // Wählt das benötigte DOM-Element aus und speichert es in „modal“.
        const input = document.getElementById("nummer"); // Wählt das benötigte DOM-Element aus und speichert es in „input“.
        const confirmBtn = document.getElementById("confirmBtn"); // Wählt das benötigte DOM-Element aus und speichert es in „confirm btn“.
        confirmBtn.disabled = true; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        const closeBtn = document.getElementById("closeBtn"); // Wählt das benötigte DOM-Element aus und speichert es in „close btn“.

        input.value = ""; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
        modal.style.display = 'block'; // Ändert die Darstellung des ausgewählten Elements.
        input.focus(); // Ruft „input.focus“ mit den angegebenen Argumenten auf.

        input.addEventListener('input', checkNummerInput); // Registriert einen Ereignis-Handler für das ausgewählte Element.
        checkNummerInput(); // Ruft „checkNummerInput“ mit den angegebenen Argumenten auf.

        confirmBtn.onclick = () => { // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            const nummer = input.value.trim(); // Speichert den aus „input.value.trim()“ berechneten Wert in „nummer“.
            closeModal(); // Ruft „closeModal“ mit den angegebenen Argumenten auf.
            resolve(nummer); // Ruft „resolve“ mit den angegebenen Argumenten auf.
        }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        closeBtn.onclick = () => { // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
            closeModal(); // Ruft „closeModal“ mit den angegebenen Argumenten auf.
            resolve(null); // oder leerer String
        }; // Schließt den zuvor geöffneten Block beziehungsweise Callback.

        input.addEventListener('keydown', (e) => { // Registriert einen Ereignis-Handler für das ausgewählte Element.
            if (e.key === 'Enter') confirmBtn.click(); // Verzweigt abhängig von der Bedingung „e.key === 'Enter') confirmBtn.click();“.
        }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
    }); // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.


// Funktion zum Schließen des Modals
function closeModal() { // Definiert die Funktion „closeModal“ und ihren Ablauf.
    document.getElementById('myModal').style.display = 'none'; // Ändert die Darstellung des ausgewählten Elements.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function isNummerInputValid(value) { // Definiert die Funktion „isNummerInputValid“ und ihren Ablauf.
    console.log("Regexp in isNummerInputValid", regexp, "test", value.trim(), "is", regexp.test(value.trim())); // Gibt den angegebenen Diagnosehinweis in der Konsole aus.

    // Regulärer Ausdruck:
    // ^         → Anfang des Strings
    // \d+       → mindestens eine Ziffer
    // (,\d+)*   → optional beliebig viele Gruppen aus Komma gefolgt von mindestens einer Ziffer
    // $         → Ende des Strings
    return regexp.test(value.trim()); // Gibt regexp.test(value.trim()) an den Aufrufer zurück.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.

function checkNummerInput() { // Definiert die Funktion „checkNummerInput“ und ihren Ablauf.
    const input = document.getElementById("nummer"); // Wählt das benötigte DOM-Element aus und speichert es in „input“.
    const confirmBtn = document.getElementById("confirmBtn"); // Wählt das benötigte DOM-Element aus und speichert es in „confirm btn“.
    if (isNummerInputValid(input.value)) { // Verzweigt abhängig von der Bedingung „isNummerInputValid(input.value)“.
        input.style.backgroundColor = ""; // gültig
        confirmBtn.disabled = false; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    } else { // Führt den Alternativzweig aus, wenn die vorherigen Bedingungen nicht zutreffen.
        input.style.backgroundColor = "#fdd"; // ungültig (rot)
        confirmBtn.disabled = true; // Aktualisiert den Zustand der angegebenen Variablen oder Eigenschaft.
    } // Schließt den zuvor geöffneten Block beziehungsweise Callback.
} // Schließt den zuvor geöffneten Block beziehungsweise Callback.


initMyModal(); // Ruft „initMyModal“ mit den angegebenen Argumenten auf.
initStatusMessage(); // Ruft „initStatusMessage“ mit den angegebenen Argumenten auf.