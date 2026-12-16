<?php // Öffnet den PHP-Codebereich.
$configPath = __DIR__ . '/../config.json'; // Speichert oder aktualisiert den Wert von $configPath.
$configJson = file_get_contents($configPath); // Speichert oder aktualisiert den Wert von $configJson.
if ($configJson === false) { // Prüft die angegebene Bedingung.
    http_response_code(500); // Setzt den HTTP-Statuscode der Antwort.
    die('Konfigurationsdatei nicht lesbar: ' . $configPath); // Beendet die Ausführung mit der angegebenen Meldung.
} // Schließt den aktuellen Codeblock.
$config = json_decode($configJson, true); // Speichert oder aktualisiert den Wert von $config.
if ($config === null) { // Prüft die angegebene Bedingung.
    http_response_code(500); // Setzt den HTTP-Statuscode der Antwort.
    die('Fehler beim JSON-Decode der Konfiguration: ' . json_last_error_msg()); // Beendet die Ausführung mit der angegebenen Meldung.
} // Schließt den aktuellen Codeblock.
