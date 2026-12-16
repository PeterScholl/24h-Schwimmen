import sqlite3  # Importiert die benötigten Module oder Symbole.
import atexit  # Importiert die benötigten Module oder Symbole.
import random  # Importiert die benötigten Module oder Symbole.
import threading  # Importiert die benötigten Module oder Symbole.
from datetime import datetime  # Importiert die angegebenen Module oder Symbole.
import logging  # Importiert die benötigten Module oder Symbole.
from logging_config import configure_logging  # Importiert die angegebenen Module oder Symbole.
from werkzeug.security import generate_password_hash, check_password_hash  # Importiert die angegebenen Module oder Symbole.

_local = threading.local()  # Weist _local den berechneten Wert zu.

def use(database):  # Definiert eine Funktion für die Anwendung.
    """Setzt die Datenbankverbindung für den aktuellen Thread."""
    _local.instance = database  # Weist _local.instance den berechneten Wert zu.

def current():  # Definiert eine Funktion für die Anwendung.
    """Gibt die Datenbankverbindung des aktuellen Threads zurück."""
    return _local.instance  # Gibt das berechnete Ergebnis zurück.


configure_logging()  # Führt die zugehörige Python-Anweisung aus.

logger = logging.getLogger()  # Weist logger den berechneten Wert zu.

DB_NAME = "data.sqlite"  # Weist DB_NAME den berechneten Wert zu.

class Database:  # Definiert eine Klasse für die Implementierung.
    def __init__(self, db_name=DB_NAME):  # Definiert eine Funktion für die Anwendung.
        """
        Initialisiert die Datenbankverbindung. 
        Wird einmalig beim Start der Anwendung aufgerufen.
        """
        self.begin = False  # Weist self.begin den berechneten Wert zu.
        self.db_name = db_name  # Weist self.db_name den berechneten Wert zu.
        self.conn = None  # Weist self.conn den berechneten Wert zu.
        self.cursor = None  # Weist self.cursor den berechneten Wert zu.
        self.connect()  # Führt die zugehörige Aktion oder Ausgabe aus.

    def setBegin(self, value = True):  # Definiert eine Funktion für die Anwendung.
        if (self.begin != value):  # Prüft die angegebene Bedingung.
            self.begin = value  # Weist self.begin den berechneten Wert zu.
            if (value):  # Prüft die angegebene Bedingung.
                self.conn.execute("BEGIN")  # Führt die zugehörige Aktion oder Ausgabe aus.
            else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
                self.conn.commit()  # Führt die zugehörige Aktion oder Ausgabe aus.

    def connect(self):  # Definiert eine Funktion für die Anwendung.
        """
        Stellt die Verbindung zur SQLite-Datenbank her.
        """
        try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
            self.conn = sqlite3.connect(self.db_name, check_same_thread=False)  # Weist self.conn den berechneten Wert zu.
            self.conn.row_factory = sqlite3.Row  # Weist self.conn.row_factory den berechneten Wert zu.
            self.cursor = self.conn.cursor()  # Weist self.cursor den berechneten Wert zu.
            self.begin = False  # Weist self.begin den berechneten Wert zu.
            logging.debug("Database.connect - Datenbankverbindung hergestellt.")  # Führt die zugehörige Aktion oder Ausgabe aus.
        except sqlite3.DatabaseError as e:  # Behandelt einen aufgetretenen Fehler.
            logging.error(f"Database.connect - Fehler beim Verbinden zur Datenbank: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            self.conn = None  # Weist self.conn den berechneten Wert zu.
            self.cursor = None  # Weist self.cursor den berechneten Wert zu.

    def execute(self, query, params=None):  # Definiert eine Funktion für die Anwendung.
        """
        Führt eine SQL-Abfrage aus und behandelt Verbindungsfehler.
        """
        if self.conn is None:  # Prüft die angegebene Bedingung.
            logging.error("Database execute: Keine Datenbankverbindung. Versuche Wiederverbindung.")  # Führt die zugehörige Aktion oder Ausgabe aus.
            logging.debug(f"Query: {query}, params:{params}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            self.connect()  # Führt die zugehörige Aktion oder Ausgabe aus.

            if self.conn is None:  # Prüft die angegebene Bedingung.
                logging.error("Datenbankverbindung konnte nicht wiederhergestellt werden.")  # Führt die zugehörige Aktion oder Ausgabe aus.
                return None  # Gibt das berechnete Ergebnis zurück.

        try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
            if params is None:  # Prüft die angegebene Bedingung.
                params = []  # Weist params den berechneten Wert zu.
            self.cursor.execute(query, params)  # Führt die zugehörige Aktion oder Ausgabe aus.
            if (not self.begin): self.conn.commit()  # Prüft die angegebene Bedingung.
            return self.cursor  # Gibt das berechnete Ergebnis zurück.
        except sqlite3.OperationalError as e:  # Behandelt einen aufgetretenen Fehler.
            logging.error(f"OperationalError: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            logging.debug(f"execute - query: {query}, params: {params}")  # Führt die zugehörige Aktion oder Ausgabe aus.
        except sqlite3.IntegrityError as e:  # Behandelt einen aufgetretenen Fehler.
            logging.error(f"Integritätsfehler: {e}")      # Führt die zugehörige Aktion oder Ausgabe aus.
            logging.debug(f"execute - query: {query}, params: {params}")  # Führt die zugehörige Aktion oder Ausgabe aus.
        except sqlite3.DatabaseError as e:  # Behandelt einen aufgetretenen Fehler.
            logging.error(f"Fehler bei der SQL-Abfrage: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            logging.debug(f"execute - query: {query}, params: {params}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            self.conn = None  # Weist self.conn den berechneten Wert zu.
            self.cursor = None  # Weist self.cursor den berechneten Wert zu.
        except Exception as e:  # Behandelt einen aufgetretenen Fehler.
            logging.error(f"Fehler beim query {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            return None  # Gibt das berechnete Ergebnis zurück.

        logging.debug("db.execute gibt None zurück")  # Führt die zugehörige Aktion oder Ausgabe aus.
        return None  # Gibt das berechnete Ergebnis zurück.

    def fetchall(self, query, params=None):  # Definiert eine Funktion für die Anwendung.
        """
        Holt alle Ergebnisse einer SELECT-Abfrage und behandelt Verbindungsfehler.
        """
        if self.conn is None:  # Prüft die angegebene Bedingung.
            logging.error("Keine Datenbankverbindung. Versuche Wiederverbindung.")  # Führt die zugehörige Aktion oder Ausgabe aus.
            logging.debug(f"fetchall - query: {query}, params: {params}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            self.connect()  # Führt die zugehörige Aktion oder Ausgabe aus.

            if self.conn is None:  # Prüft die angegebene Bedingung.
                logging.error("Datenbankverbindung konnte nicht wiederhergestellt werden.")  # Führt die zugehörige Aktion oder Ausgabe aus.
                return []  # Gibt das berechnete Ergebnis zurück.

        try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
            if params is None:  # Prüft die angegebene Bedingung.
                params = []  # Weist params den berechneten Wert zu.
            self.cursor.execute(query, params)  # Führt die zugehörige Aktion oder Ausgabe aus.
            return self.cursor.fetchall()  # Gibt das berechnete Ergebnis zurück.
        except sqlite3.DatabaseError as e:  # Behandelt einen aufgetretenen Fehler.
            logging.error(f"Fehler bei der SQL-Abfrage: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            logging.debug(f"fetchall - query: {query}, params: {params}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            self.conn = None  # Weist self.conn den berechneten Wert zu.
            self.cursor = None  # Weist self.cursor den berechneten Wert zu.
            return []  # Gibt das berechnete Ergebnis zurück.

    def fetchone(self, query, params=None):  # Definiert eine Funktion für die Anwendung.
        """
        Holt ein einzelnes Ergebnis einer SELECT-Abfrage und behandelt Verbindungsfehler.
        """
        if self.conn is None:  # Prüft die angegebene Bedingung.
            logging.error("Keine Datenbankverbindung. Versuche Wiederverbindung.")  # Führt die zugehörige Aktion oder Ausgabe aus.
            logging.debug(f"fetchone - query: {query}, params: {params}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            self.connect()  # Führt die zugehörige Aktion oder Ausgabe aus.

            if self.conn is None:  # Prüft die angegebene Bedingung.
                logging.error("Datenbankverbindung konnte nicht wiederhergestellt werden.")  # Führt die zugehörige Aktion oder Ausgabe aus.
                return None  # Gibt das berechnete Ergebnis zurück.

        try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
            if params is None:  # Prüft die angegebene Bedingung.
                params = []  # Weist params den berechneten Wert zu.
            self.cursor.execute(query, params)  # Führt die zugehörige Aktion oder Ausgabe aus.
            return self.cursor.fetchone()  # Gibt das berechnete Ergebnis zurück.
        except sqlite3.DatabaseError as e:  # Behandelt einen aufgetretenen Fehler.
            logging.error(f"Fehler bei der SQL-Abfrage: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            self.conn = None  # Weist self.conn den berechneten Wert zu.
            self.cursor = None  # Weist self.cursor den berechneten Wert zu.
            return None  # Gibt das berechnete Ergebnis zurück.

    def close(self):  # Definiert eine Funktion für die Anwendung.
        """
        Schließt die Datenbankverbindung.
        """
        if self.conn:  # Prüft die angegebene Bedingung.
            self.conn.close()  # Führt die zugehörige Aktion oder Ausgabe aus.
            logging.debug("Datenbankverbindung geschlossen.")  # Führt die zugehörige Aktion oder Ausgabe aus.


"""
Initialisiert die SQLite-Datenbank mit den Tabellen:
- Benutzer
- Clients
- Actions
- Schwimmer

liste_tabelle
dict_from_row-Methode
"""

def init_db():  # Definiert eine Funktion für die Anwendung.
    """
    Initialisiert die Datenbank und erstellt alle notwendigen Tabellen, falls sie noch nicht existieren.
    """
    query_benutzer = '''
        CREATE TABLE IF NOT EXISTS benutzer (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            benutzername TEXT UNIQUE NOT NULL,
            passwort TEXT NOT NULL,
            admin BOOLEAN NOT NULL DEFAULT 0
        )
    '''
    _local.instance.execute(query_benutzer)  # Führt die zugehörige Python-Anweisung aus.

    query_clients = '''
        CREATE TABLE IF NOT EXISTS clients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ip TEXT NOT NULL,
            benutzer_id INTEGER,
            zeitpunkt_letzte_aktion TEXT,
            FOREIGN KEY (benutzer_id) REFERENCES benutzer(id)
        )
    '''
    _local.instance.execute(query_clients)  # Führt die zugehörige Python-Anweisung aus.

    query_schwimmer = '''
        CREATE TABLE IF NOT EXISTS schwimmer (
            nummer INTEGER NOT NULL PRIMARY KEY,
            erstellt_von_client_id INTEGER,
            vorname TEXT,
            nachname TEXT,
            istKind INTEGER,
            gruppe TEXT,
            bahnanzahl INTEGER,
            strecke INTEGER,
            auf_bahn INTEGER,
            aktiv BOOLEAN,
            FOREIGN KEY (erstellt_von_client_id) REFERENCES clients(id)
        )
    '''
    _local.instance.execute(query_schwimmer)  # Führt die zugehörige Python-Anweisung aus.

    query_actions = '''
        CREATE TABLE IF NOT EXISTS actions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            benutzer_id INTEGER,
            client_id INTEGER,
            zeitstempel TEXT,
            kommando TEXT,
            parameter TEXT,
            FOREIGN KEY (benutzer_id) REFERENCES benutzer(id),
            FOREIGN KEY (client_id) REFERENCES clients(id)
        )
    '''
    _local.instance.execute(query_actions)  # Führt die zugehörige Python-Anweisung aus.

def dict_from_table_row(row, table_name):  # Definiert eine Funktion für die Anwendung.
    """
    Wandelt eine Datenbankzeile (Tupel) in ein Dictionary um.
    """
    if table_name == 'benutzer':  # Prüft die angegebene Bedingung.
        columns = ['id', 'name', 'benutzername', 'passwort', 'admin']  # Weist columns den berechneten Wert zu.
    elif table_name == 'clients':  # Prüft eine alternative Bedingung.
        columns = ['id', 'ip', 'benutzer_id', 'zeitpunkt_letzte_aktion']  # Weist columns den berechneten Wert zu.
    elif table_name == 'schwimmer':  # Prüft eine alternative Bedingung.
        columns = ['nummer', 'erstellt_von_client_id', 'vorname', 'nachname', 'istKind', 'gruppe', 'bahnanzahl', 'strecke', 'auf_bahn', 'aktiv']  # Weist columns den berechneten Wert zu.
    elif table_name == 'actions':  # Prüft eine alternative Bedingung.
        columns = ['id', 'benutzer_id', 'client_id', 'zeitstempel', 'kommando', 'parameter']  # Weist columns den berechneten Wert zu.
    else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
        return None  # Gibt das berechnete Ergebnis zurück.
    return dict(zip(columns, row)) if (row != None) else {}  # Gibt das berechnete Ergebnis zurück.

def dict_from_row(row, columns):  # Definiert eine Funktion für die Anwendung.
    """
    Wandelt eine Datenbankzeile (Tupel) in ein Dictionary um, basierend auf den Spaltennamen.
    """
    return dict(zip(columns, row)) if row is not None else {}  # Gibt das berechnete Ergebnis zurück.

def liste_tabelle(table_name):  # Definiert eine Funktion für die Anwendung.
    """
    Gibt eine Liste aller Einträge aus der angegebenen Tabelle zurück, mit Spaltennamen aus der DB.
    """
    try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
        cursor = _local.instance.execute(f"SELECT * FROM {table_name}")  # Weist cursor den berechneten Wert zu.
        columns = [desc[0] for desc in cursor.description]  # Weist columns den berechneten Wert zu.
        rows = cursor.fetchall()  # Weist rows den berechneten Wert zu.
        return [dict_from_row(row, columns) for row in rows]  # Gibt das berechnete Ergebnis zurück.
    except Exception as e:  # Behandelt einen aufgetretenen Fehler.
        print(f"Fehler beim Zugriff auf Tabelle {table_name}: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
        return []  # Gibt das berechnete Ergebnis zurück.


def count_tabelle(table_name):  # Definiert eine Funktion für die Anwendung.
    """Gibt die Gesamtanzahl der Zeilen in der angegebenen Tabelle zurück."""
    try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
        cursor = _local.instance.execute(f"SELECT COUNT(*) FROM {table_name}")  # Weist cursor den berechneten Wert zu.
        return cursor.fetchone()[0]  # Gibt das berechnete Ergebnis zurück.
    except Exception as e:  # Behandelt einen aufgetretenen Fehler.
        print(f"Fehler beim Zählen in Tabelle {table_name}: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
        return 0  # Gibt das berechnete Ergebnis zurück.

def liste_tabelle_paged(table_name, limit, offset):  # Definiert eine Funktion für die Anwendung.
    """
    Gibt einen Ausschnitt der Tabelle zurück, neueste Einträge zuerst (rowid DESC).
    limit:  Anzahl Zeilen pro Seite
    offset: Übersprungene Zeilen (= (Seite-1) * limit)
    """
    try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
        cursor = _local.instance.execute(  # Weist cursor den berechneten Wert zu.
            f"SELECT * FROM {table_name} ORDER BY rowid DESC LIMIT ? OFFSET ?",  # Führt die zugehörige Python-Anweisung aus.
            (limit, offset)  # Führt die zugehörige Python-Anweisung aus.
        )  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
        columns = [desc[0] for desc in cursor.description]  # Weist columns den berechneten Wert zu.
        rows = cursor.fetchall()  # Weist rows den berechneten Wert zu.
        return [dict_from_row(row, columns) for row in rows]  # Gibt das berechnete Ergebnis zurück.
    except Exception as e:  # Behandelt einen aufgetretenen Fehler.
        print(f"Fehler beim paginierten Zugriff auf Tabelle {table_name}: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
        return []  # Gibt das berechnete Ergebnis zurück.


def dump():  # Definiert eine Funktion für die Anwendung.
    """
    gibt einen Dump der Datenbank zurück, der per Flask zum Download angeboten werden kann
    """
    dump = "\n".join(_local.instance.conn.iterdump())  # Weist dump den berechneten Wert zu.
    _local.instance.conn.commit()  # Führt die zugehörige Python-Anweisung aus.
    return dump;  # Gibt das berechnete Ergebnis zurück.


"""
Funktionen zur Verwaltung von Schwimmern:
- Schwimmer erstellen
- Schwimmer suchen
- Schwimmer aktualisieren
- Schwimmer Bahnanzahl ändern
- Schwimmer löschen
"""

def finde_schwimmer(name):  # Definiert eine Funktion für die Anwendung.
    """
    Sucht einen Schwimmer anhand seines Namens.
    """
    query = "SELECT * FROM schwimmer WHERE name = ?"  # Weist query den berechneten Wert zu.
    params = (name,)  # Weist params den berechneten Wert zu.
    return dict_from_table_row(_local.instance.fetchone(query, params),"schwimmer")  # Gibt das berechnete Ergebnis zurück.


def lies_schwimmer(schwimmer_id):  # Definiert eine Funktion für die Anwendung.
    """
    Liest einen Schwimmer anhand seiner ID aus der Datenbank.
    """
    query = "SELECT * FROM schwimmer WHERE nummer = ?"  # Weist query den berechneten Wert zu.
    params = (schwimmer_id,)  # Weist params den berechneten Wert zu.
    return dict_from_table_row(_local.instance.fetchone(query, params),"schwimmer")  # Gibt das berechnete Ergebnis zurück.

def lies_schwimmer_vonBahn(bahnnr):  # Definiert eine Funktion für die Anwendung.
    """
    Gibt eine Liste aller Schwimmer auf der angegebenen Bahn
    """
    try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.

        cursor = _local.instance.execute(f"SELECT * FROM schwimmer WHERE auf_bahn == ?", [int(bahnnr)])  # Weist cursor den berechneten Wert zu.
        columns = [desc[0] for desc in cursor.description]  # Weist columns den berechneten Wert zu.
        rows = cursor.fetchall()  # Weist rows den berechneten Wert zu.
        return [dict_from_row(row, columns) for row in rows]  # Gibt das berechnete Ergebnis zurück.
    except Exception as e:  # Behandelt einen aufgetretenen Fehler.
        print(f"Fehler beim Zugriff auf Tabelle schwimmer (auf Bahn {bahnnr}): {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
        return []  # Gibt das berechnete Ergebnis zurück.

def insertOrUpdateSchwimmer(nummer, **kwargs):  # Definiert eine Funktion für die Anwendung.
    logging.info(f"Schwimmer Nr {nummer} wird aktualisiert: {kwargs}")  # Führt die zugehörige Aktion oder Ausgabe aus.
    cursor = update_schwimmer(nummer, **kwargs)  # Weist cursor den berechneten Wert zu.
    if ( not cursor) :  # Prüft die angegebene Bedingung.
        logging.info("  ... muss neu angelegt werden")  # Führt die zugehörige Aktion oder Ausgabe aus.
        erstellt_von_client_id = kwargs.get('erstellt_von_client_id', 0)  # Weist erstellt_von_client_id den berechneten Wert zu.
        vorname = kwargs.get('vorname', f"Schwimmer {nummer}")  # Weist vorname den berechneten Wert zu.
        nachname = kwargs.get('nachname',"-")  # Weist nachname den berechneten Wert zu.
        istKind = kwargs.get('istKind',0)  # Weist istKind den berechneten Wert zu.
        gruppe = kwargs.get('gruppe','')  # Weist gruppe den berechneten Wert zu.
        bahnanzahl = kwargs.get('bahnanzahl',0)  # Weist bahnanzahl den berechneten Wert zu.
        strecke = kwargs.get('strecke',0)  # Weist strecke den berechneten Wert zu.
        auf_bahn = kwargs.get('auf_bahn', 0)  # Weist auf_bahn den berechneten Wert zu.
        aktiv = kwargs.get('aktiv',1)   # Weist aktiv den berechneten Wert zu.

        return erstelle_schwimmer(nummer, erstellt_von_client_id, vorname, nachname, istKind, gruppe, bahnanzahl, strecke, auf_bahn, aktiv)  # Gibt das berechnete Ergebnis zurück.
    return cursor  # Gibt das berechnete Ergebnis zurück.


def update_schwimmer(schwimmer_id, **kwargs):  # Definiert eine Funktion für die Anwendung.
    """
    Aktualisiert Felder eines Schwimmers anhand der ID.
    Beliebige Felder als Keyword-Argumente übergeben, z. B.:
        update_schwimmer(1, bahnanzahl=5, aktiv=0)
    Gibt None zurück, wenn kein Schwimmer mit der ID gefunden wurde.
    """
    keys = ', '.join([f"{k}=?" for k in kwargs])  # Weist keys den berechneten Wert zu.
    values = list(kwargs.values()) + [schwimmer_id]  # Weist values den berechneten Wert zu.
    query = f"UPDATE schwimmer SET {keys} WHERE nummer = ?"  # Weist query den berechneten Wert zu.
    cursor = _local.instance.execute(query, values)  # Weist cursor den berechneten Wert zu.
    if (cursor and cursor.rowcount == 0): return None  # Prüft die angegebene Bedingung.
    return cursor  # Gibt das berechnete Ergebnis zurück.

def erstelle_schwimmer(nummer, erstellt_von_client_id, vorname, nachname, istKind, gruppe, bahnanzahl, strecke, auf_bahn, aktiv):  # Definiert eine Funktion für die Anwendung.
    """
    Legt einen neuen Schwimmer in der Datenbank an und gibt die neue ID zurück.
    """
    query = """
        INSERT INTO schwimmer (nummer, erstellt_von_client_id, vorname, nachname, istKind, gruppe, bahnanzahl, strecke, auf_bahn, aktiv)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    params = (nummer, erstellt_von_client_id, vorname, nachname, istKind, gruppe, bahnanzahl, strecke, auf_bahn, aktiv)  # Weist params den berechneten Wert zu.
    return _local.instance.execute(query, params)  # Gibt das berechnete Ergebnis zurück.

def get_bahnanzahl(nummer):  # Definiert eine Funktion für die Anwendung.
    result=_local.instance.fetchone("SELECT bahnanzahl FROM schwimmer WHERE nummer = ?", (nummer,))  # Weist result den berechneten Wert zu.

    if result is None:  # Prüft die angegebene Bedingung.
        return None  # Gibt das berechnete Ergebnis zurück.
    return result[0]  # Gibt das berechnete Ergebnis zurück.

def aendere_bahnanzahl_um(nummer, anzahl, client_id, bahnnr=0):  # Definiert eine Funktion für die Anwendung.
    """
    Ändert die Bahnanzahl eines Schwimmers. 
    Falls der Schwimmer nicht existiert, wird er mit Standardwerten angelegt.
    """
    bahnanzahl = get_bahnanzahl(int(nummer))  # Weist bahnanzahl den berechneten Wert zu.
    logging.debug(f"Schwimmer Ändern mit Nummer {nummer}")  # Führt die zugehörige Aktion oder Ausgabe aus.

    if bahnanzahl is None:  # Prüft die angegebene Bedingung.
        logging.info(f"Schwimmer {nummer} wird neu angelegt")  # Führt die zugehörige Aktion oder Ausgabe aus.
        if (not erstelle_schwimmer(  # Prüft die angegebene Bedingung.
            nummer=nummer,  # Weist nummer den berechneten Wert zu.
            erstellt_von_client_id=client_id,  # Weist erstellt_von_client_id den berechneten Wert zu.
            vorname=f"Schwimmer {nummer}",  # Weist vorname den berechneten Wert zu.
            nachname="-",  # Weist nachname den berechneten Wert zu.
            istKind = 0,  # Weist istKind den berechneten Wert zu.
            gruppe = '',  # Weist gruppe den berechneten Wert zu.
            bahnanzahl=max(anzahl, 0),  # Weist bahnanzahl den berechneten Wert zu.
            strecke=0,  # Weist strecke den berechneten Wert zu.
            auf_bahn=bahnnr,  # Weist auf_bahn den berechneten Wert zu.
            aktiv=1  # Weist aktiv den berechneten Wert zu.
        )):  # Führt die zugehörige Python-Anweisung aus.
            logging.error(f"Schwimmer {nummer} konnte nicht erstellt werden")  # Führt die zugehörige Aktion oder Ausgabe aus.
            raise AttributeError('Schwimmer konnte nicht erstellt werden')  # Löst einen Ausnahmefehler aus.
    else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
        neue_bahnanzahl = bahnanzahl + anzahl  # Weist neue_bahnanzahl den berechneten Wert zu.
        if neue_bahnanzahl < 0:  # Prüft die angegebene Bedingung.
            neue_bahnanzahl = 0  # Weist neue_bahnanzahl den berechneten Wert zu.
        if (not update_schwimmer(int(nummer), bahnanzahl=neue_bahnanzahl, auf_bahn=bahnnr)):  # Prüft die angegebene Bedingung.
            logging.error(f"Schwimmer {nummer} konnte nicht aktualisert werden - neue Bahnazahl {neue_bahnanzahl}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            raise AttributeError('Schwimmer konnte nicht aktualisiert werden')  # Löst einen Ausnahmefehler aus.

def loesche_schwimmer(schwimmerID):  # Definiert eine Funktion für die Anwendung.
    """
    Löscht einen Schwimmer anhand des Schwimmernr aus der Datenbank.
    gibt die Anzahl der betroffenen Zeilen (in der Regel 1 oder 0) zurück oder
    None im Fehlerfall.
    """
    logging.info(f"Schwimmer löschen: {schwimmerID}")  # Führt die zugehörige Aktion oder Ausgabe aus.
    query = '''
        DELETE FROM schwimmer
        WHERE nummer = ?
    '''
    params = (int(schwimmerID),)  # Weist params den berechneten Wert zu.
    cursor =  _local.instance.execute(query, params)  # Weist cursor den berechneten Wert zu.
    if (cursor):  # Prüft die angegebene Bedingung.
        rows_affected = cursor.rowcount  # Weist rows_affected den berechneten Wert zu.
        if rows_affected == 0:  # Prüft die angegebene Bedingung.
            return None  # Gibt das berechnete Ergebnis zurück.
        if rows_affected > 0:  # Prüft die angegebene Bedingung.
            return rows_affected  # Gibt das berechnete Ergebnis zurück.
    return cursor  # Gibt das berechnete Ergebnis zurück.


def erstelle_client(ip, benutzer_id=None):  # Definiert eine Funktion für die Anwendung.
    """
    Fügt einen neuen Client in die Datenbank ein.

    Parameter:
    - ip (str): IP-Adresse des Clients
    - benutzer_id (int, optional): ID des zugeordneten Benutzers, kann None sein
    """
    logger.debug(f"Client mit IP {ip} und benutzer_id {benutzer_id} wird erstellt")  # Führt die zugehörige Python-Anweisung aus.
    query = '''
        INSERT INTO clients (ip, benutzer_id, zeitpunkt_letzte_aktion)
        VALUES (?, ?, ?)
    '''
    params = (ip, benutzer_id, datetime.now().isoformat())  # Weist params den berechneten Wert zu.
    _local.instance.execute(query, params)  # Führt die zugehörige Python-Anweisung aus.
    return _local.instance.cursor.lastrowid  # Gibt das berechnete Ergebnis zurück.

def finde_client(ip):  # Definiert eine Funktion für die Anwendung.
    """
    Sucht einen Client anhand seiner IP-Adresse.
    """
    query = 'SELECT * FROM clients WHERE ip = ?'  # Weist query den berechneten Wert zu.
    params = (ip,)  # Weist params den berechneten Wert zu.
    client = dict(_local.instance.fetchone(query, params))  # Weist client den berechneten Wert zu.
    return client  # Gibt das berechnete Ergebnis zurück.


def update_client_aktion(client_id):  # Definiert eine Funktion für die Anwendung.
    """
    Aktualisiert den Zeitstempel der letzten Aktion eines Clients.
    """
    query = 'UPDATE clients SET zeitpunkt_letzte_aktion = ? WHERE id = ?'  # Weist query den berechneten Wert zu.
    params = (datetime.now().isoformat(), client_id)  # Weist params den berechneten Wert zu.
    _local.instance.execute(query, params)  # Führt die zugehörige Python-Anweisung aus.


def erstelle_benutzer(name, benutzername, passwort, admin=False):  # Definiert eine Funktion für die Anwendung.
    """
    Fügt einen neuen Benutzer zur Datenbank hinzu.
    Gibt die ID des neuen Benutzers zurück.
    """
    query = '''
        INSERT INTO benutzer (name, benutzername, passwort, admin)
        VALUES (?, ?, ?, ?)
    '''
    params = (name, benutzername, generate_password_hash(passwort), int(admin))  # Weist params den berechneten Wert zu.
    return _local.instance.execute(query, params)  # Gibt das berechnete Ergebnis zurück.


def update_benutzer_by_id(user_id, **kwargs):  # Definiert eine Funktion für die Anwendung.
    keys = ', '.join(f'{k}=?' for k in kwargs)  # Weist keys den berechneten Wert zu.
    values = list(kwargs.values()) + [int(user_id)]  # Weist values den berechneten Wert zu.
    query = f'UPDATE benutzer SET {keys} WHERE id = ?'  # Weist query den berechneten Wert zu.
    cursor = _local.instance.execute(query, values)  # Weist cursor den berechneten Wert zu.
    if cursor and cursor.rowcount == 0: return None  # Prüft die angegebene Bedingung.
    return cursor  # Gibt das berechnete Ergebnis zurück.


def update_benutzer(benutzername, name=None, admin=None):  # Definiert eine Funktion für die Anwendung.
    felder = {}  # Weist felder den berechneten Wert zu.
    if name is not None: felder['name'] = name  # Prüft die angegebene Bedingung.
    if admin is not None: felder['admin'] = int(admin)  # Prüft die angegebene Bedingung.
    if not felder:  # Prüft die angegebene Bedingung.
        return 0  # Gibt das berechnete Ergebnis zurück.
    set_clause = ', '.join(f'{k} = ?' for k in felder)  # Weist set_clause den berechneten Wert zu.
    query = f'UPDATE benutzer SET {set_clause} WHERE benutzername = ?'  # Weist query den berechneten Wert zu.
    cursor = _local.instance.execute(query, list(felder.values()) + [benutzername])  # Weist cursor den berechneten Wert zu.
    return cursor.rowcount if cursor else 0  # Gibt das berechnete Ergebnis zurück.


def passwort_aendern(benutzername, neues_passwort):  # Definiert eine Funktion für die Anwendung.
    """
    Ändert das Passwort eines Benutzers.
    """
    neues_gehashtes_passwort = generate_password_hash(neues_passwort)  # Weist neues_gehashtes_passwort den berechneten Wert zu.
    update_query = "UPDATE benutzer SET passwort = ? WHERE benutzername = ?"  # Weist update_query den berechneten Wert zu.
    cursor = _local.instance.execute(update_query, (neues_gehashtes_passwort, benutzername))  # Weist cursor den berechneten Wert zu.
    if (cursor):  # Prüft die angegebene Bedingung.
        rows_affected = cursor.rowcount  # Weist rows_affected den berechneten Wert zu.
        if rows_affected == 0:  # Prüft die angegebene Bedingung.
            return None  # Gibt das berechnete Ergebnis zurück.
    return cursor  # Gibt das berechnete Ergebnis zurück.

def loesche_userID(userID):  # Definiert eine Funktion für die Anwendung.
    """
    Löscht einen Benutzer anhand der BenutzerID aus der Datenbank.
    gibt die Anzahl der betroffenen Zeilen (in der Regel 1 oder 0) zurück oder
    None im Fehlerfall.
    """
    logging.info(f"Benutzer löschen: {userID}")  # Führt die zugehörige Aktion oder Ausgabe aus.
    query = '''
        DELETE FROM benutzer
        WHERE id = ?
    '''
    params = (int(userID),)  # Weist params den berechneten Wert zu.
    cursor =  _local.instance.execute(query, params)  # Weist cursor den berechneten Wert zu.
    if (cursor):  # Prüft die angegebene Bedingung.
        rows_affected = cursor.rowcount  # Weist rows_affected den berechneten Wert zu.
        if rows_affected == 0:  # Prüft die angegebene Bedingung.
            return None  # Gibt das berechnete Ergebnis zurück.
        if rows_affected > 0:  # Prüft die angegebene Bedingung.
            return rows_affected  # Gibt das berechnete Ergebnis zurück.
    return cursor  # Gibt das berechnete Ergebnis zurück.


def loesche_benutzername(benutzername):  # Definiert eine Funktion für die Anwendung.
    """
    Löscht einen Benutzer anhand des Benutzernamens aus der Datenbank.
    Gibt die Anzahl der betroffenen Zeilen zurück.
    """
    query = '''
        DELETE FROM benutzer
        WHERE benutzername = ?
    '''
    params = (benutzername,)  # Weist params den berechneten Wert zu.
    return _local.instance.execute(query, params)  # Gibt das berechnete Ergebnis zurück.


def finde_benutzer_by_username(benutzername):  # Definiert eine Funktion für die Anwendung.
    """
    Gibt einen Benutzer als Dictionary zurück, der dem Benutzernamen entspricht.
    """
    query = 'SELECT * FROM benutzer WHERE benutzername = ?'  # Weist query den berechneten Wert zu.
    params = (benutzername,)  # Weist params den berechneten Wert zu.
    row = _local.instance.fetchone(query, params)  # Weist row den berechneten Wert zu.
    return dict_from_table_row(row,'benutzer') if row else None  # Gibt das berechnete Ergebnis zurück.


def erstelle_action(benutzer_id, client_id, zeitstempel, kommando, parameter):  # Definiert eine Funktion für die Anwendung.
    """
    Fügt eine NEUE Action zur Datenbank hinzu.
    Gibt die Anzahl der eingetragenen Zeilen zurück (also 0 oder 1) .
    """
    query = '''
    SELECT 1 FROM actions
    WHERE zeitstempel = ? AND kommando = ? AND parameter = ?
    LIMIT 1
    '''
    params = (zeitstempel, kommando, parameter)  # Weist params den berechneten Wert zu.
    cursor = _local.instance.execute(query, params)  # Weist cursor den berechneten Wert zu.
    exists = cursor.fetchone() is not None  # Weist exists den berechneten Wert zu.
    if (exists): return 0  # Prüft die angegebene Bedingung.
    query = '''
        INSERT INTO actions (benutzer_id, client_id, zeitstempel, kommando, parameter)
        VALUES (?, ?, ?, ?, ?)
    '''
    params = (benutzer_id, client_id, zeitstempel, kommando, parameter)  # Weist params den berechneten Wert zu.
    cursor = _local.instance.execute(query, params)   # Weist cursor den berechneten Wert zu.
    return (cursor.rowcount if cursor else 0)  # Gibt das berechnete Ergebnis zurück.

def erstelle_actions(actionliste):  # Definiert eine Funktion für die Anwendung.
    """
    Fügt eine neue Action zur Datenbank hinzu.
    Gibt die ID der neuen Action zurück.
    """
    query = '''
        INSERT INTO actions (benutzer_id, client_id, zeitstempel, kommando, parameter)
        VALUES (?, ?, ?, ?, ?)
    '''
    _local.instance.cursor.executemany(query, actionliste)  # Führt die zugehörige Python-Anweisung aus.
    if (not _local.instance.begin): _local.instance.conn.commit()  # Prüft die angegebene Bedingung.
    return _local.instance.cursor  # Gibt das berechnete Ergebnis zurück.



def finde_actions_by_benutzer_id(benutzer_id):  # Definiert eine Funktion für die Anwendung.
    """
    Gibt eine Liste aller Actions zurück, die dem Benutzer mit der gegebenen ID entsprechen.
    """
    query = 'SELECT * FROM actions WHERE benutzer_id = ?'  # Weist query den berechneten Wert zu.
    params = (benutzer_id,)  # Weist params den berechneten Wert zu.
    rows = _local.instance.fetchall(query, params)  # Weist rows den berechneten Wert zu.
    return [dict_from_table_row(row, 'actions') for row in rows]  # Gibt das berechnete Ergebnis zurück.

def finde_actions_by_client_id(client_id):  # Definiert eine Funktion für die Anwendung.
    """
    Gibt eine Liste aller Actions zurück, die dem Client mit der gegebenen ID entsprechen.
    """
    query = 'SELECT * FROM actions WHERE client_id = ?'  # Weist query den berechneten Wert zu.
    params = (client_id,)  # Weist params den berechneten Wert zu.
    rows = _local.instance.fetchall(query, params)  # Weist rows den berechneten Wert zu.
    return [dict_from_table_row(row, 'actions') for row in rows]  # Gibt das berechnete Ergebnis zurück.

def finde_action_by_id(action_id):  # Definiert eine Funktion für die Anwendung.
    """
    Gibt die Action mit der gegebenen ID zurück.
    """
    query = 'SELECT * FROM actions WHERE id = ?'  # Weist query den berechneten Wert zu.
    params = (action_id,)  # Weist params den berechneten Wert zu.
    row = _local.instance.fetchone(query, params)  # Weist row den berechneten Wert zu.
    return dict_from_table_row(row, 'actions') if row else None  # Gibt das berechnete Ergebnis zurück.

def finde_actions_after_timestamp(timestamp):  # Definiert eine Funktion für die Anwendung.
    """
    Gibt alle Actions zurück, die nach dem angegebenen Zeitstempel stattgefunden haben.
    """
    query = 'SELECT * FROM actions WHERE zeitstempel > ?'  # Weist query den berechneten Wert zu.
    params = (timestamp,)  # Weist params den berechneten Wert zu.
    rows = _local.instance.fetchall(query, params)  # Weist rows den berechneten Wert zu.
    return [dict_from_table_row(row, 'actions') for row in rows]  # Gibt das berechnete Ergebnis zurück.

def finde_actions_by_schwimmer_nummer(nummer):  # Definiert eine Funktion für die Anwendung.
    """
    Gibt alle Actions zurück, bei denen parameter[0] der Schwimmernummer entspricht
    (ADD, ACT, GET-Kommandos), sortiert nach Zeitstempel aufsteigend.
    """
    query = '''
        SELECT * FROM actions
        WHERE CAST(json_extract(parameter, '$[0]') AS INTEGER) = ?
        ORDER BY zeitstempel ASC
    '''
    try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
        cursor = _local.instance.execute(query, (int(nummer),))  # Weist cursor den berechneten Wert zu.
        columns = [desc[0] for desc in cursor.description]  # Weist columns den berechneten Wert zu.
        rows = cursor.fetchall()  # Weist rows den berechneten Wert zu.
        return [dict(zip(columns, row)) for row in rows]  # Gibt das berechnete Ergebnis zurück.
    except Exception as e:  # Behandelt einen aufgetretenen Fehler.
        print(f"Fehler beim Abrufen der Actions für Schwimmer {nummer}: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
        return []  # Gibt das berechnete Ergebnis zurück.



def checkBahnenAnzahlen():  # Definiert eine Funktion für die Anwendung.
    """
    Prüft ob die Bahnanzahlen in der Actionstabelle mit denen in der Schwimmer DB
    übereinstimmen und gibt die Unterschiede zurück.
    Summiert parameter[1] aller ADD-Actions pro Schwimmer (inkl. negativer Werte für
    gelöschte Bahnen) und klemmt das Ergebnis auf 0 – analog zur Server-Logik.
    """
    query = """
    SELECT
        a.schwimmerID,
        s.vorname,
        s.bahnanzahl AS Anz,
        a.anzahl AS ActionAnz,
        MAX(a.anzahl, 0) AS ActionAnzErwartet
    FROM (
        SELECT
            CAST(json_extract(parameter, '$[0]') AS INTEGER) AS schwimmerID,
            SUM(CAST(json_extract(parameter, '$[1]') AS INTEGER)) AS anzahl
        FROM actions
        WHERE kommando = 'ADD'
        GROUP BY schwimmerID
    ) a
    JOIN schwimmer s ON s.nummer = a.schwimmerID
    WHERE s.bahnanzahl <> MAX(a.anzahl, 0)
    ORDER BY schwimmerID ASC;
    """
    try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
        cursor = _local.instance.execute(query)  # Weist cursor den berechneten Wert zu.
        columns = [desc[0] for desc in cursor.description]  # Weist columns den berechneten Wert zu.
        rows = cursor.fetchall()  # Weist rows den berechneten Wert zu.
        return [dict_from_row(row, columns) for row in rows]  # Gibt das berechnete Ergebnis zurück.
    except Exception as e:  # Behandelt einen aufgetretenen Fehler.
        print(f"Fehler beim Datenbank-CheckBahnenanzahl: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
        return []  # Gibt das berechnete Ergebnis zurück.


if __name__ == "__main__":  # Prüft die angegebene Bedingung.
    db = Database()  # Weist db den berechneten Wert zu.

    atexit.register(db.close)  # Führt die zugehörige Python-Anweisung aus.

    init_db()  # Führt die zugehörige Python-Anweisung aus.


    DB_NAME = "testdata.sqlite"  # Weist DB_NAME den berechneten Wert zu.

    db = Database(DB_NAME)  # Weist db den berechneten Wert zu.

    print("Test der Methoden in der Testdatenbank:")  # Führt die zugehörige Aktion oder Ausgabe aus.

    init_db()  # Führt die zugehörige Python-Anweisung aus.

    print("\nHinzufügen eines neuen Benutzers...")  # Führt die zugehörige Aktion oder Ausgabe aus.
    erstelle_benutzer("Test User", f"testuser{random.randint(10,99)}", "password123", admin=False)  # Weist der Variablen oder dem Objekt den berechneten Wert zu.
    benutzer = liste_tabelle('benutzer')  # Weist benutzer den berechneten Wert zu.
    print(f"Benutzer in der Datenbank: {benutzer}")  # Führt die zugehörige Aktion oder Ausgabe aus.

    print("\nHinzufügen eines neuen Clients...")  # Führt die zugehörige Aktion oder Ausgabe aus.
    erstelle_client("192.168.1.1", 1)  # Führt die zugehörige Python-Anweisung aus.
    clients = finde_client("192.168.1.1")  # Weist clients den berechneten Wert zu.
    print(f"Clients in der Datenbank: {clients}")  # Führt die zugehörige Aktion oder Ausgabe aus.

    print("\nHinzufügen eines neuen Schwimmers...")  # Führt die zugehörige Aktion oder Ausgabe aus.
    erstelle_schwimmer(random.randint(50,800), random.randint(0,4), "Max", "Mustermann", 0, "DLRG", 3, 400, 1, True)  # Führt die zugehörige Python-Anweisung aus.
    aendere_bahnanzahl_um(123,1,7)  # Führt die zugehörige Python-Anweisung aus.
    update_schwimmer(123, vorname="Maxi")  # Weist update_schwimmer(123, vorname den berechneten Wert zu.
    insertOrUpdateSchwimmer(random.randint(50,800), vorname="Hans", gruppe="THW")  # Weist der Variablen oder dem Objekt den berechneten Wert zu.
    schwimmer = liste_tabelle('schwimmer')  # Weist schwimmer den berechneten Wert zu.
    print(f"Schwimmer in der Datenbank: {schwimmer}")  # Führt die zugehörige Aktion oder Ausgabe aus.

    print("\nHinzufügen einer neuen Action...")  # Führt die zugehörige Aktion oder Ausgabe aus.
    erstelle_action(1, 1,datetime.now().strftime('%Y-%m-%d %H:%M:%S'),  'login', 'param1')  # Führt die zugehörige Python-Anweisung aus.
    actions = liste_tabelle('actions')  # Weist actions den berechneten Wert zu.
    print(f"Actions in der Datenbank: {actions}")  # Führt die zugehörige Aktion oder Ausgabe aus.

    timestamp = '2025-04-21 00:00:00'  # Weist timestamp den berechneten Wert zu.
    print(f"\nAbfragen von Actions nach dem Zeitstempel {timestamp}...")  # Führt die zugehörige Aktion oder Ausgabe aus.
    actions_after_timestamp = finde_actions_after_timestamp(timestamp)  # Weist actions_after_timestamp den berechneten Wert zu.
    print(f"Actions nach {timestamp}: {actions_after_timestamp}")  # Führt die zugehörige Aktion oder Ausgabe aus.
