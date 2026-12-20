# 24h-Schwimmen

Erfassung von geleisteten Bahnen bei einem 24 Stunden schwimmen

## Szenario

Bei einem 24 Stundenschwimmen sollen digital die geleisteten Bahnen verschiedener Schwimmer innerhalb dieser 24 Stunden auf digitalen Endgeräten erfasst und auf einem zentralen Server gesammelt werden.
Dabei soll die Bedienung möglichst intuitiv sein und die Datensicherheit besonders hoch, so dass selbst bei einem Ausfall des Servers oder eines Endgerätes die Informationen auf mehreren Stellen verteilt gespeichert sind.
Die Erfassung soll auf möglichst vielen verschiedenen Endgeräten möglich sein (verschiedene Bildschirmgrößen, responsive Design)

## Quick-Start

Es gibt zwei Betriebsarten mit identischer Oberfläche:

| Betriebsart | Geeignet für |
|---|---|
| **PHP/MySQL auf einem Webserver (empfohlen)** | Betrieb über das Internet – die Erfassungsgeräte nutzen mobiles Internet oder ein beliebiges WLAN |
| Python/SQLite lokal (Windows-Exe oder Source) | Veranstaltungen ohne Internetzugang mit eigenem WLAN und einem Laptop als Server |

### Apache/PHP/MySQL (empfohlen)

Die PHP/MySQL-Variante im Verzeichnis `php/` ist die aktuell favorisierte Betriebsart. Da mobiles Internet inzwischen an nahezu jedem Veranstaltungsort zuverlässig verfügbar ist, entfallen damit eigenes WLAN, ein Server-Laptop vor Ort und die Netzwerkeinrichtung. Die Erfassungsgeräte rufen einfach die Internetadresse auf. Ein üblicher Webspace (Shared Hosting mit PHP und MySQL/MariaDB) reicht aus.

Voraussetzungen: Apache mit `mod_rewrite`, PHP und MySQL/MariaDB.

* Hochladen: `config.json`, `php/` (inkl. `.htaccess`), `static/` sowie aus `flask_templates/` die Dateien `main_v2.js`, `main_v3.js`, `view.js`, `view2.js`. Die Domain muss auf `php/` zeigen (Web-Root), damit `config.json` und `data/` nicht öffentlich erreichbar sind
* PHP benötigt Schreibrecht im Projektverzeichnis (für den Ordner `data/` mit dem Log) und auf `config.json` (Konfiguration über den Admin-Bereich)
* Beim Upload per FTP den **Binärmodus** verwenden und prüfen, ob alle Dateien vollständig angekommen sind (insbesondere `static/webfonts/` – fehlen diese, werden die Icons, z.B. Logout und Besen, nicht angezeigt)
* Datenbank beim Hoster anlegen, Zugangsdaten in der `config.json` eintragen und die Seite aufrufen – die Tabellen und der Benutzer ``admin`` mit dem Passwort ``swim24`` werden automatisch angelegt

Details zur Einrichtung, Konfiguration und den Unterschieden zur Python-Version: [`php/README.md`](php/README.md)

### Windows (lokal, ohne Internet)

* Release als ZIP-Datei auf einem Windows-System herunterladen, entpacken und die Exe-Datei ausführen
* Der Browser sollte automatisch starten - einloggen mit ``admin`` und ``swim24``
* unten links auf die Admin-Oberfläche wechseln und im Bereich Schwimmer einige Schwimmer aus dem Ordner testfiles importieren
* Benutzer anlegen
* Zur *normalen* Webseite wechseln und ausprobieren (wieder unten links)

### Linux bzw. Source (Python/SQLite, lokal)

* Repository clonen.
* Dann mit ``pip install -r requirements.txt`` die benötigten Pakete installieren und
* die Datei ``wsgiserverwin.py`` ausführen.
* Dies startet einen Web-Server auf dem Port 8080, der in der Regel unter ``http://localhost:8080`` mit dem Browser zu erreichen ist.

Eine Basisdatenbank mit dem Benutzer ``admin`` und dem Passwort ``swim24`` wird automatisch angelegt.

## Normale Verwendung und Test

### 1. Konfiguration einrichten

Vor dem ersten Live-Einsatz die `config.json` anpassen (Details: [Konfiguration](#konfiguration-configjson)):

* **`startzeit`** — Startzeit des Wettkampfs als UTC-ISO-Timestamp. **Wichtig:** Der Wert muss in UTC angegeben werden. Ein Wettkampfstart um 9:00 Uhr Ortszeit (MESZ = UTC+2) wird als `"2025-06-21T07:00:00Z"` eingetragen.
* **`laenge_bahn_m`** — Bahnlänge in Metern prüfen (Standard: `100`). Dieser Wert beeinflusst die gesamte Streckenberechnung und den CSV-Export.
* **`flask_secret_key`** — Vor dem Live-Betrieb auf einen langen, zufälligen Wert ändern.

Änderungen werden erst nach einem Neustart des Servers wirksam.

### 2. Benutzer anlegen

Für jeden Bahnbetreuer wird ein eigener Benutzer-Account benötigt. Dies kann im Admin-Bereich manuell oder per CSV-Datei erfolgen (siehe [Benutzer-Import](#benutzer-import-csv)).

Das Standard-Passwort des `admin`-Benutzers (`swim24`) sollte vor dem Live-Betrieb geändert werden (Admin-Bereich → **Benutzer** → Benutzer `admin` auswählen → Passwort ändern).

### 3. Schwimmer importieren

Im Admin-Bereich unter **Schwimmer → CSV-Import** die Schwimmerdaten laden (siehe [Schwimmer-Import](#schwimmer-import-csv)).

### 4. Netzwerk einrichten

**PHP/MySQL im Internet:** Es ist keine Netzwerkeinrichtung nötig. Die Erfassungsgeräte brauchen nur Internetzugang (mobiles Internet oder ein beliebiges WLAN). Vor dem Wettkampf sollte der Empfang am Beckenrand geprüft werden – kurze Aussetzer sind unkritisch, weil gezählte Bahnen im Gerät zwischengespeichert und später gesendet werden.

**Python/SQLite lokal:** Alle Erfassungsgeräte müssen im selben Netzwerk wie der Server erreichbar sein:

* IP-Adresse des Servers ermitteln (unter Windows: `ipconfig` in der Eingabeaufforderung)
* Unter Windows ggf. Port 8080 in der Firewall freigeben (Details: [Windows-Firewall](#windows-firewall))
* WLAN-Zugangspunkt bereitstellen, dem alle Tablets und Smartphones beitreten können

### 5. Clients anmelden (QR-Code)

Im Admin-Bereich gibt es die Schaltfläche **QR-Code anzeigen**, die die Seite `/show_qr` öffnet. Der dort gezeigte QR-Code enthält die Serveradresse. Jedes Erfassungsgerät scannt diesen Code, öffnet die Webseite und meldet sich mit den zuvor angelegten Zugangsdaten an.

### 6. Test vor dem Wettkampf

Um die Erfassung ohne echte Schwimmer zu testen, gibt es eine automatische Klick-Simulation:

1. Erfassungsseite mit dem URL-Parameter `?dbgfkt=true` laden:

   ```text
   http://<server>:8080/v3?dbgfkt=true
   ```

2. Auf die Überschrift **24h-Schwimmen** klicken — die Seite beginnt dann, Bahnen automatisch zu registrieren und an den Server zu senden.
3. Auf der View-Seite (`/view` oder `/view2`) lässt sich beobachten, wie die Bahnzähler hochlaufen.

Zum Beenden die Überschrift erneut anklicken oder die Seite neu laden.

### 7. Nach dem Test: Zurück in den Ausgangszustand

Um nach einem Testlauf oder vor einem neuen Event mit einem leeren Datenbestand zu starten:

> **Wichtig:** Es genügt nicht, nur die Tabelle `actions` zu leeren. Die Bahnzahlen stehen in der Tabelle `schwimmer` (`bahnanzahl`, `strecke`) und blieben sonst erhalten – Ansichten zeigen dann alte Summen und die Checks-Seite meldet Abweichungen.

**Am einfachsten:** Admin-Bereich → Menü (☰) → **Für neues Event zurücksetzen**. Dort wählt man, ob die Schwimmer gelöscht oder nur ihre Bahnzahlen auf 0 gesetzt werden und ob Clients gelöscht werden. Alles läuft in einer Transaktion, Benutzer bleiben erhalten. Zur Bestätigung muss `ZURÜCKSETZEN` eingegeben werden. Die Hinweise unten zur Sicherung, zur `startzeit` und zu den Erfassungsgeräten gelten trotzdem.

**PHP/MySQL von Hand** (z. B. über phpMyAdmin im Backend des Hosters):

1. Sichern: Admin-Bereich → SQL-Backup sowie [CSV-Export](#csv-export-der-schwimmerdaten-empfohlen).
2. Tabellen in dieser Reihenfolge leeren (wegen der Fremdschlüssel; `TRUNCATE` funktioniert daher nicht):

   ```sql
   DELETE FROM actions;
   -- neue Teilnehmer (danach CSV-Import):
   DELETE FROM schwimmer;
   -- ODER dieselben Teilnehmer behalten, nur Zählstände zurücksetzen:
   -- UPDATE schwimmer SET bahnanzahl = 0, strecke = 0, auf_bahn = 0, aktiv = 0;
   DELETE FROM clients;   -- optional, Benutzer bleiben erhalten
   ```

3. `startzeit` in der Konfiguration auf das neue Event setzen (Admin-Bereich → **Konfiguration**).
4. Optional die Logdatei `data/serverlog_php.log` löschen.
5. Erfassungsgeräte wie in Schritt 6 der lokalen Variante behandeln (siehe unten).

**Python/SQLite lokal:**

1. Server beenden.
2. Die Datei `data.sqlite` löschen (oder umbenennen, falls man die Testdaten später noch braucht).
3. Server neu starten — eine leere Datenbank mit dem Standard-`admin`-Benutzer wird automatisch angelegt.
4. Schwimmer erneut importieren (Admin-Bereich → **Schwimmer → CSV-Import**).
5. Benutzer erneut importieren oder anlegen (Admin-Bereich → **Benutzer**).
6. Erfassungsgeräte: Vor dem Zurücksetzen sicherstellen, dass alle Geräte ihre Bahnen gesendet haben (keine ausstehenden Klicks, Senden-Zähler 0). Noch nicht gesendete Aktionen bleiben bis zu 24 Stunden im `localStorage` des Browsers erhalten – auch über Neuladen und Abmelden hinweg – und würden nach dem Zurücksetzen erneut übertragen und neu gezählt. Im Zweifel die Website-Daten im Browser des Geräts löschen. Danach die Seite neu laden, damit die Schwimmerliste neu vom Server geholt wird.

Optional: Die Logdatei `data/serverlog.log` löschen, damit das Log beim Live-Betrieb sauber beginnt.

## Bedienung der Erfassungsseite (v3)

Die Erfassungsseite unter `/v3` ist der aktuelle Standard und für den Einsatz auf Tablets und Smartphones optimiert. Die ältere Oberfläche `/v2` ist weiterhin erreichbar, wird aber nicht mehr weiterentwickelt.

### Bahnauswahl

In der Kopfzeile befinden sich runde Toggle-Buttons mit den Zahlen 1 bis `max_bahnen` (konfigurierbar, Standard: 4). Ein Tipp auf einen Button wählt die entsprechende Bahn aus (weißer Hintergrund = aktiv), ein erneuter Tipp hebt die Auswahl auf. Es können mehrere Bahnen gleichzeitig betreut werden. Nach dem Einloggen ist Bahn 1 standardmäßig ausgewählt.

Ist kein Button aktiv, werden keine Schwimmerkarten angezeigt.

### Fremdbahnen entfernen (Besen-Symbol 🧹)

Sobald Schwimmer von anderen Bahnen in der Ansicht sichtbar sind (hellblauer Hintergrund), erscheint rechts neben den Bahnbuttons ein Besen-Symbol. Ein Tipp darauf entfernt alle Schwimmerkarten von Fremdbahnen sofort aus der lokalen Ansicht.

### Automatisches Aufräumen inaktiver Schwimmer (`fade_time_s`)

Ist `fade_time_s` in der `config.json` auf einen Wert größer 0 gesetzt, werden Schwimmerkarten nach dieser Anzahl Sekunden ohne Interaktion automatisch ausgegraut und auf Bahn 0 verschoben. Das Besen-Symbol erscheint daraufhin automatisch. Ein Tipp auf den Besen entfernt alle ausgegrautem Karten aus der Ansicht.

Ein Klick auf eine ausgegrautem Karte (Timer-Start) reaktiviert sie: der Inaktivitätszähler wird zurückgesetzt und die Karte erscheint beim nächsten Zählen wieder normal.

### Bahn zählen (Timer)

Ein Tipp auf eine Schwimmerkarte startet einen Timer (Standard: 5 Sekunden, einstellbar über `v3_timer_dauer_ms`). Die Karte färbt sich blau. Nach Ablauf landet die Aktion in der Warteschlange — der eigentliche Sendevorgang erfolgt dann gebündelt im konfigurierbaren Intervall (`v3_sende_intervall_ms`, Standard: 30 Sekunden). Durch erneutes Antippen innerhalb der Timer-Zeit wird der Klick abgebrochen — die Karte wird wieder normal dargestellt, ohne dass eine Bahn gezählt wurde.

### Senden-Button (optional)

Ist `v3_senden_btn` in der Konfiguration aktiviert, erscheint oben rechts neben dem ⓘ-Button ein grüner **Senden**-Button mit einem Zähler für ausstehende Kachelklicks. Ein Tipp darauf feuert alle laufenden Timer sofort ab und überträgt die Actions unmittelbar an den Server — ohne auf den automatischen Timer zu warten.

### Schwimmer hinzufügen

Der **+**-Button oben links öffnet einen Dialog zur Eingabe einer Schwimmernummer. Der Schwimmer erscheint danach in der Kachelansicht.

### Kontextmenü

Ein langer Druck (Touch) oder Rechtsklick auf eine Schwimmerkarte öffnet ein Kontextmenü:

| Option | Funktion |
| --- | --- |
| Runde abziehen | Zieht eine bereits gezählte Bahn wieder ab |
| Bahnanzahl zurücksetzen | Setzt die Bahnanzahl auf 0 (Timer läuft 5 s, während dieser Zeit abbrechbar) |
| Schwimmer\*innen entfernen | Setzt den Schwimmer auf inaktiv (verschwindet aus der Ansicht) |

### Backup-Download

Unten links neben dem ⚙️-Admin-Button befindet sich ein Download-Symbol. Darüber kann jederzeit ein JSON-Backup aller seit dem Login empfangenen Aktionen heruntergeladen werden. Dieses Backup kann im Admin-Bereich unter **Aktionen → JSON-Import** wieder eingespielt werden (siehe auch [Notizen für Notfall-Recovery](#notizen-für-notfall-recovery)).

### Datenpersistenz: localStorage und Session

#### Automatische Zwischenspeicherung (localStorage)

Alle noch nicht erfolgreich an den Server übertragenen Aktionen werden automatisch im `localStorage` des Browsers gesichert. Wird die Seite unbeabsichtigt neu geladen — z. B. durch Verbindungsverlust, versehentlichen Refresh oder Browser-Absturz — stellt die Seite beim nächsten Start diese Aktionen automatisch wieder her und versucht, sie sofort zu übertragen. Eine kurze Statusmeldung (`"X ungesendete Aktion(en) aus lokalem Speicher geladen"`) erscheint, wenn Daten wiederhergestellt wurden.

Zusätzlich wird die aktuell gewählte Bahnauswahl mitgespeichert, so dass nach einem Reload dieselben Bahnen wieder aktiv sind.

Der lokale Zustand verfällt nach **24 Stunden** (gleiche Dauer wie die Session, Konstante `LS_TTL_MS` in `static/main_v3.js`). Ältere Einträge werden beim nächsten Seitenstart automatisch verworfen.

#### Implementierungshinweis (für Entwickler)

Die Persistenzlogik ist in zwei Funktionen in `flask_templates/main_v3.js` gebündelt:

* `saveState()` — serialisiert alle noch nicht übertragenen Actions und `verwaltete_bahnen` als JSON in `localStorage`. Wird aufgerufen, sobald neue Aktionen anfallen (`updateFormIsDirty(true)`), nach erfolgreicher Übertragung (zum Leeren des gespeicherten Zustands) sowie bei jeder Änderung der Bahnauswahl (`toggleBahn()`).
* `restoreState()` — liest den gespeicherten Zustand beim Seitenstart, prüft den Timestamp gegen die TTL, fügt gefundene Actions in das `actions`-Array ein und stellt die Bahnauswahl wieder her. Wird direkt nach `initBahnButtons()` aufgerufen, bevor der erste Server-Request (`fetchSchwimmer()`) startet.

#### Session-Dauer

Standardmäßig bleibt ein eingeloggter Benutzer **24 Stunden** angemeldet, auch wenn der Browser zwischenzeitlich geschlossen wurde. Die Dauer ist über den Konfigurationsparameter `session_lifetime_h` (in `config.json` oder über den Admin-Bereich → **Konfiguration**) einstellbar.

> **Einschränkung:** Der `localStorage` ist browser- und gerätespezifisch. Wechselt man das Gerät oder den Browser, ist kein lokaler Zustand vorhanden — in diesem Fall hilft der [Backup-Download](#backup-download) als manuelle Sicherung.

## Wichtiges für den Live-Betrieb

* Bei Betrieb im Internet (PHP/MySQL): Vor der Veranstaltung prüfen, ob alle Dateien vollständig hochgeladen sind und die Anmeldung auf den Erfassungsgeräten funktioniert. Den Log-Viewer (`/tail.php`, nur für Admins) im Blick behalten
* Bei lokalem Betrieb: Der Rechner auf dem der Server läuft, sollte angepasste Energiesparmodi haben, d.h. nicht in den Standby-Wechseln und auch die Festplatte soll nicht abgeschaltet werden. Dazu z.B. unter Windows ``Energiesparplaneinstellungen ändern`` -> ``Erweiterte Einstellungen ändern`` und dort enstprechende Einstellungen vornehmen
* Um in Excel die CSV-Daten zu importieren, erstellt man eine leere Tabelle, wechselt dann in das Menü Daten und dort gibt es einen Reiter Text/CSV-Importieren. Hier kann man auch die Codierung einstellen. In der Regel arbeitet der Server nur mit UTF-8 Daten

## Konfiguration (config.json)

Die Datei `config.json` im Projektverzeichnis enthält alle serverseitigen Einstellungen:

| Schlüssel | Beispielwert | Beschreibung |
| --- | --- | --- |
| `flask_secret_key` | `"Lang&Umständlich"` | Geheimer Schlüssel für Flask-Sessions – vor dem Live-Betrieb ändern |
| `default_admin_pass` | `"swim24"` | Initiales Passwort für den Admin-Benutzer |
| `laenge_schwimmerNr_digits` | `3` | Anzahl Stellen der Schwimmernummer (z. B. 3 → 001–999) |
| `laenge_bahn_m` | `100` | Länge einer Bahn in Metern (für Streckenberechnung) |
| `fade_time_s` | `600` | Sekunden ohne Interaktion, nach denen eine Schwimmerkarte ausgegraut und auf Bahn 0 verschoben wird (v3) bzw. blass dargestellt und beim nächsten Senden entfernt wird (v2). `0` deaktiviert das Feature. |
| `mobile_cards_col` | `2` | **Nur v2-Oberfläche**: Anzahl Schwimmerkarten pro Zeile auf kleinen Bildschirmen (≤ 600 px Breite). |
| `view2_page_interval_s` | `10` | **View2-Seite** (`/view2`): Sekunden pro Seite bei aktiviertem Auto-Weiterblättern (Shift-Lock-Modus). |
| `startzeit` | `"2025-06-14T08:00:00Z"` | **View- und View2-Seite**: Startzeitpunkt des Schwimmens als UTC-ISO-Timestamp. Legt den Beginn der Spezialzeiten (Tag1, Geisterstunde, Gute Nacht, Frühaufsteher, Tag2) fest. |
| `swimmer_list_update_interval_s` | `600` | **View- und View2-Seite**: Intervall in Sekunden, in dem die Schwimmerliste neu vom Server abgefragt wird. Stellt sicher, dass während des Wettkampfs neu angelegte Schwimmer automatisch in der Anzeige erscheinen, ohne manuellen Reload. `0` deaktiviert das automatische Neuladen; ein manuelles Laden der Schwimmerliste ist jederzeit per `Shift+S` möglich. |
| `max_bahnen` | `4` | **Erfassungsseite v3** (`/v3`): Anzahl der Bahnen, die auf der Erfassungsseite als runde Toggle-Buttons angezeigt werden (Buttons 1 bis `max_bahnen`). |
| `v3_timer_dauer_ms` | `5000` | **Erfassungsseite v3**: Wartezeit in Millisekunden nach einem Kachelklick, bevor die Aktion in die Warteschlange eingereiht wird. In dieser Zeit kann der Klick durch einen zweiten Klick auf dieselbe Kachel rückgängig gemacht werden. |
| `v3_sende_intervall_ms` | `30000` | **Erfassungsseite v3**: Intervall in Millisekunden, in dem alle ausstehenden Aktionen gebündelt an den Server übertragen werden. Aktionen landen zunächst in einer Warteschlange (nach Ablauf von `v3_timer_dauer_ms`) und werden erst in diesem Rhythmus gesendet. |
| `v3_senden_btn` | `0` | **Erfassungsseite v3**: `1` = Senden-Button oben rechts einblenden. Der Button überträgt alle ausstehenden Kachelklicks sofort, ohne den automatischen Timer abzuwarten. `0` = Button ausgeblendet. |
| `session_lifetime_h` | `24` | Dauer einer Anmelde-Session in Stunden. Nach Ablauf dieser Zeit wird beim nächsten Seitenaufruf erneut nach dem Passwort gefragt. Änderung erfordert Neustart des Flask-Servers; beim PHP-Backend wirkt sie sofort beim nächsten Login. |

Änderungen an `config.json` werden erst nach einem Neustart des Servers wirksam.

## Schwimmer manuell anlegen

Im Admin-Bereich unter **Schwimmer** befindet sich neben dem CSV-Button ein **+ Anlegen**-Button. Darüber lässt sich ein einzelner Schwimmer direkt ohne CSV-Import erfassen.

Im Dialog werden Nummer (Pflicht), Vorname, Nachname, Gruppe und das Kind-Flag eingegeben. Existiert die Nummer bereits, wird eine Fehlermeldung angezeigt und kein Eintrag erzeugt.

## Schwimmer-Import (CSV)

Im Admin-Bereich unter **Schwimmer** können Schwimmerdaten per CSV-Datei importiert werden.

### Vorgehensweise

1. CSV-Datei auswählen — die erste Zeile muss Spaltenüberschriften enthalten.
2. Im Dialog wird jede **CSV-Spalte** (fett) einem **Datenbankfeld** zugeordnet. Nicht benötigte Spalten auf *Ignorieren* lassen.
3. Pflichtfeld ist `nummer`. Alle anderen Felder sind optional.
4. Klick auf **Importieren** überträgt die Daten.

### Unterstützte Felder

| Datenbankfeld | Bedeutung |
| --- | --- |
| `nummer` | Schwimmernummer (Pflicht, eindeutiger Schlüssel) |
| `vorname` | Vorname |
| `nachname` | Nachname |
| `gruppe` | Gruppe / Team |
| `istKind` | `1` = Kind, `0` = Erwachsener |
| `istErw` | Alternative zu `istKind`: `0` = kein Erwachsener → wird intern als Kind (`istKind = 1`) gespeichert |

### Verhalten bei bereits vorhandenen Schwimmern (Duplikate)

Existiert ein Schwimmer mit der importierten Nummer bereits in der Datenbank, wird er **aktualisiert**, nicht doppelt angelegt:

* **Aktualisiert:** `vorname`, `nachname`, `gruppe`, `istKind`
* **Unverändert bleiben:** `bahnanzahl` (geschwommene Bahnen), `aktiv`-Status, Bahneinteilung

So können Stammdaten (z. B. nach einer Namenskorrektur) gefahrlos neu importiert werden, ohne Bahndaten zu verlieren.

## Benutzer-Import (CSV)

Im Admin-Bereich unter **Benutzer** können Zugangsdaten per CSV-Datei importiert werden.

### Schritte

1. CSV-Datei auswählen — die erste Zeile muss Spaltenüberschriften enthalten.
2. Im Dialog wird jede **CSV-Spalte** einem **Datenbankfeld** zugeordnet. Nicht benötigte Spalten auf *Ignorieren* lassen.
3. Pflichtfeld ist `benutzername`. Alle anderen Felder sind optional.
4. Klick auf **Importieren** überträgt die Daten.

### Felder

| Datenbankfeld | Bedeutung |
| --- | --- |
| `benutzername` | Anmeldename (Pflicht, eindeutiger Schlüssel; wird automatisch kleingeschrieben) |
| `name` | Anzeigename / vollständiger Name |
| `passwort` | Passwort im Klartext (wird serverseitig gehasht gespeichert) |
| `admin` | `1` = Admin-Rechte, `0` = normaler Benutzer |

### Verhalten bei bereits vorhandenen Benutzern (Duplikate)

Existiert ein Benutzer mit dem importierten `benutzername` bereits, wird er **aktualisiert**, nicht doppelt angelegt:

* **Aktualisiert:** `name`, `admin`-Status
* **Passwort:** wird nur geändert, wenn in der CSV-Datei angegeben; sonst unverändert
* **Neu angelegte Benutzer ohne Passwort** erhalten ein zufällig generiertes Passwort — dieses sollte nach dem Import manuell geändert werden

## Datenexport am Ende des Wettkampfes

Es gibt vier Möglichkeiten, die erfassten Daten zu exportieren. Für die Auswertung nach dem Wettkampf empfiehlt sich der CSV-Export.

### CSV-Export der Schwimmerdaten (empfohlen)

**Wo:** View-Seite (`/view`) oder View2-Seite (`/view2`)  
**Auslöser:** Tastenkombination `Shift+D` (wie Download)

Erzeugt die Datei `schwimmerdaten.csv` mit einer Zeile pro Schwimmer. Die Werte in den Spalten sind Meter (Bahnanzahl × Bahnlänge).

| Spalte | Inhalt |
| --- | --- |
| `nummer` | Schwimmernummer |
| `vorname` | Vorname |
| `nachname` | Nachname |
| `gruppe` | Gruppe / Team |
| `bahnanzahl` | Gesamtstrecke in Metern |
| `Tag1` | Strecke (m) im ersten Zeitabschnitt |
| `Geisterstunde` | Strecke (m) in der Geisterstunde |
| `Gute Nacht` | Strecke (m) im Nacht-Abschnitt |
| `Frühaufsteher` | Strecke (m) im Frühaufsteher-Abschnitt |
| `Tag2` | Strecke (m) im zweiten Tag-Abschnitt |

Die Zeitgrenzen der Spezialzeiten werden relativ zur konfigurierten `startzeit` berechnet (siehe Konfiguration).

### Aktions-Backup als JSON

**Wo:** View-Seite (`/view`) oder View2-Seite (`/view2`)  
**Auslöser:** Tastenkombination `Shift+B`

Erzeugt die Datei `view_backup.json` mit allen bisher empfangenen Aktionen und dem aktuellen Schwimmerstand. Diese Datei kann im Admin-Bereich unter **Aktionen → JSON-Import** wieder eingespielt werden, um Daten von einem ausgefallenen Endgerät nachzuladen.

### Lokaler JSON-Download (Erfassungsgerät)

**Wo:** Erfassungsseite (`/v3`), Download-Symbol unten links  
**Auslöser:** Schaltfläche mit Download-Symbol (⬇) neben dem Admin-Button

Speichert den lokalen Zustand des Erfassungsgeräts (aktive Schwimmer, zwischengespeicherte Aktionen, Statusmeldungen) als `24hschwimmen.json`. Nützlich zur Fehlerdiagnose oder als Sicherungskopie, falls Aktionen noch nicht übertragen wurden.

### SQL-Datenbank-Backup

**Wo:** Admin-Bereich  
**Auslöser:** Schaltfläche „Backup SQL"

Lädt die vollständige SQLite-Datenbank als `backup.sql` herunter (nur für Admin-Benutzer). Enthält alle Schwimmer, Aktionen und Clients. Geeignet als Vollsicherung vor dem Abschalten des Servers.

## Notizen für Notfall-Recovery

### Szenario: Server ausgefallen, Erfassungsgeräte laufen noch

Fällt der Server während des Wettkampfs aus, können die Erfassungsgeräte weiter lokal klicken. Die v3-Oberfläche speichert alle noch nicht übertragenen Actions automatisch im `localStorage` des Browsers. Wird die Seite neu geladen, stellt sie diese Actions automatisch wieder her und überträgt sie sofort. Sobald der Server wieder erreichbar ist, ist in der Regel keine manuelle Aktion nötig. Einzelheiten dazu unter [Datenpersistenz: localStorage und Session](#datenpersistenz-localstorage-und-session).

Sollte ein Endgerät nach dem Server-Ausfall neu geladen oder der Browser geschlossen worden sein und der `localStorage` nicht ausreichen (anderer Browser, anderes Gerät, TTL abgelaufen), gehen die noch nicht übertragenen lokalen Actions verloren — **außer** es wurde vorher ein Backup erstellt (siehe unten).

### Actions von einem Endgerät sichern und wiederherstellen

Auf der **View-Seite** (`/view` oder `/view2`) kann jederzeit ein vollständiges Actions-Backup erzeugt werden:

* **`Shift+B`** → speichert `view_backup.json` auf dem Gerät

Diese Datei enthält alle bis dahin empfangenen Actions. Sie kann jederzeit wieder eingespielt werden — **Duplikate entstehen nicht**, da der Server jede Action anhand von Zeitstempel, Kommando und Parametern dedupliziert.

**Empfohlenes Vorgehen nach einem Ausfall:**

1. Auf dem Gerät, das als View läuft (oder dem aktuellsten View), `/view` bzw. `/view2` öffnen und `Shift+B` drücken — die Datei `view_backup.json` wird lokal gespeichert.
2. Wenn die Verbindung zum Server wieder hergestellt ist, auf demselben Gerät `/admin` aufrufen und sich einloggen.
3. Im Admin-Bereich unter **Aktionen → JSON-Import** die gesicherte `view_backup.json` importieren.
4. Unter **Checks → Anzahlen Prüfen** kontrollieren, ob die Bahnanzahlen in der Schwimmer-Tabelle mit den Actions übereinstimmen. Mit **Alle übernehmen** können alle Abweichungen auf einmal korrigiert werden.

### Szenario: Kompletter Datenverlust (neuer Server, leere Datenbank)

Muss der Server komplett neu aufgesetzt werden, sind folgende Schritte nötig:

1. **Schwimmer neu importieren** — Admin-Bereich → **Schwimmer → CSV-Import** (Stammdaten-CSV mit Nummern, Namen, Gruppen).
2. **Benutzer neu einrichten** — Admin-Bereich → **Benutzer anlegen** oder **Benutzer → CSV-Import**. Passwörter müssen neu vergeben werden, da sie nicht im Backup enthalten sind.
3. **Actions sichern und importieren** — auf dem View-Gerät (möglichst dem aktuellsten) `Shift+B` drücken, dann im Admin-Bereich unter **Aktionen → JSON-Import** einspielen. Reihenfolge und Mehrfach-Import sind unkritisch (Duplikate werden ignoriert).
4. **Bahnanzahlen angleichen** — Admin-Bereich → **Checks → Anzahlen Prüfen** → **Alle übernehmen**. Dieser Schritt überträgt die aus den Actions berechneten Zählstände in die Schwimmer-Tabelle.

## Bahnkorrektur durch den Admin

Meldet ein Schwimmer, dass eine Bahn fälschlicherweise nicht oder zu oft gezählt wurde, kann der Admin im Admin-Bereich unter **Checks → Korrektur-ADD** manuell einen Korrekturbefehl absetzen.

### Durchführung

1. Admin-Bereich öffnen und **Checks** in der Navigationsleiste auswählen.
1. Im Abschnitt **Korrektur-ADD** die Felder ausfüllen:

| Feld | Bedeutung |
| --- | --- |
| Schwimmernr. | Nummer des betroffenen Schwimmers |
| Anzahl | Zu addierende Bahnen — positiv zum Hinzufügen, negativ zum Abziehen |
| Bahnnr. | Bahn, der die Korrektur zugeordnet wird |
| Kommentar | Freitext zur Nachvollziehbarkeit (Vorbesetzung: `correction`) |
| Zeitstempel | Nur sichtbar wenn „Zeitstempel manuell" angehakt — ISO-UTC-Zeitstempel der Aktion. Standardmäßig wird der aktuelle Zeitpunkt verwendet. |

1. Klick auf **ADD senden** überträgt den Befehl sofort an den Server. Das Schwimmernr.-Feld erhält danach automatisch den Fokus, um direkt den nächsten Schwimmer eingeben zu können.

### Hinweise zur Korrektur

* Der Kommentar wird als vierter Eintrag im Parameter-Array der Action gespeichert und ist damit im **SchwimmerLog** sowie in der Actions-Tabelle nachvollziehbar.
* Korrekturbuchungen erscheinen wie reguläre ADD-Aktionen in der Auswertung und im CSV-Export.
* Eine versehentlich zu viel gezählte Bahn wird durch `Anzahl = -1` korrigiert, eine fehlende Bahn durch `Anzahl = +1`.

### Bahnanzahl zurücksetzen und Rücknahme

Auf der Erfassungsseite (`/v3`) gibt es im Kontextmenü (langer Druck / Rechtsklick auf eine Schwimmerkarte) den Eintrag **Bahnanzahl zurücksetzen**. Dieser ist nur sichtbar, wenn der Schwimmer mindestens eine Bahn hat. Nach dem Antippen läuft ein 5-Sekunden-Timer — die Kachel färbt sich rot. Innerhalb dieser Zeit kann die Aktion durch erneutes Antippen der Kachel abgebrochen werden. Nach Ablauf wird ein `ADD`-Befehl mit der negativen aktuellen Bahnanzahl und dem Kommentar `Bahnanzahl reset` an den Server geschickt.

**Rücknahme eines versehentlichen Resets:**

1. Admin-Bereich → **Aktionen** öffnen.
2. Im Suchfeld `Bahnanzahl reset` eingeben — oder **Alle laden** klicken, um seitenübergreifend zu suchen.
3. Den betreffenden Eintrag identifizieren und auf **Korrektureintrag** klicken.
4. Das Formular unter **Checks → Korrektur-ADD** öffnet sich vorausgefüllt: Schwimmernr., positive Umkehrmenge, Kommentar `Rücknahme Bahnreset` und der originale Zeitstempel (Checkbox „Zeitstempel manuell" ist bereits gesetzt).
5. Klick auf **ADD senden** stellt die ursprüngliche Bahnanzahl wieder her.

## Inaktive Clients löschen

Jedes Gerät, das sich am Server anmeldet, wird als *Client* in der Datenbank erfasst. Nach längerer Nutzung oder bei Testläufen können sich viele veraltete Einträge ansammeln.

Im Admin-Bereich unter **Clients** kann die Tabelle nach beliebigen Spalten sortiert werden (Klick auf den Spaltenkopf, nochmaliger Klick wechselt die Richtung). Standard ist `Zeitpunkt_letzte_aktion` absteigend, sodass die zuletzt aktiven Geräte oben erscheinen.

**Vorgehen zum Aufräumen:**

1. Auf **Inaktive Clients löschen …** klicken — alle Zeitstempel in der Spalte `Zeitpunkt_letzte_aktion` werden klickbar (blau unterstrichen).
2. Den **zuletzt aktiven Client klicken, der noch behalten werden soll** — alle Clients, die *davor* zuletzt aktiv waren, werden gelöscht. Der angeklickte Client und alle neueren bleiben erhalten.
3. Ein Bestätigungs-Dialog zeigt die Grenze und den verbleibenden Client, bevor die Löschung ausgeführt wird.
4. Mit **Abbrechen** lässt sich der Modus jederzeit verlassen, ohne etwas zu löschen.

> Die zugehörigen Aktions-Einträge bleiben erhalten; die Verknüpfung (`client_id`) wird auf `NULL` gesetzt.

## Logging

Die Logging-Konfiguration befindet sich in `logging_config.py`.

**Logdatei:** `data/serverlog.log` (relativ zum Projektverzeichnis, wird automatisch angelegt)

Es gibt zwei Handler mit unabhängigen Leveln:

| Handler | Standard-Level | Beschreibung |
| --- | --- | --- |
| `file_handler` | `DEBUG` | Schreibt alle Meldungen in die Logdatei |
| `console_handler` | `INFO` | Gibt Meldungen auf der Konsole aus (sichtbar im Gunicorn-Log) |

Um den Gunicorn-Output zu reduzieren, `console_handler.setLevel(logging.WARNING)` setzen. Einzelne häufige Meldungen können im Code von `logging.info(...)` auf `logging.debug(...)` umgestellt werden — sie erscheinen dann nur noch in der Datei, nicht mehr in der Konsole.

## Windows-Firewall

Gegebenenfalls muss die Windows-Firewall angepasst werden. Windows-Defender-Firewall -> Erweiterete Einstellungen -> Eingehende Regel -> Neue Regel anlegen -> Port 8080 freigeben

## Spezialfunktionen

Im view kann man:

* mit ``Shift+D`` (Download) eine CSV-Datei herunterladen
* mit ``Shift+G`` die Gruppentabelle ein und ausblenden
* mit ``Shift+Z`` zwischen ein- und zweispaltiger Darstellung wechseln
* mit ``Shift+N`` die Nachnamen ein- oder ausblenden
* mit ``Shift+U`` die Anzeige zwischen Bahnen / Strecke wechseln
* mit ``Shift+S`` die Schwimmerliste manuell neu vom Server laden (nützlich wenn `swimmer_list_update_interval_s` auf `0` gesetzt ist oder ein neuer Schwimmer sofort erscheinen soll)
* mit ``Shift+B`` ein Backup der Actions machen, welches man im Admin-Fenster wieder importieren könnte

Auf den **Erfassungsseiten** (`/v3` und `/v2`) gibt es den URL-Parameter `size`, der die Breite der Schwimmerkarten steuert (Standardwert: `5`, entspricht ca. 200 px pro Karte). Ein kleinerer Wert ist auf Smartphones hilfreich, damit zwei Karten nebeneinander in eine Zeile passen:

```text
http://<server>:8080/v3?size=3
```

Wenn man die URL mit ``?dbgfkt=true`` lädt, kann durch Anklicken der Überschrift *24h-Schwimmen* ein automatisches Klicken der vorhandenen DIVs simuliert werden.

## Datenmodell

Die Daten werden auf dem Server in einer SQLite Datenbank gehalten (Absturzsicher, leicht zugreifbar) und auf den Clients jeweils regelmäßig als JSON-Datei gespeichert.

### Benutzer

```text
    name: String
    benutzername: String
    passwort: String (verschlüsselt)
    admin: Boolean
```

### Client

```text
    id: Integer (beginnt bei 1)
    ip: String
    benutzer: Verweis auf Benutzer
    letzteÜbermittelteAction: Verweis auf Action
```

### Schwimmer

```text
    nummer: Integer
    erstelltVonClientId: Verweis auf Client (0 ist admin/Server)
    name: String
    bahnen: Integer (Anzahl)
    strecke: Integer (Meter)
    aufBahn: Integer (letzte Aktive Bahn - sonst 0)
    aktiv: Boolean
```

### Action (alle Befehle/Transaktionen werden protokolliert)

```text
    id: Integer (Nr muss nur lokal eindeutig sein - auf Client oder Server)
    benutzer: Verweis auf auslösenden Benutzer
    client: Verweis auf auslösenden Client
    zeitstempel: ISO-Zeitstempel
    kommando: String (BAHN, ...)
    parameterliste: Array
```

mögliche Kommandos

```text
    ADD - parameter: <schwimmerNr> <Anzahl> <bahnnr>
    SUB - parameter: <schwimmerNr> <Anzahl> <bahnnr>
    GET - parameter: <schwimmerNr>
    GETB - parameter: <bahnnummer> <bahnnummer> ...
    ACT - parameter: <schwimmerNr> <0/1>
```

mit Beispielen

```text
    ADD [832,1,1]
    SUB [732,10,2]
    GET [123]
    GET [-1] - holt alle Schwimmer
    GETB [2,3] - holt die Schwimmer der Bahnen 2,3
    ACT [123, 0] - setzt den Schwimmer Nr. 123 auf inaktiv
```

### Zeiten

timestamps werden in UTC-Strings gespeichert, müssen also für die Darstellung entsprechend in die Lokale Zeit umgewandelt werden - das ist auch für die Konfiguration von Geisterstunde und ähnlichem wichtig.

## Projektverzeichnisstruktur

Hier ist eine Übersicht über die Verzeichnisstruktur des Projektes:

```text
24H-Schwimmen/
├── data/                   Verzeichnis für LOG-Dateien
├── flask_templates/        Vorlagen für dynamisch generierte Webseiten
│   ├── admin.html          Administrationsseite
│   ├── index_v2.html       Erfassungsseite v2 (Legacy)
│   ├── index_v3.html       Erfassungsseite v3 (aktueller Standard)
│   ├── login.html          Anmeldeseite
│   ├── main_v2.js          Javascript Erfassungsseite v2
│   ├── main_v3.js          Javascript Erfassungsseite v3
│   ├── qr.html             QR-Code-Anzeige
│   ├── view.js             Javascript Ergebnisseite v1
│   └── view2.js            Javascript Ergebnisseite v2
├── php/                    PHP/MySQL-Backend (Alternative, siehe php/README.md)
├── static/                 Dateien, die statisch ausgeliefert werden sollen
│   ├── admin.js            Javascript für die Administrationsseite
│   ├── csvImport.js        CSV- und JSON-Import-Hilfsfunktionen
│   ├── favicon.ico
│   ├── main.css            Standard-Style
│   ├── mymodals.js         Javascript für Modals und Statusmeldungen
│   ├── view.html           Ergebnisseite v1 (statisch)
│   └── view2.html          Ergebnisseite v2 (statisch)
├── testfiles/              Unterordner mit Testdaten
├── config.json             Konfigurationsdatei
├── data.sqlite             Datenbank des Servers
├── db.py                   Alles was mit Datenbankzugriffen zu tun hat
├── logging_config.py       Konfiguration des Loggings
├── make_release.py         Skript zum Erstellen von Releases (ZIP/EXE)
├── README.md               dieser Text
├── requirements.txt        Für die Nutzung zu installierende Python-Module
├── server.py               Flask-Anwendung mit allen Routen und Logik
├── utils.py                Hilfsfunktionen (Passwortgenerator, IP-Ermittlung)
├── wsgiserver.py           Startskript für Linux/Mac (Gunicorn/WSGI)
└── wsgiserverwin.py        Startskript für Windows (WSGI)
```

## Git-Workflow

Neue Features / Änderungen werden in einem sinnvoll benannten Branch entwickelt.
Dabei jeweils kleinschrittig committed und schließlich per Pull Request in den Branch main gemerged.

## Git-Befehle (Beispiel)

```bash
## Neuen Branch erstellen und wechseln
git checkout -b feature/kurze-beschreibung

## Änderungen hinzufügen und committen (mehrfach und kleinschrittig)
git add .
git commit -m "Kurz und präzise beschreiben, was geändert wurde"

## Branch auf Remote pushen
git push -u origin feature/kurze-beschreibung
```

## Pull Request

Nach dem Push kann auf GitHub ein Pull Request zum Merge in main erstellt werden.
Dazu im Repository auf **"Pull requests" → "New pull request"** klicken, den eigenen Branch als *compare* und "main" als *base* auswählen, Titel & Beschreibung angeben und mit **"Create pull request"** bestätigen.

## Erzeugung von Releases

``requirements.txt`` erstellen/aktualisieren mit

```bash
pip install pipreqs
pipreqs --force /path/to/project
```

ggf. mit ``pip freeze`` die Liste der aktuell installierten Versionen anzeigen lassen.

Exe-Datei für Windows erzeugen

```bash
pip install pyinstaller
pyinstaller --onefile gui.py
```

bzw. noch besser, die Datei ``make_release.py`` anpassen (release-name) und (unter Windows) ausführen. Dadurch wird eine ZIP-Datei erstellt, die hochgeladen werden kann.

Auf github als Release veröffentlichen
