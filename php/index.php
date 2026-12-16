<?php // Öffnet den PHP-Codebereich.
session_start(); // Startet oder setzt die Sitzung fort.

if (php_sapi_name() === 'cli-server') { // Prüft die angegebene Bedingung.
    error_reporting(E_ALL); // Führt den Aufruf error_reporting mit den angegebenen Werten aus.
    ini_set('log_errors', '1'); // Führt den Aufruf ini_set mit den angegebenen Werten aus.
    ini_set('display_errors', '0'); // Führt den Aufruf ini_set mit den angegebenen Werten aus.
} // Schließt den aktuellen Codeblock.

require_once __DIR__ . '/logger.php'; // Bindet die benötigte Datei einmalig ein.
require_once __DIR__ . '/config.php'; // Bindet die benötigte Datei einmalig ein.
require_once __DIR__ . '/db.php'; // Bindet die benötigte Datei einmalig ein.

Logger::init(__DIR__ . '/../data/serverlog_php.log'); // Initialisiert den Anwendungslogger.

$db = getDb(); // Speichert oder aktualisiert den Wert von $db.
init_db(); // Stellt die benötigten Datenbanktabellen sicher.
ensure_admin_user(); // Führt den Aufruf ensure_admin_user mit den angegebenen Werten aus.

// Auth-Middleware — Erläutert den anschließenden Programmabschnitt.
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH); // Speichert oder aktualisiert den Wert von $path.
if (!isset($_SESSION['user']) && $path !== '/login') { // Prüft die angegebene Bedingung.
    header('Location: /login'); // Setzt den HTTP-Header für die Antwort.
    exit; // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
} // Schließt den aktuellen Codeblock.

// Router — Erläutert den anschließenden Programmabschnitt.
switch ($path) { // Wählt den passenden Zweig anhand des Ausdrucks.
    case '/':          header('Location: /v2'); exit; // Markiert einen möglichen Fall der Auswahl.
    case '/login':     handle_login();     break; // Markiert einen möglichen Fall der Auswahl.
    case '/logout':    handle_logout();    break; // Markiert einen möglichen Fall der Auswahl.
    case '/admin':     handle_admin();     break; // Markiert einen möglichen Fall der Auswahl.
    case '/backupsql': handle_backupsql(); break; // Markiert einen möglichen Fall der Auswahl.
    case '/v1':        handle_v1();        break; // Markiert einen möglichen Fall der Auswahl.
    case '/v2':        handle_v2();        break; // Markiert einen möglichen Fall der Auswahl.
    case '/main.js':       handle_main_js();    break; // Markiert einen möglichen Fall der Auswahl.
    case '/main_v2.js':    handle_main_v2_js(); break; // Markiert einen möglichen Fall der Auswahl.
    case '/view.js':       handle_view_js();    break; // Markiert einen möglichen Fall der Auswahl.
    case '/view2.js':      handle_view2_js();   break; // Markiert einen möglichen Fall der Auswahl.
    case '/view':          handle_view();        break; // Markiert einen möglichen Fall der Auswahl.
    case '/view2':         handle_view2();       break; // Markiert einen möglichen Fall der Auswahl.
    case '/action':        handle_action();      break; // Markiert einen möglichen Fall der Auswahl.
    case '/api/ips':       handle_api_ips();     break; // Markiert einen möglichen Fall der Auswahl.
    case '/show_qr':       handle_show_qr();     break; // Markiert einen möglichen Fall der Auswahl.
    default: // Legt den Standardfall der Auswahl fest.
        serve_static($path); // Führt den Aufruf serve_static mit den angegebenen Werten aus.
        break; // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
} // Schließt den aktuellen Codeblock.

// =================================================== — Erläutert den anschließenden Programmabschnitt.
// Hilfsfunktionen — Erläutert den anschließenden Programmabschnitt.
// =================================================== — Erläutert den anschließenden Programmabschnitt.

function render_template(string $name, array $vars = []): void { // Definiert die Funktion render_template.
    extract($vars, EXTR_SKIP); // Überträgt die Vorlagenvariablen in den lokalen Gültigkeitsbereich.
    include __DIR__ . '/templates/' . $name . '.php'; // Bindet die angegebene Datei ein.
} // Schließt den aktuellen Codeblock.

function json_response(mixed $data, int $status = 200): void { // Definiert die Funktion json_response.
    http_response_code($status); // Setzt den HTTP-Statuscode der Antwort.
    header('Content-Type: application/json; charset=utf-8'); // Setzt den HTTP-Header für die Antwort.
    echo json_encode($data, JSON_UNESCAPED_UNICODE); // Gibt den angegebenen Inhalt aus.
} // Schließt den aktuellen Codeblock.

function generiere_passwort(int $laenge = 8): string { // Definiert die Funktion generiere_passwort.
    $zeichen = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; // Speichert oder aktualisiert den Wert von $zeichen.
    $pw = ''; // Speichert oder aktualisiert den Wert von $pw.
    for ($i = 0; $i < $laenge; $i++) { // Wiederholt den Anweisungsblock für die angegebenen Schleifenwerte.
        $pw .= $zeichen[random_int(0, strlen($zeichen) - 1)]; // Speichert oder aktualisiert den Wert von $pw.
    } // Schließt den aktuellen Codeblock.
    return $pw; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function get_all_ips(): array { // Definiert die Funktion get_all_ips.
    $ips = []; // Speichert oder aktualisiert den Wert von $ips.
    $hostname = gethostname(); // Speichert oder aktualisiert den Wert von $hostname.
    if ($hostname !== false) { // Prüft die angegebene Bedingung.
        $addrs = gethostbynamel($hostname); // Speichert oder aktualisiert den Wert von $addrs.
        if ($addrs) { // Prüft die angegebene Bedingung.
            foreach ($addrs as $ip) { // Durchläuft die Elemente der angegebenen Sammlung.
                if (!str_contains($ip, ':')) { // Prüft die angegebene Bedingung.
                    $ips[] = $ip; // Speichert oder aktualisiert den Wert von $ips.
                } // Schließt den aktuellen Codeblock.
            } // Schließt den aktuellen Codeblock.
        } // Schließt den aktuellen Codeblock.
    } // Schließt den aktuellen Codeblock.
    if (empty($ips)) { // Prüft die angegebene Bedingung.
        $ips[] = '127.0.0.1'; // Speichert oder aktualisiert den Wert von $ips.
    } // Schließt den aktuellen Codeblock.
    return $ips; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function ensure_admin_user(): void { // Definiert die Funktion ensure_admin_user.
    global $config; // Macht die angegebenen globalen Variablen verfügbar.
    if (!finde_benutzer_by_username('admin')) { // Prüft die angegebene Bedingung.
        $passwort = $config['default_admin_pass'] ?? ''; // Speichert oder aktualisiert den Wert von $passwort.
        if (!$passwort) { // Prüft die angegebene Bedingung.
            $passwort = generiere_passwort(); // Speichert oder aktualisiert den Wert von $passwort.
        } // Schließt den aktuellen Codeblock.
        Logger::info("Benutzer 'admin' wird angelegt mit Passwort: $passwort"); // Schreibt eine informative Meldung in das Protokoll.
        erstelle_benutzer('Administrator', 'admin', $passwort, true); // Legt den angegebenen Benutzer an.
    } // Schließt den aktuellen Codeblock.
} // Schließt den aktuellen Codeblock.

function serve_static(string $path): void { // Definiert die Funktion serve_static.
    $file = realpath(__DIR__ . '/../static' . $path); // Speichert oder aktualisiert den Wert von $file.
    $base = realpath(__DIR__ . '/../static'); // Speichert oder aktualisiert den Wert von $base.
    if (!$file || !$base || !str_starts_with($file, $base) || !is_file($file)) { // Prüft die angegebene Bedingung.
        http_response_code(404); // Setzt den HTTP-Statuscode der Antwort.
        echo 'Nicht gefunden'; // Gibt den angegebenen Inhalt aus.
        return; // Gibt den berechneten Wert zurück und beendet die Funktion.
    } // Schließt den aktuellen Codeblock.
    $ext   = strtolower(pathinfo($file, PATHINFO_EXTENSION)); // Speichert oder aktualisiert den Wert von $ext.
    $mimes = [ // Speichert oder aktualisiert den Wert von $mimes.
        'css'   => 'text/css', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'js'    => 'application/javascript', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'html'  => 'text/html', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'json'  => 'application/json', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'png'   => 'image/png', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'jpg'   => 'image/jpeg', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'jpeg'  => 'image/jpeg', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'gif'   => 'image/gif', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'svg'   => 'image/svg+xml', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'ico'   => 'image/x-icon', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'woff'  => 'font/woff', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'woff2' => 'font/woff2', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'ttf'   => 'font/ttf', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'eot'   => 'application/vnd.ms-fontobject', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'map'   => 'application/json', // Übergibt diesen Textwert an den umgebenden Aufruf.
    ]; // Schließt das Array oder die Indexzugriffsliste.
    $mime = $mimes[$ext] ?? 'application/octet-stream'; // Speichert oder aktualisiert den Wert von $mime.
    header("Content-Type: $mime"); // Setzt den HTTP-Header für die Antwort.
    readfile($file); // Führt den Aufruf readfile mit den angegebenen Werten aus.
} // Schließt den aktuellen Codeblock.

function request_json(): ?array { // Definiert die Funktion request_json.
    $ct = $_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? ''; // Speichert oder aktualisiert den Wert von $ct.
    if (str_contains($ct, 'application/json')) { // Prüft die angegebene Bedingung.
        $body = file_get_contents('php://input'); // Speichert oder aktualisiert den Wert von $body.
        return json_decode($body, true); // Gibt den berechneten Wert zurück und beendet die Funktion.
    } // Schließt den aktuellen Codeblock.
    return null; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function request_data(): array { // Definiert die Funktion request_data.
    $json = request_json(); // Speichert oder aktualisiert den Wert von $json.
    return $json ?? $_POST; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

// =================================================== — Erläutert den anschließenden Programmabschnitt.
// Route-Handler — Erläutert den anschließenden Programmabschnitt.
// =================================================== — Erläutert den anschließenden Programmabschnitt.

function handle_login(): void { // Definiert die Funktion handle_login.
    global $config; // Macht die angegebenen globalen Variablen verfügbar.
    if ($_SERVER['REQUEST_METHOD'] === 'POST') { // Prüft die angegebene Bedingung.
        $benutzername = strtolower($_POST['benutzername'] ?? ''); // Speichert oder aktualisiert den Wert von $benutzername.
        $passwort     = $_POST['passwort'] ?? ''; // Speichert oder aktualisiert den Wert von $passwort.
        $benutzer     = finde_benutzer_by_username($benutzername); // Speichert oder aktualisiert den Wert von $benutzer.
        if ($benutzer && password_verify($passwort, $benutzer['passwort'])) { // Prüft die angegebene Bedingung.
            $_SESSION['user']      = $benutzername; // Speichert oder aktualisiert den Wert von $_SESSION.
            $_SESSION['user_id']   = (int)$benutzer['id']; // Speichert oder aktualisiert den Wert von $_SESSION.
            $_SESSION['realname']  = $benutzer['name']; // Speichert oder aktualisiert den Wert von $_SESSION.
            $_SESSION['clientID']  = erstelle_client($_SERVER['REMOTE_ADDR'], $benutzer['id']); // Speichert oder aktualisiert den Wert von $_SESSION.
            if ($benutzer['admin']) { // Prüft die angegebene Bedingung.
                $_SESSION['user_role'] = 'admin'; // Speichert oder aktualisiert den Wert von $_SESSION.
                Logger::info("Admin-Benutzer $benutzername angemeldet"); // Schreibt eine informative Meldung in das Protokoll.
            } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                Logger::info("Benutzer $benutzername angemeldet"); // Schreibt eine informative Meldung in das Protokoll.
            } // Schließt den aktuellen Codeblock.
            header('Location: /'); // Setzt den HTTP-Header für die Antwort.
            exit; // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
        } // Schließt den aktuellen Codeblock.
        render_template('login', ['error' => true]); // Rendert die angegebene Vorlage mit ihren Variablen.
        return; // Gibt den berechneten Wert zurück und beendet die Funktion.
    } // Schließt den aktuellen Codeblock.
    render_template('login', ['error' => false]); // Rendert die angegebene Vorlage mit ihren Variablen.
} // Schließt den aktuellen Codeblock.

function handle_logout(): void { // Definiert die Funktion handle_logout.
    session_destroy(); // Führt den Aufruf session_destroy mit den angegebenen Werten aus.
    header('Location: /login'); // Setzt den HTTP-Header für die Antwort.
    exit; // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
} // Schließt den aktuellen Codeblock.

function handle_backupsql(): void { // Definiert die Funktion handle_backupsql.
    if ($_SESSION['user_role'] !== 'admin') { // Prüft die angegebene Bedingung.
        http_response_code(403); // Setzt den HTTP-Statuscode der Antwort.
        echo 'Zugriff verweigert'; // Gibt den angegebenen Inhalt aus.
        return; // Gibt den berechneten Wert zurück und beendet die Funktion.
    } // Schließt den aktuellen Codeblock.
    header('Content-Type: text/plain; charset=utf-8'); // Setzt den HTTP-Header für die Antwort.
    header('Content-Disposition: attachment; filename="backup.sql"'); // Setzt den HTTP-Header für die Antwort.
    echo dump(); // Gibt den angegebenen Inhalt aus.
} // Schließt den aktuellen Codeblock.

function handle_admin(): void { // Definiert die Funktion handle_admin.
    global $config; // Macht die angegebenen globalen Variablen verfügbar.
    if ($_SESSION['user_role'] !== 'admin') { // Prüft die angegebene Bedingung.
        http_response_code(403); // Setzt den HTTP-Statuscode der Antwort.
        echo 'Zugriff verweigert'; // Gibt den angegebenen Inhalt aus.
        return; // Gibt den berechneten Wert zurück und beendet die Funktion.
    } // Schließt den aktuellen Codeblock.

    if ($_SERVER['REQUEST_METHOD'] === 'POST') { // Prüft die angegebene Bedingung.
        $data   = request_data(); // Speichert oder aktualisiert den Wert von $data.
        $action = $data['action'] ?? null; // Speichert oder aktualisiert den Wert von $action.
        Logger::info("admin-POST-request: action=$action"); // Schreibt eine informative Meldung in das Protokoll.

        if ($action === 'create_user') { // Prüft die angegebene Bedingung.
            $realname = trim($data['realname'] ?? ''); // Speichert oder aktualisiert den Wert von $realname.
            $username = strtolower(trim($data['username'] ?? '')); // Speichert oder aktualisiert den Wert von $username.
            $password = $data['password'] ?? ''; // Speichert oder aktualisiert den Wert von $password.
            if (!preg_match('/^[A-Za-zÄÖÜäöüß\s]+$/u', $realname)) { // Prüft die angegebene Bedingung.
                Logger::error("Versuch Benutzer mit ungültigem Real-Namen anzulegen: $realname"); // Protokolliert einen Fehler.
                http_response_code(400); echo 'Ungültiger Name'; return; // Setzt den HTTP-Statuscode der Antwort.
            } // Schließt den aktuellen Codeblock.
            if (!preg_match('/^[A-Za-z0-9]+$/', $username)) { // Prüft die angegebene Bedingung.
                http_response_code(400); echo 'Ungültiger Benutzername'; return; // Setzt den HTTP-Statuscode der Antwort.
            } // Schließt den aktuellen Codeblock.
            if (strlen($password) < 3) { // Prüft die angegebene Bedingung.
                http_response_code(400); echo 'Passwort zu kurz'; return; // Setzt den HTTP-Statuscode der Antwort.
            } // Schließt den aktuellen Codeblock.
            if (finde_benutzer_by_username($username)) { // Prüft die angegebene Bedingung.
                echo 'Benutzer existiert bereits'; return; // Gibt den angegebenen Inhalt aus.
            } // Schließt den aktuellen Codeblock.
            $isAdmin = in_array($data['admin'] ?? '', [true, 1, '1', 'true', 'True'], true); // Speichert oder aktualisiert den Wert von $isAdmin.
            erstelle_benutzer($realname, $username, $password, $isAdmin); // Legt den angegebenen Benutzer an.
            echo 'Benutzer erstellt'; // Gibt den angegebenen Inhalt aus.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'new_passwort') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            $benutzername = $data['benutzername'] ?? ''; // Speichert oder aktualisiert den Wert von $benutzername.
            $new_pass     = $data['new_pass'] ?? ''; // Speichert oder aktualisiert den Wert von $new_pass.
            if (passwort_aendern($benutzername, $new_pass)) { // Prüft die angegebene Bedingung.
                echo 'Passwort, erfolgreich geändert'; // Gibt den angegebenen Inhalt aus.
            } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                http_response_code(400); echo 'Fehler bei der Passwortänderung'; // Setzt den HTTP-Statuscode der Antwort.
            } // Schließt den aktuellen Codeblock.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'delete_user') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            $nummer = $data['nummer'] ?? null; // Speichert oder aktualisiert den Wert von $nummer.
            if (!$nummer) { http_response_code(400); echo 'Keine Nutzernummer angegeben'; return; } // Prüft die angegebene Bedingung.
            Logger::info("Action delete_user: ID=$nummer"); // Schreibt eine informative Meldung in das Protokoll.
            if (!loesche_userID((int)$nummer)) { http_response_code(400); echo 'DB - Fehler'; return; } // Prüft die angegebene Bedingung.
            echo 'Erfolg'; // Gibt den angegebenen Inhalt aus.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'delete_swimmer') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            $nummer = $data['nummer'] ?? null; // Speichert oder aktualisiert den Wert von $nummer.
            if (!$nummer) { http_response_code(400); echo 'Keine Schwimmernummer angegeben'; return; } // Prüft die angegebene Bedingung.
            Logger::info("Action delete_swimmer: Nummer=$nummer"); // Schreibt eine informative Meldung in das Protokoll.
            if (!loesche_schwimmer((int)$nummer)) { http_response_code(400); echo 'DB - Fehler'; return; } // Prüft die angegebene Bedingung.
            echo 'Erfolg'; // Gibt den angegebenen Inhalt aus.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'edit_swimmer') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            $nummer = $data['nummer'] ?? null; // Speichert oder aktualisiert den Wert von $nummer.
            if (!$nummer) { http_response_code(400); echo 'Keine Schwimmernummer angegeben'; return; } // Prüft die angegebene Bedingung.
            $felder = []; // Speichert oder aktualisiert den Wert von $felder.
            if (isset($data['vorname']))    $felder['vorname']    = trim($data['vorname']); // Prüft die angegebene Bedingung.
            if (isset($data['nachname']))   $felder['nachname']   = trim($data['nachname']); // Prüft die angegebene Bedingung.
            if (isset($data['gruppe']))     $felder['gruppe']     = trim($data['gruppe']); // Prüft die angegebene Bedingung.
            if (isset($data['istKind']))    $felder['istKind']    = in_array($data['istKind'], [true, 1, '1', 'true', 'True'], true) ? 1 : 0; // Prüft die angegebene Bedingung.
            if (isset($data['bahnanzahl'])) $felder['bahnanzahl'] = (int)$data['bahnanzahl']; // Prüft die angegebene Bedingung.
            if (empty($felder)) { http_response_code(400); echo 'Keine Felder zum Ändern angegeben'; return; } // Prüft die angegebene Bedingung.
            Logger::info("Schwimmer $nummer wird bearbeitet: " . json_encode($felder, JSON_UNESCAPED_UNICODE)); // Schreibt eine informative Meldung in das Protokoll.
            if (!update_schwimmer((int)$nummer, $felder)) { http_response_code(400); echo 'DB - Fehler'; return; } // Prüft die angegebene Bedingung.
            echo 'Erfolg'; // Gibt den angegebenen Inhalt aus.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'edit_user') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            $user_id = $data['id'] ?? null; // Speichert oder aktualisiert den Wert von $user_id.
            if (!$user_id) { http_response_code(400); echo 'Keine Benutzer-ID angegeben'; return; } // Prüft die angegebene Bedingung.
            $felder = []; // Speichert oder aktualisiert den Wert von $felder.
            if (isset($data['name']))  $felder['name']  = trim($data['name']); // Prüft die angegebene Bedingung.
            if (isset($data['admin'])) $felder['admin'] = in_array($data['admin'], [true, 1, '1', 'true', 'True'], true) ? 1 : 0; // Prüft die angegebene Bedingung.
            if (isset($data['passwort']) && trim($data['passwort']) !== '') { // Prüft die angegebene Bedingung.
                $felder['passwort'] = password_hash(trim($data['passwort']), PASSWORD_DEFAULT); // Speichert oder aktualisiert den Wert von $felder.
            } // Schließt den aktuellen Codeblock.
            if (empty($felder)) { http_response_code(400); echo 'Keine Felder zum Ändern angegeben'; return; } // Prüft die angegebene Bedingung.
            $logFelder = array_filter($felder, fn($k) => $k !== 'passwort', ARRAY_FILTER_USE_KEY); // Speichert oder aktualisiert den Wert von $logFelder.
            Logger::info("Benutzer $user_id wird bearbeitet: " . json_encode($logFelder, JSON_UNESCAPED_UNICODE)); // Schreibt eine informative Meldung in das Protokoll.
            if (!update_benutzer_by_id((int)$user_id, $felder)) { http_response_code(400); echo 'DB - Fehler'; return; } // Prüft die angegebene Bedingung.
            echo 'Erfolg'; // Gibt den angegebenen Inhalt aus.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'get_table_benutzer') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            Logger::info("Tabelle benutzer wird abgerufen"); // Schreibt eine informative Meldung in das Protokoll.
            json_response(liste_tabelle('benutzer')); // Gibt die Daten als JSON-Antwort zurück.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.
        } elseif ($action === 'get_table_clients') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            Logger::info("Tabelle clients wird abgerufen"); // Schreibt eine informative Meldung in das Protokoll.
            json_response(liste_tabelle('clients')); // Gibt die Daten als JSON-Antwort zurück.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.
        } elseif ($action === 'get_table_swimmer') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            Logger::info("Tabelle schwimmer wird abgerufen"); // Schreibt eine informative Meldung in das Protokoll.
            json_response(liste_tabelle('schwimmer')); // Gibt die Daten als JSON-Antwort zurück.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.
        } elseif ($action === 'get_table_actions') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            Logger::info("Tabelle actions wird abgerufen"); // Schreibt eine informative Meldung in das Protokoll.
            json_response(liste_tabelle('actions')); // Gibt die Daten als JSON-Antwort zurück.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'get_table_actions_paged') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            $limit  = (int)($data['limit'] ?? 50); // Speichert oder aktualisiert den Wert von $limit.
            $page   = (int)($data['page']  ?? 1); // Speichert oder aktualisiert den Wert von $page.
            $offset = ($page - 1) * $limit; // Speichert oder aktualisiert den Wert von $offset.
            Logger::info("Tabelle actions paginiert: Seite $page, Limit $limit, Offset $offset"); // Schreibt eine informative Meldung in das Protokoll.
            $rows   = liste_tabelle_paged('actions', $limit, $offset); // Speichert oder aktualisiert den Wert von $rows.
            $total  = count_tabelle('actions'); // Speichert oder aktualisiert den Wert von $total.
            json_response(['data' => $rows, 'total' => $total, 'page' => $page, 'limit' => $limit]); // Gibt die Daten als JSON-Antwort zurück.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'get_swimmer_log') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            $nummer   = (int)($data['nummer'] ?? 0); // Speichert oder aktualisiert den Wert von $nummer.
            $schwimmer = lies_schwimmer($nummer); // Speichert oder aktualisiert den Wert von $schwimmer.
            $actions   = finde_actions_by_schwimmer_nummer($nummer); // Speichert oder aktualisiert den Wert von $actions.
            json_response(['schwimmer' => $schwimmer, 'actions' => $actions]); // Gibt die Daten als JSON-Antwort zurück.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'get_checkAnzahlTable') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            Logger::info("Tabelle checkAnzahlen wird abgerufen"); // Schreibt eine informative Meldung in das Protokoll.
            json_response(checkBahnenAnzahlen()); // Gibt die Daten als JSON-Antwort zurück.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'import_schwimmer') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            global $db; // Macht die angegebenen globalen Variablen verfügbar.
            $schwimmer_liste = $data['data'] ?? []; // Speichert oder aktualisiert den Wert von $schwimmer_liste.
            if (!is_array($schwimmer_liste)) { // Prüft die angegebene Bedingung.
                json_response(['error' => 'Datenformat ungültig'], 400); return; // Gibt die Daten als JSON-Antwort zurück.
            } // Schließt den aktuellen Codeblock.
            Logger::info("Schwimmer werden importiert - Daten enthalten " . count($schwimmer_liste) . " Schwimmer"); // Schreibt eine informative Meldung in das Protokoll.
            $db->setBegin(true); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
            $validierte = []; // Speichert oder aktualisiert den Wert von $validierte.
            foreach ($schwimmer_liste as $s) { // Durchläuft die Elemente der angegebenen Sammlung.
                $nummer  = $s['nummer'] ?? null; // Speichert oder aktualisiert den Wert von $nummer.
                $vorname = $s['vorname'] ?? null; // Speichert oder aktualisiert den Wert von $vorname.
                if ($vorname === 0 || $vorname === '0') $vorname = null; // Prüft die angegebene Bedingung.
                if (!$nummer || !$vorname) continue; // Prüft die angegebene Bedingung.
                $nachname = $s['nachname'] ?? null; // Speichert oder aktualisiert den Wert von $nachname.
                $istKind  = $s['istKind'] ?? null; // Speichert oder aktualisiert den Wert von $istKind.
                $istErw   = $s['istErw'] ?? null; // Speichert oder aktualisiert den Wert von $istErw.
                if ($istKind && !in_array($istKind, [0, '0'], true)) $istKind = 1; // Prüft die angegebene Bedingung.
                if ($istErw && $istKind != 1 && ($istErw == 0 || $istErw === '0' || $istErw === 'Nein')) $istKind = 1; // Prüft die angegebene Bedingung.
                $gruppe = $s['gruppe'] ?? null; // Speichert oder aktualisiert den Wert von $gruppe.
                if ($gruppe === 0 || $gruppe === '0') $gruppe = null; // Prüft die angegebene Bedingung.
                $args = array_filter([ // Speichert oder aktualisiert den Wert von $args.
                    'erstellt_von_client_id' => $_SESSION['clientID'] ?? 0, // Übergibt diesen Textwert an den umgebenden Aufruf.
                    'vorname'  => $vorname, // Übergibt diesen Textwert an den umgebenden Aufruf.
                    'nachname' => $nachname, // Übergibt diesen Textwert an den umgebenden Aufruf.
                    'istKind'  => $istKind, // Übergibt diesen Textwert an den umgebenden Aufruf.
                    'gruppe'   => $gruppe, // Übergibt diesen Textwert an den umgebenden Aufruf.
                ], fn($v) => $v !== null); // Führt den Aufruf fn mit den angegebenen Werten aus.
                if (insertOrUpdateSchwimmer((int)$nummer, $args)) { // Prüft die angegebene Bedingung.
                    $validierte[] = $args; // Speichert oder aktualisiert den Wert von $validierte.
                } // Schließt den aktuellen Codeblock.
            } // Schließt den aktuellen Codeblock.
            $db->setBegin(false); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
            Logger::info("Importiert wurden " . count($validierte) . " Schwimmer"); // Schreibt eine informative Meldung in das Protokoll.
            json_response(['status' => 'ok', 'importiert' => count($validierte)]); // Gibt die Daten als JSON-Antwort zurück.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action === 'import_benutzer') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            $benutzer_liste = $data['data'] ?? []; // Speichert oder aktualisiert den Wert von $benutzer_liste.
            if (!is_array($benutzer_liste)) { // Prüft die angegebene Bedingung.
                json_response(['error' => 'Datenformat ungültig'], 400); return; // Gibt die Daten als JSON-Antwort zurück.
            } // Schließt den aktuellen Codeblock.
            Logger::info("Benutzer werden importiert - " . count($benutzer_liste) . " Einträge"); // Schreibt eine informative Meldung in das Protokoll.
            $neu = 0; $aktualisiert = 0; // Speichert oder aktualisiert den Wert von $neu.
            foreach ($benutzer_liste as $b) { // Durchläuft die Elemente der angegebenen Sammlung.
                $benutzername = strtolower(trim($b['benutzername'] ?? '')); // Speichert oder aktualisiert den Wert von $benutzername.
                if (!$benutzername) continue; // Prüft die angegebene Bedingung.
                $name     = trim($b['name'] ?? '') ?: $benutzername; // Speichert oder aktualisiert den Wert von $name.
                $passwort = trim($b['passwort'] ?? ''); // Speichert oder aktualisiert den Wert von $passwort.
                $is_admin = in_array($b['admin'] ?? '0', [1, '1', 'true', 'True', true], true); // Speichert oder aktualisiert den Wert von $is_admin.
                $vorhandener = finde_benutzer_by_username($benutzername); // Speichert oder aktualisiert den Wert von $vorhandener.
                if ($vorhandener) { // Prüft die angegebene Bedingung.
                    update_benutzer($benutzername, $name, (int)$is_admin); // Führt den Aufruf update_benutzer mit den angegebenen Werten aus.
                    if ($passwort) passwort_aendern($benutzername, $passwort); // Prüft die angegebene Bedingung.
                    $aktualisiert++; // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
                } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                    $pw = $passwort ?: generiere_passwort(); // Speichert oder aktualisiert den Wert von $pw.
                    erstelle_benutzer($name, $benutzername, $pw, $is_admin); // Legt den angegebenen Benutzer an.
                    $neu++; // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
                } // Schließt den aktuellen Codeblock.
            } // Schließt den aktuellen Codeblock.
            Logger::info("Benutzer-Import: $neu neu, $aktualisiert aktualisiert"); // Schreibt eine informative Meldung in das Protokoll.
            json_response(['status' => 'ok', 'importiert' => $neu + $aktualisiert, 'neu' => $neu, 'aktualisiert' => $aktualisiert]); // Gibt die Daten als JSON-Antwort zurück.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.

        } elseif ($action) { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            Logger::error("Unbekannte Admin-Action: $action"); // Protokolliert einen Fehler.
            http_response_code(400); echo "Unknown Action $action"; // Setzt den HTTP-Statuscode der Antwort.
            return; // Gibt den berechneten Wert zurück und beendet die Funktion.
        } // Schließt den aktuellen Codeblock.
    } // Schließt den aktuellen Codeblock.

    render_template('admin', [ // Rendert die angegebene Vorlage mit ihren Variablen.
        'user_role'      => $_SESSION['user_role'] ?? '', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'userrealname'   => $_SESSION['realname']  ?? 'Unbekannt', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'username'       => $_SESSION['user']       ?? 'unknown', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'clientID'       => $_SESSION['clientID']   ?? '--', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'schwimmerNrLen' => $config['laenge_schwimmerNr_digits'], // Übergibt diesen Textwert an den umgebenden Aufruf.
    ]); // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
} // Schließt den aktuellen Codeblock.

function handle_v1(): void { // Definiert die Funktion handle_v1.
    global $config; // Macht die angegebenen globalen Variablen verfügbar.
    render_template('index_v1', [ // Rendert die angegebene Vorlage mit ihren Variablen.
        'user_role'    => $_SESSION['user_role'] ?? '', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'userrealname' => $_SESSION['realname']  ?? 'Unbekannt', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'username'     => $_SESSION['user']       ?? 'unknown', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'clientID'     => $_SESSION['clientID']   ?? '--', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'debugfunktion' => ($_GET['dbgfkt'] ?? '') === 'true', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'card_font_size' => $_GET['size'] ?? '5', // Übergibt diesen Textwert an den umgebenden Aufruf.
    ]); // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
} // Schließt den aktuellen Codeblock.

function handle_v2(): void { // Definiert die Funktion handle_v2.
    global $config; // Macht die angegebenen globalen Variablen verfügbar.
    render_template('index_v2', [ // Rendert die angegebene Vorlage mit ihren Variablen.
        'user_role'       => $_SESSION['user_role'] ?? '', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'userrealname'    => $_SESSION['realname']  ?? 'Unbekannt', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'username'        => $_SESSION['user']       ?? 'unknown', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'clientID'        => $_SESSION['clientID']   ?? '--', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'debugfunktion'   => ($_GET['dbgfkt'] ?? '') === 'true', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'card_font_size'  => $_GET['size'] ?? '5', // Übergibt diesen Textwert an den umgebenden Aufruf.
        'mobile_cards_col' => $config['mobile_cards_col'] ?? 2, // Übergibt diesen Textwert an den umgebenden Aufruf.
    ]); // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
} // Schließt den aktuellen Codeblock.

function handle_main_js(): void { // Definiert die Funktion handle_main_js.
    global $config; // Macht die angegebenen globalen Variablen verfügbar.
    header('Content-Type: application/javascript; charset=utf-8'); // Setzt den HTTP-Header für die Antwort.
    $js = file_get_contents(__DIR__ . '/../flask_templates/main.js'); // Speichert oder aktualisiert den Wert von $js.
    $js = str_replace('{{schwimmerNrLen}}', $config['laenge_schwimmerNr_digits'], $js); // Speichert oder aktualisiert den Wert von $js.
    echo $js; // Gibt den angegebenen Inhalt aus.
} // Schließt den aktuellen Codeblock.

function handle_main_v2_js(): void { // Definiert die Funktion handle_main_v2_js.
    global $config; // Macht die angegebenen globalen Variablen verfügbar.
    header('Content-Type: application/javascript; charset=utf-8'); // Setzt den HTTP-Header für die Antwort.
    $js = file_get_contents(__DIR__ . '/../flask_templates/main_v2.js'); // Speichert oder aktualisiert den Wert von $js.
    $js = str_replace('{{schwimmerNrLen}}', $config['laenge_schwimmerNr_digits'], $js); // Speichert oder aktualisiert den Wert von $js.
    $js = str_replace('{{fadeTime}}',       $config['fade_time_s'] ?? 0,          $js); // Speichert oder aktualisiert den Wert von $js.
    echo $js; // Gibt den angegebenen Inhalt aus.
} // Schließt den aktuellen Codeblock.

function handle_view_js(): void { // Definiert die Funktion handle_view_js.
    global $config; // Macht die angegebenen globalen Variablen verfügbar.
    header('Content-Type: application/javascript; charset=utf-8'); // Setzt den HTTP-Header für die Antwort.
    $js = file_get_contents(__DIR__ . '/../flask_templates/view.js'); // Speichert oder aktualisiert den Wert von $js.
    $js = str_replace('{{bahnlaenge}}',           $config['laenge_bahn_m'],                          $js); // Speichert oder aktualisiert den Wert von $js.
    $js = str_replace('{{startzeit}}',            $config['startzeit'] ?? '2000-01-01T00:00:00Z',    $js); // Speichert oder aktualisiert den Wert von $js.
    $js = str_replace('{{swimmer_list_interval}}', $config['swimmer_list_update_interval_s'] ?? 60,   $js); // Speichert oder aktualisiert den Wert von $js.
    echo $js; // Gibt den angegebenen Inhalt aus.
} // Schließt den aktuellen Codeblock.

function handle_view2_js(): void { // Definiert die Funktion handle_view2_js.
    global $config; // Macht die angegebenen globalen Variablen verfügbar.
    header('Content-Type: application/javascript; charset=utf-8'); // Setzt den HTTP-Header für die Antwort.
    $js = file_get_contents(__DIR__ . '/../flask_templates/view2.js'); // Speichert oder aktualisiert den Wert von $js.
    $js = str_replace('{{bahnlaenge}}',            $config['laenge_bahn_m'],                          $js); // Speichert oder aktualisiert den Wert von $js.
    $js = str_replace('{{page_interval}}',         $config['view2_page_interval_s'] ?? 10,            $js); // Speichert oder aktualisiert den Wert von $js.
    $js = str_replace('{{startzeit}}',             $config['startzeit'] ?? '2000-01-01T00:00:00Z',    $js); // Speichert oder aktualisiert den Wert von $js.
    $js = str_replace('{{swimmer_list_interval}}', $config['swimmer_list_update_interval_s'] ?? 60,   $js); // Speichert oder aktualisiert den Wert von $js.
    echo $js; // Gibt den angegebenen Inhalt aus.
} // Schließt den aktuellen Codeblock.

function handle_view(): void { // Definiert die Funktion handle_view.
    serve_static('/view.html'); // Führt den Aufruf serve_static mit den angegebenen Werten aus.
} // Schließt den aktuellen Codeblock.

function handle_view2(): void { // Definiert die Funktion handle_view2.
    serve_static('/view2.html'); // Führt den Aufruf serve_static mit den angegebenen Werten aus.
} // Schließt den aktuellen Codeblock.

function handle_api_ips(): void { // Definiert die Funktion handle_api_ips.
    json_response(get_all_ips()); // Gibt die Daten als JSON-Antwort zurück.
} // Schließt den aktuellen Codeblock.

function handle_show_qr(): void { // Definiert die Funktion handle_show_qr.
    $myip   = get_all_ips()[0]; // Speichert oder aktualisiert den Wert von $myip.
    $ip_url = $_GET['ip'] ?? "http://$myip:8080"; // Speichert oder aktualisiert den Wert von $ip_url.
    render_template('qr', ['ip_url' => htmlspecialchars($ip_url, ENT_QUOTES)]); // Rendert die angegebene Vorlage mit ihren Variablen.
} // Schließt den aktuellen Codeblock.

function handle_action(): void { // Definiert die Funktion handle_action.
    global $db; // Macht die angegebenen globalen Variablen verfügbar.
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') { // Prüft die angegebene Bedingung.
        http_response_code(405); return; // Setzt den HTTP-Statuscode der Antwort.
    } // Schließt den aktuellen Codeblock.
    try { // Beginnt einen Block mit Fehlerbehandlung.
        $clientid = $_SESSION['clientID'] ?? -1; // Speichert oder aktualisiert den Wert von $clientid.
        $user_id  = (int)($_SESSION['user_id'] ?? 0); // Speichert oder aktualisiert den Wert von $user_id.
        $actions  = json_decode(file_get_contents('php://input'), true); // Speichert oder aktualisiert den Wert von $actions.
        if (!is_array($actions)) { http_response_code(400); echo 'Ungültige JSON-Daten'; return; } // Prüft die angegebene Bedingung.

        $results = []; // Speichert oder aktualisiert den Wert von $results.
        $updates = []; // Speichert oder aktualisiert den Wert von $updates.

        $db->setBegin(true); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.

        foreach ($actions as $action) { // Durchläuft die Elemente der angegebenen Sammlung.
            $kommando  = $action['kommando']  ?? null; // Speichert oder aktualisiert den Wert von $kommando.
            $parameter = $action['parameter'] ?? []; // Speichert oder aktualisiert den Wert von $parameter.
            $timestamp = $action['timestamp'] ?? ''; // Speichert oder aktualisiert den Wert von $timestamp.

            if ($kommando === 'ADD') { // Prüft die angegebene Bedingung.
                $anz = erstelle_action($user_id, (int)$clientid, (string)$timestamp, 'ADD', json_encode($parameter)); // Speichert oder aktualisiert den Wert von $anz.
                Logger::debug("Aktion ist eingetragen: " . ($anz > 0 ? 'NEW' : 'EXISTED')); // Schreibt eine Debug-Meldung in das Protokoll.
                if ($anz > 0) { // Prüft die angegebene Bedingung.
                    try { // Beginnt einen Block mit Fehlerbehandlung.
                        $nummer  = (int)$parameter[0]; // Speichert oder aktualisiert den Wert von $nummer.
                        $anzahl  = (int)$parameter[1]; // Speichert oder aktualisiert den Wert von $anzahl.
                        $bahnnr  = isset($parameter[2]) ? (int)$parameter[2] : 0; // Speichert oder aktualisiert den Wert von $bahnnr.
                        if ($nummer > 0) { // Prüft die angegebene Bedingung.
                            Logger::info("ADD wird ausgeführt: Schwimmer $nummer, Anzahl $anzahl, BahnNr $bahnnr"); // Schreibt eine informative Meldung in das Protokoll.
                            aendere_bahnanzahl_um($nummer, $anzahl, (int)$clientid, $bahnnr); // Passt die Bahnenzahl des Schwimmers an.
                            Logger::debug("ADD ist ausgeführt"); // Schreibt eine Debug-Meldung in das Protokoll.
                            $results[] = ['kommando' => 'ADD', 'status' => 'erfolgreich', 'nummer' => $nummer, 'anzahl' => $anzahl]; // Speichert oder aktualisiert den Wert von $results.
                        } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                            Logger::error("ADD nicht ausgeführt für ungültige Schwimmernummer $nummer"); // Protokolliert einen Fehler.
                            $results[] = ['kommando' => 'ADD', 'status' => "ungültige Schwimmernummer: $nummer", 'nummer' => $nummer, 'anzahl' => $anzahl]; // Speichert oder aktualisiert den Wert von $results.
                        } // Schließt den aktuellen Codeblock.
                        $updates[] = lies_schwimmer($nummer); // Speichert oder aktualisiert den Wert von $updates.
                    } catch (Exception $e) { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                        Logger::info("Fehler bei ADD-Parametern: " . $e->getMessage()); // Schreibt eine informative Meldung in das Protokoll.
                        $results[] = ['kommando' => 'ADD', 'status' => 'ungültige Parameter: ' . $e->getMessage()]; // Speichert oder aktualisiert den Wert von $results.
                    } // Schließt den aktuellen Codeblock.
                } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                    $results[] = ['kommando' => 'ADD', 'parameter' => $parameter, 'status' => 'existierte bereits']; // Speichert oder aktualisiert den Wert von $results.
                } // Schließt den aktuellen Codeblock.

            } elseif ($kommando === 'GETB') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                try { // Beginnt einen Block mit Fehlerbehandlung.
                    Logger::info("Schwimmer der Bahnen " . json_encode($parameter) . " werden von Client-ID: $clientid abgerufen"); // Schreibt eine informative Meldung in das Protokoll.
                    foreach ($parameter as $bahnnr) { // Durchläuft die Elemente der angegebenen Sammlung.
                        $updates = array_merge($updates, lies_schwimmer_vonBahn((int)$bahnnr)); // Speichert oder aktualisiert den Wert von $updates.
                    } // Schließt den aktuellen Codeblock.
                    $results[] = ['kommando' => 'GETB', 'status' => 'erfolgreich', 'bahnen' => $parameter]; // Speichert oder aktualisiert den Wert von $results.
                } catch (Exception $e) { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                    Logger::info("Fehler bei GETB-Parametern: " . $e->getMessage()); // Schreibt eine informative Meldung in das Protokoll.
                    $results[] = ['kommando' => 'GETB', 'status' => 'ungültige Parameter: ' . $e->getMessage()]; // Speichert oder aktualisiert den Wert von $results.
                } // Schließt den aktuellen Codeblock.

            } elseif ($kommando === 'GET') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                Logger::info("Tabelle schwimmer wird von Client-ID: $clientid abgerufen"); // Schreibt eine informative Meldung in das Protokoll.
                if ($parameter === []) { // Prüft die angegebene Bedingung.
                    $updates = liste_tabelle('schwimmer'); // Speichert oder aktualisiert den Wert von $updates.
                } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                    $swimmer = lies_schwimmer((int)$parameter[0]); // Speichert oder aktualisiert den Wert von $swimmer.
                    if ($swimmer !== null) { // Prüft die angegebene Bedingung.
                        $updates = [$swimmer]; // Speichert oder aktualisiert den Wert von $updates.
                    } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                        Logger::info("GET: Schwimmer " . (int)$parameter[0] . " nicht gefunden"); // Schreibt eine informative Meldung in das Protokoll.
                    } // Schließt den aktuellen Codeblock.
                } // Schließt den aktuellen Codeblock.

            } elseif ($kommando === 'VIEW') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                $db->setBegin(false); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
                if (in_array('update_swimmer', $parameter, true)) { // Prüft die angegebene Bedingung.
                    json_response(['swimmerMap' => liste_tabelle('schwimmer')]); // Gibt die Daten als JSON-Antwort zurück.
                } elseif (count($parameter) > 0) { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                    json_response(['actions' => finde_actions_after_timestamp($parameter[0])]); // Gibt die Daten als JSON-Antwort zurück.
                } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                    json_response([ // Gibt die Daten als JSON-Antwort zurück.
                        'swimmerMap' => liste_tabelle('schwimmer'), // Übergibt diesen Textwert an den umgebenden Aufruf.
                        'actions'    => liste_tabelle('actions'), // Übergibt diesen Textwert an den umgebenden Aufruf.
                    ]); // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
                } // Schließt den aktuellen Codeblock.
                return; // Gibt den berechneten Wert zurück und beendet die Funktion.

            } elseif ($kommando === 'ACT') { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                try { // Beginnt einen Block mit Fehlerbehandlung.
                    $nummer = (int)$parameter[0]; // Speichert oder aktualisiert den Wert von $nummer.
                    $value  = (int)$parameter[1]; // Speichert oder aktualisiert den Wert von $value.
                    erstelle_action($user_id, (int)$clientid, (string)$timestamp, 'ACT', json_encode($parameter)); // Speichert die angegebene Aktion.
                    if (update_schwimmer($nummer, ['aktiv' => $value])) { // Prüft die angegebene Bedingung.
                        Logger::info("ACT ausgeführt: Schwimmer $nummer erhält Aktivitätswert $value"); // Schreibt eine informative Meldung in das Protokoll.
                        $results[] = ['kommando' => 'ACT', 'status' => 'erfolgreich', 'nummer' => $nummer, 'value' => $value]; // Speichert oder aktualisiert den Wert von $results.
                    } elseif (lies_schwimmer($nummer) === null) { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                        $status = ($value === 0) ? 'erfolgreich' : 'nicht gefunden'; // Speichert oder aktualisiert den Wert von $status.
                        Logger::info("ACT: Schwimmer $nummer nicht gefunden – status=$status (value=$value)"); // Schreibt eine informative Meldung in das Protokoll.
                        $results[] = ['kommando' => 'ACT', 'status' => $status, 'nummer' => $nummer, 'value' => $value]; // Speichert oder aktualisiert den Wert von $results.
                    } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                        Logger::error("ACT: Schwimmer $nummer konnte nicht aktualisiert werden"); // Protokolliert einen Fehler.
                        $results[] = ['kommando' => 'ACT', 'status' => 'FEHLER', 'nummer' => $nummer, 'value' => $value]; // Speichert oder aktualisiert den Wert von $results.
                    } // Schließt den aktuellen Codeblock.
                } catch (\Throwable $e) { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                    Logger::info("Fehler bei ACT-Parametern: " . $e->getMessage()); // Schreibt eine informative Meldung in das Protokoll.
                    $results[] = ['kommando' => 'ACT', 'status' => 'ungültige Parameter: ' . $e->getMessage()]; // Speichert oder aktualisiert den Wert von $results.
                } // Schließt den aktuellen Codeblock.
            } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
                Logger::debug("Unbekanntes Kommando: $kommando"); // Schreibt eine Debug-Meldung in das Protokoll.
            } // Schließt den aktuellen Codeblock.
        } // Schließt den aktuellen Codeblock.

        $db->setBegin(false); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
        json_response(['results' => $results, 'updates' => $updates]); // Gibt die Daten als JSON-Antwort zurück.

    } catch (\Throwable $e) { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
        Logger::error("Fehler beim Verarbeiten der Actions - rollback: " . $e->getMessage()); // Protokolliert einen Fehler.
        $db->rollback(); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
        Logger::info("Rollback der DB-Veränderungen aufgrund eines Fehlers"); // Schreibt eine informative Meldung in das Protokoll.
        http_response_code(400); // Setzt den HTTP-Statuscode der Antwort.
        echo 'Fehler'; // Gibt den angegebenen Inhalt aus.
    } // Schließt den aktuellen Codeblock.
} // Schließt den aktuellen Codeblock.
