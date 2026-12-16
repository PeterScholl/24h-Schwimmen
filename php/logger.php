<?php // Öffnet den PHP-Codebereich.
class Logger { // Definiert die Klasse Logger.
    const DEBUG = 0; // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
    const INFO  = 1; // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
    const ERROR = 2; // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.

    private static string $logFile      = ''; // Speichert oder aktualisiert den Wert von $logFile.
    private static int    $fileLevel    = self::DEBUG; // Speichert oder aktualisiert den Wert von $fileLevel.
    private static int    $consoleLevel = self::INFO; // Speichert oder aktualisiert den Wert von $consoleLevel.

    public static function init(string $logFile): void { // Definiert die Funktion init.
        self::$logFile = $logFile; // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
        $dir = dirname($logFile); // Speichert oder aktualisiert den Wert von $dir.
        if ($dir && !is_dir($dir)) { // Prüft die angegebene Bedingung.
            mkdir($dir, 0755, true); // Führt den Aufruf mkdir mit den angegebenen Werten aus.
        } // Schließt den aktuellen Codeblock.
    } // Schließt den aktuellen Codeblock.

    private static function write(int $level, string $levelName, string $msg): void { // Definiert die Funktion write.
        $line = date('Y-m-d H:i:s') . " - $levelName - $msg"; // Speichert oder aktualisiert den Wert von $line.
        if (self::$logFile && $level >= self::$fileLevel) { // Prüft die angegebene Bedingung.
            file_put_contents(self::$logFile, $line . "\n", FILE_APPEND | LOCK_EX); // Schreibt den Inhalt in die angegebene Datei.
        } // Schließt den aktuellen Codeblock.
        if ($level >= self::$consoleLevel) { // Prüft die angegebene Bedingung.
            error_log($line); // Führt den Aufruf error_log mit den angegebenen Werten aus.
        } // Schließt den aktuellen Codeblock.
    } // Schließt den aktuellen Codeblock.

    public static function debug(string $msg): void { self::write(self::DEBUG, 'DEBUG', $msg); } // Definiert die Funktion debug.
    public static function info(string $msg): void  { self::write(self::INFO,  'INFO',  $msg); } // Definiert die Funktion info.
    public static function error(string $msg): void { self::write(self::ERROR, 'ERROR', $msg); } // Definiert die Funktion error.
} // Schließt den aktuellen Codeblock.
