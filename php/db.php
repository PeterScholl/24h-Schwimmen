<?php // Öffnet den PHP-Codebereich.
class Database { // Definiert die Klasse Database.
    public PDO $pdo; // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
    public bool $begin = false; // Speichert oder aktualisiert den Wert von $begin.

    public function __construct(string $dsn, string $user, string $pass) { // Definiert die Funktion __construct.
        $this->pdo = new PDO($dsn, $user, $pass, [ // Speichert oder aktualisiert den Wert von $this.
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
        ]); // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
    } // Schließt den aktuellen Codeblock.

    public function execute(string $query, array $params = []): ?PDOStatement { // Definiert die Funktion execute.
        try { // Beginnt einen Block mit Fehlerbehandlung.
            $stmt = $this->pdo->prepare($query); // Speichert oder aktualisiert den Wert von $stmt.
            foreach ($params as $i => $v) { // Durchläuft die Elemente der angegebenen Sammlung.
                $type = is_int($v) ? PDO::PARAM_INT : PDO::PARAM_STR; // Speichert oder aktualisiert den Wert von $type.
                $stmt->bindValue($i + 1, $v, $type); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
            } // Schließt den aktuellen Codeblock.
            $stmt->execute(); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
            return $stmt; // Gibt den berechneten Wert zurück und beendet die Funktion.
        } catch (PDOException $e) { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            Logger::error(sprintf('DB-Fehler: %s | Query: %s | Params: %s', // Protokolliert einen Fehler.
                $e->getMessage(), // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
                preg_replace('/\s+/', ' ', $query), // Führt den Aufruf preg_replace mit den angegebenen Werten aus.
                json_encode($params, JSON_UNESCAPED_UNICODE) // Wandelt PHP-Daten in JSON-Text um.
            )); // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
            return null; // Gibt den berechneten Wert zurück und beendet die Funktion.
        } // Schließt den aktuellen Codeblock.
    } // Schließt den aktuellen Codeblock.

    public function fetchAll(string $query, array $params = []): array { // Definiert die Funktion fetchAll.
        $stmt = $this->execute($query, $params); // Speichert oder aktualisiert den Wert von $stmt.
        return $stmt ? $stmt->fetchAll() : []; // Gibt den berechneten Wert zurück und beendet die Funktion.
    } // Schließt den aktuellen Codeblock.

    public function fetchOne(string $query, array $params = []): ?array { // Definiert die Funktion fetchOne.
        $stmt = $this->execute($query, $params); // Speichert oder aktualisiert den Wert von $stmt.
        if (!$stmt) return null; // Prüft die angegebene Bedingung.
        $row = $stmt->fetch(); // Speichert oder aktualisiert den Wert von $row.
        return $row ?: null; // Gibt den berechneten Wert zurück und beendet die Funktion.
    } // Schließt den aktuellen Codeblock.

    public function lastInsertId(): int { // Definiert die Funktion lastInsertId.
        return (int)$this->pdo->lastInsertId(); // Gibt den berechneten Wert zurück und beendet die Funktion.
    } // Schließt den aktuellen Codeblock.

    public function setBegin(bool $value): void { // Definiert die Funktion setBegin.
        if ($this->begin === $value) return; // Prüft die angegebene Bedingung.
        $this->begin = $value; // Speichert oder aktualisiert den Wert von $this.
        if ($value) { // Prüft die angegebene Bedingung.
            $this->pdo->beginTransaction(); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
        } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
            $this->pdo->commit(); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
        } // Schließt den aktuellen Codeblock.
    } // Schließt den aktuellen Codeblock.

    public function rollback(): void { // Definiert die Funktion rollback.
        if ($this->begin) { // Prüft die angegebene Bedingung.
            $this->pdo->rollBack(); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
            $this->begin = false; // Speichert oder aktualisiert den Wert von $this.
        } // Schließt den aktuellen Codeblock.
    } // Schließt den aktuellen Codeblock.
} // Schließt den aktuellen Codeblock.

$db = null; // Speichert oder aktualisiert den Wert von $db.

function getDb(): Database { // Definiert die Funktion getDb.
    global $db, $config; // Macht die angegebenen globalen Variablen verfügbar.
    if ($db === null) { // Prüft die angegebene Bedingung.
        $host    = $config['db_host'] ?? 'localhost'; // Speichert oder aktualisiert den Wert von $host.
        $name    = $config['db_name'] ?? '24h_schwimmen'; // Speichert oder aktualisiert den Wert von $name.
        $user    = $config['db_user'] ?? 'root'; // Speichert oder aktualisiert den Wert von $user.
        $pass    = $config['db_pass'] ?? ''; // Speichert oder aktualisiert den Wert von $pass.
        $charset = $config['db_charset'] ?? 'utf8mb4'; // Speichert oder aktualisiert den Wert von $charset.
        $db = new Database("mysql:host=$host;dbname=$name;charset=$charset", $user, $pass); // Speichert oder aktualisiert den Wert von $db.
    } // Schließt den aktuellen Codeblock.
    return $db; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

// =================================================== — Erläutert den anschließenden Programmabschnitt.
// DATENBANK-INITIALISIERUNG — Erläutert den anschließenden Programmabschnitt.
// =================================================== — Erläutert den anschließenden Programmabschnitt.

function init_db(): void { // Definiert die Funktion init_db.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $db->execute("CREATE TABLE IF NOT EXISTS benutzer ( -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        id          INT NOT NULL AUTO_INCREMENT PRIMARY KEY, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        name        TEXT NOT NULL, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        benutzername VARCHAR(255) UNIQUE NOT NULL, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        passwort    TEXT NOT NULL, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        admin       TINYINT(1) NOT NULL DEFAULT 0 -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"); // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.

    $db->execute("CREATE TABLE IF NOT EXISTS clients ( -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        id                      INT NOT NULL AUTO_INCREMENT PRIMARY KEY, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        ip                      TEXT NOT NULL, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        benutzer_id             INT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        zeitpunkt_letzte_aktion TEXT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        FOREIGN KEY (benutzer_id) REFERENCES benutzer(id) -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"); // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.

    $db->execute("CREATE TABLE IF NOT EXISTS schwimmer ( -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        nummer                  INT NOT NULL PRIMARY KEY, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        erstellt_von_client_id  INT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        vorname                 TEXT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        nachname                TEXT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        istKind                 INT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        gruppe                  TEXT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        bahnanzahl              INT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        strecke                 INT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        auf_bahn                INT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        aktiv                   TINYINT(1), -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        FOREIGN KEY (erstellt_von_client_id) REFERENCES clients(id) -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"); // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.

    $db->execute("CREATE TABLE IF NOT EXISTS actions ( -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        id          INT NOT NULL AUTO_INCREMENT PRIMARY KEY, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        benutzer_id INT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        client_id   INT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        zeitstempel TEXT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        kommando    TEXT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        parameter   TEXT, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        FOREIGN KEY (benutzer_id) REFERENCES benutzer(id), -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        FOREIGN KEY (client_id)   REFERENCES clients(id) -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"); // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
} // Schließt den aktuellen Codeblock.

function liste_tabelle(string $table): array { // Definiert die Funktion liste_tabelle.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    return $db->fetchAll("SELECT * FROM `$table`"); // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function count_tabelle(string $table): int { // Definiert die Funktion count_tabelle.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $row = $db->fetchOne("SELECT COUNT(*) AS cnt FROM `$table`"); // Speichert oder aktualisiert den Wert von $row.
    return $row ? (int)$row['cnt'] : 0; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function liste_tabelle_paged(string $table, int $limit, int $offset): array { // Definiert die Funktion liste_tabelle_paged.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    return $db->fetchAll( // Gibt den berechneten Wert zurück und beendet die Funktion.
        "SELECT * FROM `$table` ORDER BY id DESC LIMIT ? OFFSET ?", // Übergibt diesen Textwert an den umgebenden Aufruf.
        [$limit, $offset] // Beginnt die Auflistung der Array-Werte.
    ); // Schließt den mehrzeiligen Funktionsaufruf.
} // Schließt den aktuellen Codeblock.

function dump(): string { // Definiert die Funktion dump.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $tables = ['benutzer', 'clients', 'schwimmer', 'actions']; // Speichert oder aktualisiert den Wert von $tables.
    $sql  = "-- 24h-Schwimmen MySQL Backup\n-- " . date('Y-m-d H:i:s') . "\n\n"; // Speichert oder aktualisiert den Wert von $sql.
    $sql .= "SET FOREIGN_KEY_CHECKS=0;\n\n"; // Speichert oder aktualisiert den Wert von $sql.
    foreach ($tables as $table) { // Durchläuft die Elemente der angegebenen Sammlung.
        $rows = $db->fetchAll("SELECT * FROM `$table`"); // Speichert oder aktualisiert den Wert von $rows.
        if (empty($rows)) continue; // Prüft die angegebene Bedingung.
        $cols = array_keys($rows[0]); // Speichert oder aktualisiert den Wert von $cols.
        $colList = implode(', ', array_map(fn($c) => "`$c`", $cols)); // Speichert oder aktualisiert den Wert von $colList.
        foreach ($rows as $row) { // Durchläuft die Elemente der angegebenen Sammlung.
            $vals = array_map(function ($v) use ($db) { // Speichert oder aktualisiert den Wert von $vals.
                if ($v === null) return 'NULL'; // Prüft die angegebene Bedingung.
                return $db->pdo->quote(strval($v)); // Gibt den berechneten Wert zurück und beendet die Funktion.
            }, array_values($row)); // Führt den Aufruf array_values mit den angegebenen Werten aus.
            $sql .= "INSERT INTO `$table` ($colList) VALUES (" . implode(', ', $vals) . ");\n"; // Speichert oder aktualisiert den Wert von $sql.
        } // Schließt den aktuellen Codeblock.
        $sql .= "\n"; // Speichert oder aktualisiert den Wert von $sql.
    } // Schließt den aktuellen Codeblock.
    $sql .= "SET FOREIGN_KEY_CHECKS=1;\n"; // Speichert oder aktualisiert den Wert von $sql.
    return $sql; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

// ======================================= — Erläutert den anschließenden Programmabschnitt.
// SCHWIMMER-VERWALTUNG — Erläutert den anschließenden Programmabschnitt.
// ======================================= — Erläutert den anschließenden Programmabschnitt.

function lies_schwimmer(int $nummer): ?array { // Definiert die Funktion lies_schwimmer.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    return $db->fetchOne("SELECT * FROM schwimmer WHERE nummer = ?", [$nummer]); // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function lies_schwimmer_vonBahn(int $bahnnr): array { // Definiert die Funktion lies_schwimmer_vonBahn.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    return $db->fetchAll("SELECT * FROM schwimmer WHERE auf_bahn = ?", [$bahnnr]); // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function update_schwimmer(int $schwimmer_id, array $kwargs): bool { // Definiert die Funktion update_schwimmer.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    if (empty($kwargs)) return false; // Prüft die angegebene Bedingung.
    $sets   = implode(', ', array_map(fn($k) => "`$k` = ?", array_keys($kwargs))); // Speichert oder aktualisiert den Wert von $sets.
    $values = array_values($kwargs); // Speichert oder aktualisiert den Wert von $values.
    $values[] = $schwimmer_id; // Speichert oder aktualisiert den Wert von $values.
    $stmt = $db->execute("UPDATE schwimmer SET $sets WHERE nummer = ?", $values); // Speichert oder aktualisiert den Wert von $stmt.
    return $stmt !== null && $stmt->rowCount() > 0; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function erstelle_schwimmer( // Definiert die Funktion erstelle_schwimmer.
    int $nummer, int $erstellt_von_client_id, ?string $vorname, // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
    ?string $nachname, int $istKind, ?string $gruppe, // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
    int $bahnanzahl, int $strecke, int $auf_bahn, int $aktiv // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
): bool { // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $stmt = $db->execute( // Speichert oder aktualisiert den Wert von $stmt.
        "INSERT INTO schwimmer // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
            (nummer, erstellt_von_client_id, vorname, nachname, istKind, gruppe, bahnanzahl, strecke, auf_bahn, aktiv) // Setzt die Bedingung oder den Ausdruck des vorherigen Aufrufs fort.
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", // Führt den Aufruf VALUES mit den angegebenen Werten aus.
        [$nummer, $erstellt_von_client_id, $vorname, $nachname, $istKind, $gruppe, $bahnanzahl, $strecke, $auf_bahn, $aktiv] // Beginnt die Auflistung der Array-Werte.
    ); // Schließt den mehrzeiligen Funktionsaufruf.
    return $stmt !== null; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function insertOrUpdateSchwimmer(int $nummer, array $kwargs): bool { // Definiert die Funktion insertOrUpdateSchwimmer.
    if (update_schwimmer($nummer, $kwargs)) { // Prüft die angegebene Bedingung.
        return true; // Gibt den berechneten Wert zurück und beendet die Funktion.
    } // Schließt den aktuellen Codeblock.
    return erstelle_schwimmer( // Gibt den berechneten Wert zurück und beendet die Funktion.
        $nummer, // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
        (int)($kwargs['erstellt_von_client_id'] ?? 0), // Setzt die Bedingung oder den Ausdruck des vorherigen Aufrufs fort.
        $kwargs['vorname']  ?? "Schwimmer $nummer", // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
        $kwargs['nachname'] ?? '-', // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
        (int)($kwargs['istKind']    ?? 0), // Setzt die Bedingung oder den Ausdruck des vorherigen Aufrufs fort.
        $kwargs['gruppe']           ?? '', // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
        (int)($kwargs['bahnanzahl'] ?? 0), // Setzt die Bedingung oder den Ausdruck des vorherigen Aufrufs fort.
        (int)($kwargs['strecke']    ?? 0), // Setzt die Bedingung oder den Ausdruck des vorherigen Aufrufs fort.
        (int)($kwargs['auf_bahn']   ?? 0), // Setzt die Bedingung oder den Ausdruck des vorherigen Aufrufs fort.
        (int)($kwargs['aktiv']      ?? 1) // Setzt die Bedingung oder den Ausdruck des vorherigen Aufrufs fort.
    ); // Schließt den mehrzeiligen Funktionsaufruf.
} // Schließt den aktuellen Codeblock.

function get_bahnanzahl(int $nummer): ?int { // Definiert die Funktion get_bahnanzahl.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $row = $db->fetchOne("SELECT bahnanzahl FROM schwimmer WHERE nummer = ?", [$nummer]); // Speichert oder aktualisiert den Wert von $row.
    return $row !== null ? (int)$row['bahnanzahl'] : null; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function aendere_bahnanzahl_um(int $nummer, int $anzahl, int $client_id, int $bahnnr = 0): void { // Definiert die Funktion aendere_bahnanzahl_um.
    $bahnanzahl = get_bahnanzahl($nummer); // Speichert oder aktualisiert den Wert von $bahnanzahl.
    if ($bahnanzahl === null) { // Prüft die angegebene Bedingung.
        $ok = erstelle_schwimmer($nummer, $client_id, "Schwimmer $nummer", '-', 0, '', max($anzahl, 0), 0, $bahnnr, 1); // Speichert oder aktualisiert den Wert von $ok.
        if (!$ok) throw new RuntimeException("Schwimmer $nummer konnte nicht erstellt werden"); // Prüft die angegebene Bedingung.
    } else { // Schließt den vorherigen Block und beginnt den nächsten Zweig.
        $neue = max($bahnanzahl + $anzahl, 0); // Speichert oder aktualisiert den Wert von $neue.
        $ok   = update_schwimmer($nummer, ['bahnanzahl' => $neue, 'auf_bahn' => $bahnnr]); // Speichert oder aktualisiert den Wert von $ok.
        if (!$ok) throw new RuntimeException("Schwimmer $nummer konnte nicht aktualisiert werden"); // Prüft die angegebene Bedingung.
    } // Schließt den aktuellen Codeblock.
} // Schließt den aktuellen Codeblock.

function loesche_schwimmer(int $schwimmerID): ?int { // Definiert die Funktion loesche_schwimmer.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $stmt = $db->execute("DELETE FROM schwimmer WHERE nummer = ?", [$schwimmerID]); // Speichert oder aktualisiert den Wert von $stmt.
    if (!$stmt) return null; // Prüft die angegebene Bedingung.
    $rows = $stmt->rowCount(); // Speichert oder aktualisiert den Wert von $rows.
    return $rows > 0 ? $rows : null; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

// ======================== — Erläutert den anschließenden Programmabschnitt.
// Clients — Erläutert den anschließenden Programmabschnitt.
// ======================== — Erläutert den anschließenden Programmabschnitt.

function erstelle_client(string $ip, ?int $benutzer_id = null): int { // Definiert die Funktion erstelle_client.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $db->execute( // Verarbeitet den angegebenen Variablenwert.
        "INSERT INTO clients (ip, benutzer_id, zeitpunkt_letzte_aktion) VALUES (?, ?, ?)", // Übergibt diesen Textwert an den umgebenden Aufruf.
        [$ip, $benutzer_id, date('c')] // Beginnt die Auflistung der Array-Werte.
    ); // Schließt den mehrzeiligen Funktionsaufruf.
    return $db->lastInsertId(); // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function update_client_aktion(int $client_id): void { // Definiert die Funktion update_client_aktion.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $db->execute("UPDATE clients SET zeitpunkt_letzte_aktion = ? WHERE id = ?", [date('c'), $client_id]); // Übergibt den angegebenen Variablenwert an den umgebenden Aufruf.
} // Schließt den aktuellen Codeblock.

// ======================== — Erläutert den anschließenden Programmabschnitt.
// Benutzer — Erläutert den anschließenden Programmabschnitt.
// ======================== — Erläutert den anschließenden Programmabschnitt.

function erstelle_benutzer(string $name, string $benutzername, string $passwort, bool $admin = false): bool { // Definiert die Funktion erstelle_benutzer.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $stmt = $db->execute( // Speichert oder aktualisiert den Wert von $stmt.
        "INSERT INTO benutzer (name, benutzername, passwort, admin) VALUES (?, ?, ?, ?)", // Übergibt diesen Textwert an den umgebenden Aufruf.
        [$name, $benutzername, password_hash($passwort, PASSWORD_DEFAULT), (int)$admin] // Beginnt die Auflistung der Array-Werte.
    ); // Schließt den mehrzeiligen Funktionsaufruf.
    return $stmt !== null; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function update_benutzer_by_id(int $user_id, array $kwargs): bool { // Definiert die Funktion update_benutzer_by_id.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    if (empty($kwargs)) return false; // Prüft die angegebene Bedingung.
    $sets   = implode(', ', array_map(fn($k) => "`$k` = ?", array_keys($kwargs))); // Speichert oder aktualisiert den Wert von $sets.
    $values = array_values($kwargs); // Speichert oder aktualisiert den Wert von $values.
    $values[] = $user_id; // Speichert oder aktualisiert den Wert von $values.
    $stmt = $db->execute("UPDATE benutzer SET $sets WHERE id = ?", $values); // Speichert oder aktualisiert den Wert von $stmt.
    return $stmt !== null && $stmt->rowCount() > 0; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function update_benutzer(string $benutzername, ?string $name = null, ?int $admin = null): int { // Definiert die Funktion update_benutzer.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $felder = []; // Speichert oder aktualisiert den Wert von $felder.
    if ($name  !== null) $felder['name']  = $name; // Prüft die angegebene Bedingung.
    if ($admin !== null) $felder['admin'] = $admin; // Prüft die angegebene Bedingung.
    if (empty($felder)) return 0; // Prüft die angegebene Bedingung.
    $sets   = implode(', ', array_map(fn($k) => "`$k` = ?", array_keys($felder))); // Speichert oder aktualisiert den Wert von $sets.
    $values = array_values($felder); // Speichert oder aktualisiert den Wert von $values.
    $values[] = $benutzername; // Speichert oder aktualisiert den Wert von $values.
    $stmt = $db->execute("UPDATE benutzer SET $sets WHERE benutzername = ?", $values); // Speichert oder aktualisiert den Wert von $stmt.
    return $stmt ? $stmt->rowCount() : 0; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function passwort_aendern(string $benutzername, string $neues_passwort): bool { // Definiert die Funktion passwort_aendern.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $stmt = $db->execute( // Speichert oder aktualisiert den Wert von $stmt.
        "UPDATE benutzer SET passwort = ? WHERE benutzername = ?", // Übergibt diesen Textwert an den umgebenden Aufruf.
        [password_hash($neues_passwort, PASSWORD_DEFAULT), $benutzername] // Beginnt die Auflistung der Array-Werte.
    ); // Schließt den mehrzeiligen Funktionsaufruf.
    return $stmt !== null && $stmt->rowCount() > 0; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function loesche_userID(int $userID): ?int { // Definiert die Funktion loesche_userID.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $stmt = $db->execute("DELETE FROM benutzer WHERE id = ?", [$userID]); // Speichert oder aktualisiert den Wert von $stmt.
    if (!$stmt) return null; // Prüft die angegebene Bedingung.
    $rows = $stmt->rowCount(); // Speichert oder aktualisiert den Wert von $rows.
    return $rows > 0 ? $rows : null; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function finde_benutzer_by_username(string $benutzername): ?array { // Definiert die Funktion finde_benutzer_by_username.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    return $db->fetchOne("SELECT * FROM benutzer WHERE benutzername = ?", [$benutzername]); // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

// ======================== — Erläutert den anschließenden Programmabschnitt.
// Actions — Erläutert den anschließenden Programmabschnitt.
// ======================== — Erläutert den anschließenden Programmabschnitt.

function erstelle_action(int $benutzer_id, int $client_id, string $zeitstempel, string $kommando, string $parameter): int { // Definiert die Funktion erstelle_action.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $exists = $db->fetchOne( // Speichert oder aktualisiert den Wert von $exists.
        "SELECT 1 FROM actions WHERE zeitstempel = ? AND kommando = ? AND parameter = ? LIMIT 1", // Übergibt diesen Textwert an den umgebenden Aufruf.
        [$zeitstempel, $kommando, $parameter] // Beginnt die Auflistung der Array-Werte.
    ); // Schließt den mehrzeiligen Funktionsaufruf.
    if ($exists) return 0; // Prüft die angegebene Bedingung.
    $stmt = $db->execute( // Speichert oder aktualisiert den Wert von $stmt.
        "INSERT INTO actions (benutzer_id, client_id, zeitstempel, kommando, parameter) VALUES (?, ?, ?, ?, ?)", // Übergibt diesen Textwert an den umgebenden Aufruf.
        [$benutzer_id, $client_id, $zeitstempel, $kommando, $parameter] // Beginnt die Auflistung der Array-Werte.
    ); // Schließt den mehrzeiligen Funktionsaufruf.
    return ($stmt && $stmt->rowCount() > 0) ? 1 : 0; // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function finde_actions_after_timestamp(string $timestamp): array { // Definiert die Funktion finde_actions_after_timestamp.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    return $db->fetchAll("SELECT * FROM actions WHERE zeitstempel > ?", [$timestamp]); // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.

function finde_actions_by_schwimmer_nummer(int $nummer): array { // Definiert die Funktion finde_actions_by_schwimmer_nummer.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    return $db->fetchAll( // Gibt den berechneten Wert zurück und beendet die Funktion.
        "SELECT * FROM actions // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
         WHERE CAST(JSON_EXTRACT(parameter, '\$[0]') AS SIGNED) = ? // Führt den Aufruf CAST mit den angegebenen Werten aus.
         ORDER BY zeitstempel ASC", // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
        [$nummer] // Beginnt die Auflistung der Array-Werte.
    ); // Schließt den mehrzeiligen Funktionsaufruf.
} // Schließt den aktuellen Codeblock.

function checkBahnenAnzahlen(): array { // Definiert die Funktion checkBahnenAnzahlen.
    $db = getDb(); // Speichert oder aktualisiert den Wert von $db.
    $query = " -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        SELECT -- Beginnt die Abfrage der gewünschten Spalten.
            a.schwimmerID, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
            s.vorname, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
            s.bahnanzahl      AS Anz, -- Benennt das berechnete Ergebnis für die Ausgabe.
            a.anzahl          AS ActionAnz, -- Benennt das berechnete Ergebnis für die Ausgabe.
            GREATEST(a.anzahl, 0) AS ActionAnzErwartet -- Benennt das berechnete Ergebnis für die Ausgabe.
        FROM ( -- Gibt die Quelle der abgefragten Datensätze an.
            SELECT -- Beginnt die Abfrage der gewünschten Spalten.
                CAST(JSON_EXTRACT(parameter, '\$[0]') AS SIGNED) AS schwimmerID, -- Benennt das berechnete Ergebnis für die Ausgabe.
                SUM(CAST(JSON_EXTRACT(parameter, '\$[1]') AS SIGNED)) AS anzahl -- Benennt das berechnete Ergebnis für die Ausgabe.
            FROM actions -- Gibt die Quelle der abgefragten Datensätze an.
            WHERE kommando = 'ADD' -- Filtert Datensätze anhand der angegebenen Bedingung.
            GROUP BY schwimmerID -- Fasst Datensätze nach den angegebenen Spalten zusammen.
        ) a -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        JOIN schwimmer s ON s.nummer = a.schwimmerID -- Verknüpft die Datensätze mit der zweiten Tabelle.
        WHERE s.bahnanzahl <> GREATEST(a.anzahl, 0) -- Filtert Datensätze anhand der angegebenen Bedingung.
        ORDER BY schwimmerID ASC -- Sortiert die Ergebnisse nach der angegebenen Spalte.
    "; // Führt den angegebenen PHP-Ausdruck an dieser Stelle aus.
    return $db->fetchAll($query); // Gibt den berechneten Wert zurück und beendet die Funktion.
} // Schließt den aktuellen Codeblock.
