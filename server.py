import os, sys  # Importiert die benötigten Module oder Symbole.
import re  # Importiert die benötigten Module oder Symbole.
import json  # Importiert die benötigten Module oder Symbole.
import db  # Importiert die benötigten Module oder Symbole.
from datetime import datetime  # Importiert die angegebenen Module oder Symbole.
import logging  # Importiert die benötigten Module oder Symbole.
from flask import g, Flask, Response, request, jsonify, send_from_directory, redirect, url_for, session, render_template_string, render_template  # Importiert die angegebenen Module oder Symbole.
from logging_config import configure_logging  # Importiert die angegebenen Module oder Symbole.
from utils import generiere_passwort, get_all_ips  # Importiert die angegebenen Module oder Symbole.
from werkzeug.security import check_password_hash  # Importiert die angegebenen Module oder Symbole.


configure_logging()  # Führt die zugehörige Python-Anweisung aus.

logger = logging.getLogger()  # Weist logger den berechneten Wert zu.

if getattr(sys, 'frozen', False):  # Prüft die angegebene Bedingung.
    base_path = os.path.dirname(sys.executable)  # Weist base_path den berechneten Wert zu.
else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
    base_path = os.path.dirname(os.path.abspath(__file__))  # Weist base_path den berechneten Wert zu.

config_path = os.path.join(base_path, 'config.json')  # Weist config_path den berechneten Wert zu.
try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
    with open(config_path, encoding="utf-8") as f:  # Öffnet einen Kontext und verwaltet dessen Lebenszyklus.
        config =json.load(f)  # Weist config den berechneten Wert zu.
        logger.info("Konfiguration geladen")  # Führt die zugehörige Python-Anweisung aus.
except json.JSONDecodeError as e:  # Behandelt einen aufgetretenen Fehler.
    print(f"Fehler beim JSON-Decode der Konfiguration: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
    logger.error(f"Fehler beim JSON-Decode der Konfiguration: {e}")  # Führt die zugehörige Python-Anweisung aus.
    sys.exit(0)  # Führt die zugehörige Python-Anweisung aus.
except Exception as e:  # Behandelt einen aufgetretenen Fehler.
    print("Fehler beim lesen der Konfiguration")  # Führt die zugehörige Aktion oder Ausgabe aus.
    logger.error("allgemeiner Fehler beim lesen der Konfiguration")  # Führt die zugehörige Python-Anweisung aus.
    sys.exit(0)  # Führt die zugehörige Python-Anweisung aus.


app = Flask(__name__, static_folder="static", template_folder="flask_templates")  # Weist app den berechneten Wert zu.
app.secret_key = config["flask_secret_key"]  # Weist app.secret_key den berechneten Wert zu.
if not app.secret_key:  # Prüft die angegebene Bedingung.
    print("Fehler: 'flask_secret_key' fehlt in der config.json.")  # Führt die zugehörige Aktion oder Ausgabe aus.
    logger.error("Fehler: 'flask secret_key' fehlt in der config.json.")  # Führt die zugehörige Python-Anweisung aus.
    sys.exit(1)  # Führt die zugehörige Python-Anweisung aus.
app.config['TEMPLATES_AUTO_RELOAD'] = True  # Weist app.config['TEMPLATES_AUTO_RELOAD'] den berechneten Wert zu.
app.config['DEBUG'] = True  # Weist app.config['DEBUG'] den berechneten Wert zu.

def get_db():  # Definiert eine Funktion für die Anwendung.
    if 'db' not in g:  # Prüft die angegebene Bedingung.
        g.db = db.Database()  # Weist g.db den berechneten Wert zu.
    return g.db  # Gibt das berechnete Ergebnis zurück.

with app.app_context():  # Öffnet einen Kontext und verwaltet dessen Lebenszyklus.
    db.use(get_db())  # Führt die zugehörige Aktion oder Ausgabe aus.
    if not db.finde_benutzer_by_username("admin"):  # Prüft die angegebene Bedingung.
        passwort = config["default_admin_pass"]  # Behandelt diesen Block bewusst ohne zusätzliche Anweisung.
        db.init_db()  # Führt die zugehörige Aktion oder Ausgabe aus.
        if not passwort:  # Prüft die angegebene Bedingung.
            passwort = generiere_passwort()  # Behandelt diesen Block bewusst ohne zusätzliche Anweisung.

        print(f"Benutzer 'admin' wird angelegt mit passwort: {passwort}")  # Führt die zugehörige Aktion oder Ausgabe aus.
        db.erstelle_benutzer("Administrator", "admin", passwort, admin=True)  # Weist der Variablen oder dem Objekt den berechneten Wert zu.



os.makedirs("data", exist_ok=True)  # Weist os.makedirs("data", exist_ok den berechneten Wert zu.

@app.teardown_appcontext  # Registriert einen Dekorator für die folgende Definition.
def close_db(exception):  # Definiert eine Funktion für die Anwendung.
    db = g.pop('db', None)  # Weist db den berechneten Wert zu.
    if db is not None:  # Prüft die angegebene Bedingung.
        db.close()  # Führt die zugehörige Aktion oder Ausgabe aus.

@app.before_request  # Registriert einen Dekorator für die folgende Definition.
def before_request():  # Definiert eine Funktion für die Anwendung.
    if 'user' not in session and request.endpoint != 'login':  # Prüft die angegebene Bedingung.
        return redirect(url_for('login'))  # Gibt das berechnete Ergebnis zurück.

@app.route('/login', methods=['GET', 'POST'])  # Registriert einen Dekorator für die folgende Definition.
def login():  # Definiert eine Funktion für die Anwendung.
    db.use(get_db())  # Führt die zugehörige Aktion oder Ausgabe aus.
    if request.method == 'POST':  # Prüft die angegebene Bedingung.
        benutzername = request.form.get('benutzername', '').lower()  # Weist benutzername den berechneten Wert zu.
        passwort = request.form['passwort']  # Behandelt diesen Block bewusst ohne zusätzliche Anweisung.

        benutzer = db.finde_benutzer_by_username(benutzername)  # Weist benutzer den berechneten Wert zu.

        if benutzer and check_password_hash(benutzer['passwort'], passwort):  # Prüft die angegebene Bedingung.
            session['user'] = benutzername  # Weist session['user'] den berechneten Wert zu.
            session['realname'] = benutzer['name']  # Weist session['realname'] den berechneten Wert zu.
            session['clientID'] = db.erstelle_client(request.remote_addr,benutzer['id'])  # Weist session['clientID'] den berechneten Wert zu.
            if benutzer['admin']:  # Prüft die angegebene Bedingung.
                logging.info(f"Admin-Benutzer {benutzername} angemeldet")  # Führt die zugehörige Aktion oder Ausgabe aus.
                session['user_role']='admin'  # Weist session['user_role'] den berechneten Wert zu.
            return redirect(url_for('index'))  # Gibt das berechnete Ergebnis zurück.
        else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
            return render_template('login.html', error=True)  # Gibt das berechnete Ergebnis zurück.

    return render_template('login.html')  # Gibt das berechnete Ergebnis zurück.

@app.route("/logout", methods=['GET', 'POST'])  # Registriert einen Dekorator für die folgende Definition.
def logout():  # Definiert eine Funktion für die Anwendung.
    session.clear()  # Führt die zugehörige Python-Anweisung aus.
    return redirect(url_for("login"))  # Gibt das berechnete Ergebnis zurück.


@app.route('/backupsql', methods=['GET', 'POST'])  # Registriert einen Dekorator für die folgende Definition.
def backupsql():  # Definiert eine Funktion für die Anwendung.
    db.use(get_db())  # Führt die zugehörige Aktion oder Ausgabe aus.
    if session.get('user_role') != 'admin':  # Prüft die angegebene Bedingung.
        return "Zugriff verweigert", 403  # Gibt das berechnete Ergebnis zurück.
    return Response(db.dump(), mimetype="text/plain", headers={"Content-Disposition": "attachment;filename=backup.sql"  # Gibt das berechnete Ergebnis zurück.
                                                                       })  # Führt die zugehörige Python-Anweisung aus.


@app.route('/admin', methods=['GET', 'POST'])  # Registriert einen Dekorator für die folgende Definition.
def admin():  # Definiert eine Funktion für die Anwendung.
    if session.get('user_role') != 'admin':  # Prüft die angegebene Bedingung.
        return "Zugriff verweigert", 403  # Gibt das berechnete Ergebnis zurück.

    db.use(get_db())  # Führt die zugehörige Aktion oder Ausgabe aus.
    if request.method == 'POST':  # Prüft die angegebene Bedingung.
        if request.is_json:  # Prüft die angegebene Bedingung.
            data = request.get_json()  # Weist data den berechneten Wert zu.
        else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
            data = request.form  # Weist data den berechneten Wert zu.
        action = data.get('action')  # Weist action den berechneten Wert zu.
        logging.info(f"admin-POST-request mit Daten: {data}")  # Führt die zugehörige Aktion oder Ausgabe aus.

        if action == 'create_user':  # Prüft die angegebene Bedingung.
            print(data)  # Führt die zugehörige Aktion oder Ausgabe aus.
            realname = data.get('realname', '').strip()  # Weist realname den berechneten Wert zu.
            username = data.get('username', '').strip()  # Weist username den berechneten Wert zu.
            password = data.get('password', '')  # Behandelt diesen Block bewusst ohne zusätzliche Anweisung.
            username = username.lower()  # Weist username den berechneten Wert zu.

            if not re.fullmatch(r"[A-Za-zÄÖÜäöüß\s]+", realname):  # Prüft die angegebene Bedingung.
                logging.error(f"Versuch Benutzer mit ungültigem Real-Namen anzulegen {realname}")  # Führt die zugehörige Aktion oder Ausgabe aus.
                return "Ungültiger Name", 400  # Gibt das berechnete Ergebnis zurück.
            if not re.fullmatch(r"[A-Za-z0-9]+", username):  # Prüft die angegebene Bedingung.
                return "Ungültiger Benutzername", 400  # Gibt das berechnete Ergebnis zurück.
            if len(password) < 3:  # Prüft die angegebene Bedingung.
                return "Passwort zu kurz", 400  # Gibt das berechnete Ergebnis zurück.
            if db.finde_benutzer_by_username(username):  # Prüft die angegebene Bedingung.
                return "Benutzer existiert bereits"  # Gibt das berechnete Ergebnis zurück.

            db.erstelle_benutzer(realname, username, password, admin=data.get('admin',False))  # Weist der Variablen oder dem Objekt den berechneten Wert zu.
            return "Benutzer erstellt"  # Gibt das berechnete Ergebnis zurück.
        elif action == 'new_passwort':  # Prüft eine alternative Bedingung.
            benutzername = request.form.get('benutzername')  # Weist benutzername den berechneten Wert zu.
            new_pass = request.form.get('new_pass')  # Weist new_pass den berechneten Wert zu.
            if (db.passwort_aendern(benutzername, new_pass)):  # Prüft die angegebene Bedingung.
                return "Passwort, erfolgreich geändert", 200  # Gibt das berechnete Ergebnis zurück.
            return "Fehler bei der Passwortänderung", 400  # Gibt das berechnete Ergebnis zurück.
        elif action == 'delete_user':  # Prüft eine alternative Bedingung.
            logging.info("Action delete_user")  # Führt die zugehörige Aktion oder Ausgabe aus.
            nummer = data.get('nummer')  # Weist nummer den berechneten Wert zu.
            if nummer:  # Prüft die angegebene Bedingung.
                if (not db.loesche_userID(nummer)):  # Prüft die angegebene Bedingung.
                    return "DB - Fehler", 400  # Gibt das berechnete Ergebnis zurück.
                return "Erfolg", 200  # Gibt das berechnete Ergebnis zurück.
            else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
                return "Keine Nutzernummer angegeben", 400  # Gibt das berechnete Ergebnis zurück.
        elif action == 'delete_swimmer':  # Prüft eine alternative Bedingung.
            logging.info("Action delete_swimmer")  # Führt die zugehörige Aktion oder Ausgabe aus.
            nummer = data.get('nummer')  # Weist nummer den berechneten Wert zu.
            if nummer:  # Prüft die angegebene Bedingung.
                if (not db.loesche_schwimmer(nummer)):  # Prüft die angegebene Bedingung.
                    return "DB - Fehler", 400  # Gibt das berechnete Ergebnis zurück.
                return "Erfolg", 200  # Gibt das berechnete Ergebnis zurück.
            else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
                return "Keine Schwimmernummer angegeben", 400  # Gibt das berechnete Ergebnis zurück.
        elif action == 'edit_swimmer':  # Prüft eine alternative Bedingung.
            nummer = data.get('nummer')  # Weist nummer den berechneten Wert zu.
            if not nummer:  # Prüft die angegebene Bedingung.
                return "Keine Schwimmernummer angegeben", 400  # Gibt das berechnete Ergebnis zurück.
            felder = {}  # Weist felder den berechneten Wert zu.
            if 'vorname'     in data: felder['vorname']     = data.get('vorname', '').strip()  # Prüft die angegebene Bedingung.
            if 'nachname'    in data: felder['nachname']    = data.get('nachname', '').strip()  # Prüft die angegebene Bedingung.
            if 'gruppe'      in data: felder['gruppe']      = data.get('gruppe', '').strip()  # Prüft die angegebene Bedingung.
            if 'istKind'     in data: felder['istKind']     = 1 if data.get('istKind') in (True, 1, '1', 'true', 'True') else 0  # Prüft die angegebene Bedingung.
            if 'bahnanzahl'  in data: felder['bahnanzahl']  = int(data.get('bahnanzahl'))  # Prüft die angegebene Bedingung.
            if not felder:  # Prüft die angegebene Bedingung.
                return "Keine Felder zum Ändern angegeben", 400  # Gibt das berechnete Ergebnis zurück.
            logging.info(f"Schwimmer {nummer} wird bearbeitet: {felder}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            if not db.update_schwimmer(int(nummer), **felder):  # Prüft die angegebene Bedingung.
                return "DB - Fehler", 400  # Gibt das berechnete Ergebnis zurück.
            return "Erfolg", 200  # Gibt das berechnete Ergebnis zurück.
        elif action == 'edit_user':  # Prüft eine alternative Bedingung.
            user_id = data.get('id')  # Weist user_id den berechneten Wert zu.
            if not user_id:  # Prüft die angegebene Bedingung.
                return "Keine Benutzer-ID angegeben", 400  # Gibt das berechnete Ergebnis zurück.
            felder = {}  # Weist felder den berechneten Wert zu.
            if 'name'  in data: felder['name']  = data.get('name', '').strip()  # Prüft die angegebene Bedingung.
            if 'admin' in data: felder['admin'] = 1 if data.get('admin') in (True, 1, '1', 'true', 'True') else 0  # Prüft die angegebene Bedingung.
            if 'passwort' in data and data.get('passwort', '').strip():  # Prüft die angegebene Bedingung.
                from werkzeug.security import generate_password_hash  # Importiert die angegebenen Module oder Symbole.
                felder['passwort'] = generate_password_hash(data['passwort'].strip())  # Weist felder['passwort'] den berechneten Wert zu.
            if not felder:  # Prüft die angegebene Bedingung.
                return "Keine Felder zum Ändern angegeben", 400  # Gibt das berechnete Ergebnis zurück.
            logging.info(f"Benutzer {user_id} wird bearbeitet: { {k:v for k,v in felder.items() if k != 'passwort'} }")  # Weist der Variablen oder dem Objekt den berechneten Wert zu.
            if not db.update_benutzer_by_id(int(user_id), **felder):  # Prüft die angegebene Bedingung.
                return "DB - Fehler", 400  # Gibt das berechnete Ergebnis zurück.
            return "Erfolg", 200  # Gibt das berechnete Ergebnis zurück.
        elif action == 'get_table_benutzer':  # Prüft eine alternative Bedingung.
            return jsonify(db.liste_tabelle('benutzer'))  # Gibt das berechnete Ergebnis zurück.
        elif action == 'get_table_clients':  # Prüft eine alternative Bedingung.
            logging.info("Tabelle clients wird abgerufen")  # Führt die zugehörige Aktion oder Ausgabe aus.
            return jsonify(db.liste_tabelle('clients'))  # Gibt das berechnete Ergebnis zurück.
        elif action == 'get_table_swimmer':  # Prüft eine alternative Bedingung.
            logging.info("Tabelle swimmer wird abgerufen")  # Führt die zugehörige Aktion oder Ausgabe aus.
            return jsonify(db.liste_tabelle('schwimmer'))  # Gibt das berechnete Ergebnis zurück.
        elif action == 'get_table_actions':  # Prüft eine alternative Bedingung.
            logging.info("Tabelle actions wird abgerufen")  # Führt die zugehörige Aktion oder Ausgabe aus.
            return jsonify(db.liste_tabelle('actions')), 200  # Gibt das berechnete Ergebnis zurück.
        elif action == 'get_table_actions_paged':  # Prüft eine alternative Bedingung.
            limit = int(data.get('limit', 50))  # Weist limit den berechneten Wert zu.
            page  = int(data.get('page',  1))  # Weist page den berechneten Wert zu.
            offset = (page - 1) * limit  # Weist offset den berechneten Wert zu.
            logging.info(f"Tabelle actions paginiert: Seite {page}, Limit {limit}, Offset {offset}")  # Führt die zugehörige Aktion oder Ausgabe aus.
            rows  = db.liste_tabelle_paged('actions', limit, offset)  # Weist rows den berechneten Wert zu.
            total = db.count_tabelle('actions')  # Weist total den berechneten Wert zu.
            return jsonify({'data': rows, 'total': total, 'page': page, 'limit': limit}), 200  # Gibt das berechnete Ergebnis zurück.
        elif action == 'get_swimmer_log':  # Prüft eine alternative Bedingung.
            nummer = int(data.get('nummer', 0))  # Weist nummer den berechneten Wert zu.
            schwimmer = db.lies_schwimmer(nummer)  # Weist schwimmer den berechneten Wert zu.
            actions  = db.finde_actions_by_schwimmer_nummer(nummer)  # Weist actions den berechneten Wert zu.
            return jsonify({'schwimmer': schwimmer, 'actions': actions}), 200  # Gibt das berechnete Ergebnis zurück.
        elif action == 'get_checkAnzahlTable':  # Prüft eine alternative Bedingung.
            logging.info("Tabelle checkAnzahlen wird abgerufen")  # Führt die zugehörige Aktion oder Ausgabe aus.
            return jsonify(db.checkBahnenAnzahlen()), 200  # Gibt das berechnete Ergebnis zurück.
        elif action == 'import_schwimmer':  # Prüft eine alternative Bedingung.
            schwimmer_liste = data.get("data", [])  # Weist schwimmer_liste den berechneten Wert zu.
            logging.info(f"Schwimmer werden importiert - Daten enthalten {len(schwimmer_liste)} Schwimmer")  # Führt die zugehörige Aktion oder Ausgabe aus.
            if not isinstance(schwimmer_liste, list):  # Prüft die angegebene Bedingung.
                return jsonify({"error": "Datenformat ungültig"}), 400  # Gibt das berechnete Ergebnis zurück.

            db.current().setBegin(True)  # Führt die zugehörige Aktion oder Ausgabe aus.
            validierte = []  # Weist validierte den berechneten Wert zu.
            for s in schwimmer_liste:  # Wiederholt die Verarbeitung für jedes Element.
                nummer = s.get("nummer")  # Weist nummer den berechneten Wert zu.
                vorname = s.get("vorname")  # Weist vorname den berechneten Wert zu.
                if (vorname == 0 or vorname == '0'): vorname = None  # Prüft die angegebene Bedingung.
                nachname = s.get("nachname", None)  # Weist nachname den berechneten Wert zu.
                istKind = s.get("istKind")  # Weist istKind den berechneten Wert zu.
                istErw = s.get("istErw")  # Weist istErw den berechneten Wert zu.
                if (istKind and (istKind not in [0, '0'])):  # Prüft die angegebene Bedingung.
                    istKind = 1  # Weist istKind den berechneten Wert zu.
                if (istErw and istKind != 1 and (istErw==0 or istErw == '0' or istErw == 'Nein')):  # Prüft die angegebene Bedingung.
                    istKind = 1  # Weist istKind den berechneten Wert zu.
                gruppe = s.get("gruppe",None)  # Weist gruppe den berechneten Wert zu.
                if (gruppe == 0 or gruppe == '0'): gruppe = None  # Prüft die angegebene Bedingung.
                geschlecht = s.get("geschlecht", None)  # Weist geschlecht den berechneten Wert zu.
                if not nummer or not vorname:  # Prüft die angegebene Bedingung.
                    continue  # Setzt mit dem nächsten Schleifendurchlauf fort.
                args = {  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
                    "nummer": nummer,  # Führt die zugehörige Python-Anweisung aus.
                    "erstellt_von_client_id": session['clientID'],  # Führt die zugehörige Python-Anweisung aus.
                    "vorname": vorname,  # Führt die zugehörige Python-Anweisung aus.
                    "nachname": nachname,  # Führt die zugehörige Python-Anweisung aus.
                    "istKind": istKind,  # Führt die zugehörige Python-Anweisung aus.
                    "gruppe": gruppe  # Führt die zugehörige Python-Anweisung aus.
                }  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.

                filtered_args = {k: v for k, v in args.items() if v is not None}  # Weist filtered_args den berechneten Wert zu.

                if (db.insertOrUpdateSchwimmer(**filtered_args)):  # Prüft die angegebene Bedingung.
                    validierte.append(filtered_args)  # Führt die zugehörige Python-Anweisung aus.

            logging.info(f"Importiert wurden {len(validierte)} Schwimmer")  # Führt die zugehörige Aktion oder Ausgabe aus.
            db.current().setBegin(False)  # Führt die zugehörige Aktion oder Ausgabe aus.

            print("Validierte [0:10]", validierte[0:10])  # Führt die zugehörige Aktion oder Ausgabe aus.

            return jsonify({"status": "ok", "importiert": len(validierte)}), 200  # Gibt das berechnete Ergebnis zurück.
        elif action == 'import_benutzer':  # Prüft eine alternative Bedingung.
            benutzer_liste = data.get("data", [])  # Weist benutzer_liste den berechneten Wert zu.
            logging.info(f"Benutzer werden importiert - {len(benutzer_liste)} Einträge")  # Führt die zugehörige Aktion oder Ausgabe aus.
            if not isinstance(benutzer_liste, list):  # Prüft die angegebene Bedingung.
                return jsonify({"error": "Datenformat ungültig"}), 400  # Gibt das berechnete Ergebnis zurück.
            neu = 0  # Weist neu den berechneten Wert zu.
            aktualisiert = 0  # Weist aktualisiert den berechneten Wert zu.
            for b in benutzer_liste:  # Wiederholt die Verarbeitung für jedes Element.
                benutzername = b.get("benutzername", "").strip().lower()  # Weist benutzername den berechneten Wert zu.
                if not benutzername:  # Prüft die angegebene Bedingung.
                    continue  # Setzt mit dem nächsten Schleifendurchlauf fort.
                name = b.get("name", "").strip() or benutzername  # Weist name den berechneten Wert zu.
                passwort = b.get("passwort", "").strip()  # Behandelt diesen Block bewusst ohne zusätzliche Anweisung.
                admin_val = b.get("admin", "0")  # Weist admin_val den berechneten Wert zu.
                is_admin = admin_val in (1, "1", "true", "True", True)  # Weist is_admin den berechneten Wert zu.
                vorhandener = db.finde_benutzer_by_username(benutzername)  # Weist vorhandener den berechneten Wert zu.
                if vorhandener:  # Prüft die angegebene Bedingung.
                    db.update_benutzer(benutzername, name=name, admin=int(is_admin))  # Weist db.update_benutzer(benutzername, name den berechneten Wert zu.
                    if passwort:  # Prüft die angegebene Bedingung.
                        db.passwort_aendern(benutzername, passwort)  # Führt die zugehörige Aktion oder Ausgabe aus.
                    aktualisiert += 1  # Weist aktualisiert + den berechneten Wert zu.
                else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
                    pw = passwort if passwort else generiere_passwort()  # Weist pw den berechneten Wert zu.
                    db.erstelle_benutzer(name, benutzername, pw, admin=is_admin)  # Weist der Variablen oder dem Objekt den berechneten Wert zu.
                    neu += 1  # Weist neu + den berechneten Wert zu.
            logging.info(f"Benutzer-Import: {neu} neu, {aktualisiert} aktualisiert")  # Führt die zugehörige Aktion oder Ausgabe aus.
            return jsonify({"status": "ok", "importiert": neu + aktualisiert, "neu": neu, "aktualisiert": aktualisiert}), 200  # Gibt das berechnete Ergebnis zurück.
        elif action:  # Prüft eine alternative Bedingung.
            return f"Unknown Action {action}", 400  # Gibt das berechnete Ergebnis zurück.

    params = {  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
        'user_role': session.get('user_role',""),  # Führt die zugehörige Python-Anweisung aus.
        'userrealname': session.get('realname',"Unbekannt"),  # Führt die zugehörige Python-Anweisung aus.
        'username': session.get('user',"unknown"),  # Führt die zugehörige Python-Anweisung aus.
        'clientID': session.get('clientID',"--"),  # Führt die zugehörige Python-Anweisung aus.
        'schwimmerNrLen': config["laenge_schwimmerNr_digits"]  # Führt die zugehörige Python-Anweisung aus.
    }  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
    return render_template('admin.html',**params)  # Gibt das berechnete Ergebnis zurück.



@app.route("/")  # Registriert einen Dekorator für die folgende Definition.
def index():  # Definiert eine Funktion für die Anwendung.
    return redirect(url_for('index_v2'))  # Gibt das berechnete Ergebnis zurück.

@app.route("/v1")  # Registriert einen Dekorator für die folgende Definition.
def index_v1():  # Definiert eine Funktion für die Anwendung.
    params = {  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
        'user_role': session.get('user_role',""),  # Führt die zugehörige Python-Anweisung aus.
        'userrealname': session.get('realname',"Unbekannt"),  # Führt die zugehörige Python-Anweisung aus.
        'username': session.get('user',"unknown"),  # Führt die zugehörige Python-Anweisung aus.
        'clientID': session.get('clientID',"--"),  # Führt die zugehörige Python-Anweisung aus.
        'debugfunktion': request.args.get('dbgfkt') == 'true',  # Weist 'debugfunktion': request.args.get('dbgfkt') den berechneten Wert zu.
        'card_font_size': request.args.get('size', '5')  # Führt die zugehörige Python-Anweisung aus.
    }  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
    return render_template("index.html", **params)  # Gibt das berechnete Ergebnis zurück.

@app.route("/v2")  # Registriert einen Dekorator für die folgende Definition.
def index_v2():  # Definiert eine Funktion für die Anwendung.
    params = {  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
        'user_role': session.get('user_role',""),  # Führt die zugehörige Python-Anweisung aus.
        'userrealname': session.get('realname',"Unbekannt"),  # Führt die zugehörige Python-Anweisung aus.
        'username': session.get('user',"unknown"),  # Führt die zugehörige Python-Anweisung aus.
        'clientID': session.get('clientID',"--"),  # Führt die zugehörige Python-Anweisung aus.
        'debugfunktion': request.args.get('dbgfkt') == 'true',  # Weist 'debugfunktion': request.args.get('dbgfkt') den berechneten Wert zu.
        'card_font_size': request.args.get('size', '5'),  # Führt die zugehörige Python-Anweisung aus.
        'mobile_cards_col': config.get('mobile_cards_col', 2)  # Führt die zugehörige Python-Anweisung aus.
    }  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
    return render_template("index_v2.html", **params)  # Gibt das berechnete Ergebnis zurück.

@app.route("/tastenfeld")  # Registriert einen Dekorator für die folgende Definition.
def tastenfeld():  # Definiert eine Funktion für die Anwendung.
    params = {  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
        'user_role': session.get('user_role',""),  # Führt die zugehörige Python-Anweisung aus.
        'userrealname': session.get('realname',"Unbekannt"),  # Führt die zugehörige Python-Anweisung aus.
        'username': session.get('user',"unknown"),  # Führt die zugehörige Python-Anweisung aus.
        'clientID': session.get('clientID',"--")  # Führt die zugehörige Python-Anweisung aus.
    }  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
    return render_template("tastenfeld.html", **params)  # Gibt das berechnete Ergebnis zurück.

@app.route("/main.js")  # Registriert einen Dekorator für die folgende Definition.
def send_mainjs():  # Definiert eine Funktion für die Anwendung.
    params = {  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
        'schwimmerNrLen': config["laenge_schwimmerNr_digits"]  # Führt die zugehörige Python-Anweisung aus.
    }  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
    return render_template("main.js", **params), 200, {'Content-Type': 'application/javascript'}  # Gibt das berechnete Ergebnis zurück.

@app.route("/main_v2.js")  # Registriert einen Dekorator für die folgende Definition.
def send_mainjs_v2():  # Definiert eine Funktion für die Anwendung.
    params = {  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
        'schwimmerNrLen': config["laenge_schwimmerNr_digits"],  # Führt die zugehörige Python-Anweisung aus.
        'fadeTime': config.get("fade_time_s", 0)  # Führt die zugehörige Python-Anweisung aus.
    }  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
    return render_template("main_v2.js", **params), 200, {'Content-Type': 'application/javascript'}  # Gibt das berechnete Ergebnis zurück.

@app.route("/view.js")  # Registriert einen Dekorator für die folgende Definition.
def send_viewjs():  # Definiert eine Funktion für die Anwendung.
    params = {  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
        'bahnlaenge': config["laenge_bahn_m"],  # Führt die zugehörige Python-Anweisung aus.
        'startzeit': config.get('startzeit', '2000-01-01T00:00:00Z'),  # Führt die zugehörige Python-Anweisung aus.
        'swimmer_list_interval': config.get('swimmer_list_update_interval_s', 60)  # Führt die zugehörige Python-Anweisung aus.
    }  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
    return render_template("view.js", **params), 200, {'Content-Type': 'application/javascript'}  # Gibt das berechnete Ergebnis zurück.

@app.route("/<path:filename>")  # Registriert einen Dekorator für die folgende Definition.
def static_files(filename):  # Definiert eine Funktion für die Anwendung.
    return send_from_directory("static", filename)  # Gibt das berechnete Ergebnis zurück.

@app.route("/view")  # Registriert einen Dekorator für die folgende Definition.
def view():  # Definiert eine Funktion für die Anwendung.
    return send_from_directory("static", "view.html")  # Gibt das berechnete Ergebnis zurück.

@app.route("/view2")  # Registriert einen Dekorator für die folgende Definition.
def view2():  # Definiert eine Funktion für die Anwendung.
    return send_from_directory("static", "view2.html")  # Gibt das berechnete Ergebnis zurück.

@app.route("/view2.js")  # Registriert einen Dekorator für die folgende Definition.
def send_view2js():  # Definiert eine Funktion für die Anwendung.
    params = {  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
        'bahnlaenge': config["laenge_bahn_m"],  # Führt die zugehörige Python-Anweisung aus.
        'page_interval': config.get('view2_page_interval_s', 10),  # Führt die zugehörige Python-Anweisung aus.
        'startzeit': config.get('startzeit', '2000-01-01T00:00:00Z'),  # Führt die zugehörige Python-Anweisung aus.
        'swimmer_list_interval': config.get('swimmer_list_update_interval_s', 60)  # Führt die zugehörige Python-Anweisung aus.
    }  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
    return render_template("view2.js", **params), 200, {'Content-Type': 'application/javascript'}  # Gibt das berechnete Ergebnis zurück.

@app.route("/api/ips")  # Registriert einen Dekorator für die folgende Definition.
def api_ips():  # Definiert eine Funktion für die Anwendung.
    return jsonify(get_all_ips())  # Gibt das berechnete Ergebnis zurück.

@app.route("/show_qr")  # Registriert einen Dekorator für die folgende Definition.
def show_qr():  # Definiert eine Funktion für die Anwendung.
    '''Erzeugt eine Webseite mit dem QR-Code zu einer IP
    Zum Beispiel mit <button onclick="window.open('/show_qr?ip=' + encodeURIComponent('http://192.168.0.10:8080'), '_blank')">
                QR-Code anzeigen
        </button>
    '''
    myip = get_all_ips()[0]  # Weist myip den berechneten Wert zu.
    ip_url = request.args.get("ip", f"http://{myip}:8080")  # Weist ip_url den berechneten Wert zu.
    return render_template("qr.html", ip_url=ip_url)  # Gibt das berechnete Ergebnis zurück.


@app.route("/action", methods=["POST"])  # Registriert einen Dekorator für die folgende Definition.
def action():  # Definiert eine Funktion für die Anwendung.
    try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
        db.use(get_db())  # Führt die zugehörige Aktion oder Ausgabe aus.
        clientid = session.get("clientID",-1)  # Weist clientid den berechneten Wert zu.
        user = session.get("user","unknown")  # Weist user den berechneten Wert zu.
        actions = request.get_json()  # Weist actions den berechneten Wert zu.
        print("Empfangene Actions:", actions)  # Führt die zugehörige Aktion oder Ausgabe aus.

        results = []  # Weist results den berechneten Wert zu.
        updates = []  # Weist updates den berechneten Wert zu.

        db.current().setBegin(True)  # Führt die zugehörige Aktion oder Ausgabe aus.

        for action in actions:  # Wiederholt die Verarbeitung für jedes Element.
            kommando = action.get("kommando")  # Weist kommando den berechneten Wert zu.
            parameter = action.get("parameter")  # Weist parameter den berechneten Wert zu.
            timestamp = action.get("timestamp")  # Weist timestamp den berechneten Wert zu.


            if kommando == "ADD":  # Prüft die angegebene Bedingung.
                if action.get("require_existing"):  # Prüft die angegebene Bedingung.
                    try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
                        angeforderte_nummer = int(parameter[0])  # Weist angeforderte_nummer den berechneten Wert zu.
                    except (TypeError, ValueError, IndexError):  # Behandelt einen aufgetretenen Fehler.
                        results.append({"kommando": kommando, "status": "Ungültige Startnummer"})  # Führt die zugehörige Python-Anweisung aus.
                        continue  # Setzt mit dem nächsten Schleifendurchlauf fort.

                    schwimmer = db.lies_schwimmer(angeforderte_nummer) if angeforderte_nummer > 0 else None  # Weist schwimmer den berechneten Wert zu.
                    ist_platzhalter = (  # Weist ist_platzhalter den berechneten Wert zu.
                        schwimmer is not None  # Führt die zugehörige Python-Anweisung aus.
                        and schwimmer.get("vorname") == f"Schwimmer {angeforderte_nummer}"  # Weist and schwimmer.get("vorname") den berechneten Wert zu.
                        and schwimmer.get("nachname") == "-"  # Weist and schwimmer.get("nachname") den berechneten Wert zu.
                    )  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
                    if not schwimmer or ist_platzhalter:  # Prüft die angegebene Bedingung.
                        logging.info(f"ADD abgelehnt: Startnummer {angeforderte_nummer} ist nicht angelegt")  # Führt die zugehörige Aktion oder Ausgabe aus.
                        results.append({  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
                            "kommando": kommando,  # Führt die zugehörige Python-Anweisung aus.
                            "status": f"Startnummer {angeforderte_nummer} gibt es nicht",  # Führt die zugehörige Python-Anweisung aus.
                            "nummer": angeforderte_nummer  # Führt die zugehörige Python-Anweisung aus.
                        })  # Führt die zugehörige Python-Anweisung aus.
                        continue  # Setzt mit dem nächsten Schleifendurchlauf fort.

                anz = db.erstelle_action(user, client_id=clientid, zeitstempel=str(timestamp), kommando=str(kommando), parameter=json.dumps(parameter))  # Weist anz den berechneten Wert zu.
                logging.debug(f"Aktion ist eingetragen: {"NEW" if anz>0 else "EXISTED"}")  # Führt die zugehörige Aktion oder Ausgabe aus.
                if (anz>0):  # Prüft die angegebene Bedingung.
                    try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
                        nummer = int(parameter[0])  # Weist nummer den berechneten Wert zu.
                        anzahl = int(parameter[1])  # Weist anzahl den berechneten Wert zu.
                        bahnnr = int(parameter[2]) if len(parameter) > 2 else 0  # Weist bahnnr den berechneten Wert zu.
                        logging.info(f"ADD wird ausgeführt: Schwimmer {nummer}, Anzahl {anzahl}, BahnNr {bahnnr}")  # Führt die zugehörige Aktion oder Ausgabe aus.
                        if (nummer > 0):  # Prüft die angegebene Bedingung.
                            db.aendere_bahnanzahl_um(nummer,anzahl,clientid,bahnnr=bahnnr)  # Weist der Variablen oder dem Objekt den berechneten Wert zu.
                            logging.debug("ADD ist ausgeführt")  # Führt die zugehörige Aktion oder Ausgabe aus.
                            results.append({"kommando": kommando, "status": "erfolgreich", "nummer": nummer, "anzahl": anzahl})  # Führt die zugehörige Python-Anweisung aus.
                        else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
                            logging.error(f"ADD nicht ausgeführt für ungültige Schwimmernummer {nummer}")  # Führt die zugehörige Aktion oder Ausgabe aus.
                            results.append({"kommando": kommando, "status": f"ungültige Schwimmernummer: {nummer}", "nummer": nummer, "anzahl": anzahl})  # Führt die zugehörige Python-Anweisung aus.
                        updates.append(db.lies_schwimmer(nummer))  # Führt die zugehörige Python-Anweisung aus.
                    except (ValueError, IndexError) as e:  # Behandelt einen aufgetretenen Fehler.
                        logging.info(f"Fehler bei ADD-Parametern: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
                        results.append({"kommando": kommando, "status": f"ungültige Parameter: {str(e)}"})  # Führt die zugehörige Python-Anweisung aus.
                else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
                    results.append({"kommando": kommando, "parameter": parameter, "status": "existierte bereits"})  # Führt die zugehörige Python-Anweisung aus.
            elif kommando == "GETB":  # Prüft eine alternative Bedingung.
                try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
                    logging.info(f"Schwimmer der Bahnen {parameter} werden von Nutzer:{user} und Client-ID: {clientid} abgerufen")  # Führt die zugehörige Aktion oder Ausgabe aus.
                    for bahnnr in parameter:  # Wiederholt die Verarbeitung für jedes Element.
                        updates.extend(db.lies_schwimmer_vonBahn(bahnnr))  # Führt die zugehörige Python-Anweisung aus.
                    results.append({"kommando": kommando, "status": "erfolgreich", "bahnen": parameter})  # Führt die zugehörige Python-Anweisung aus.

                except (ValueError, IndexError) as e:  # Behandelt einen aufgetretenen Fehler.
                    logging.info(f"Fehler bei GETB-Parametern: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
                    results.append({"kommando": kommando, "status": f"ungültige Parameter: {str(e)}"})  # Führt die zugehörige Python-Anweisung aus.
            elif kommando == "GET":  # Prüft eine alternative Bedingung.
                logging.info(f"Tabelle schwimmer wird von Nutzer:{user} und Client-ID: {clientid} abgerufen")  # Führt die zugehörige Aktion oder Ausgabe aus.
                if parameter == []:  # Prüft die angegebene Bedingung.
                    updates = db.liste_tabelle('schwimmer')  # Weist updates den berechneten Wert zu.
                else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
                    nummer = int(parameter[0])  # Weist nummer den berechneten Wert zu.
                    updates = [db.lies_schwimmer(nummer)]  # Weist updates den berechneten Wert zu.
            elif kommando == "VIEW":  # Prüft eine alternative Bedingung.
                if "update_swimmer" in parameter:  # Prüft die angegebene Bedingung.
                    data = {'swimmerMap': db.liste_tabelle('schwimmer')}  # Weist data den berechneten Wert zu.
                    return jsonify(data), 200  # Gibt das berechnete Ergebnis zurück.
                elif len(parameter) > 0:  # Prüft eine alternative Bedingung.
                    sinceTimestamp = parameter[0]  # Weist sinceTimestamp den berechneten Wert zu.
                    data = {'actions': db.finde_actions_after_timestamp(sinceTimestamp)}  # Weist data den berechneten Wert zu.
                    return jsonify(data), 200  # Gibt das berechnete Ergebnis zurück.
                else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
                    data = {  # Beginnt die strukturierte Datenansammlung für die folgende Verarbeitung.
                        'swimmerMap': db.liste_tabelle('schwimmer'),  # Führt die zugehörige Python-Anweisung aus.
                        'actions': db.liste_tabelle('actions')  # Führt die zugehörige Python-Anweisung aus.
                    }  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
                    return jsonify(data), 200  # Gibt das berechnete Ergebnis zurück.
            elif kommando == "ACT":  # Prüft eine alternative Bedingung.
                try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
                    nummer = int(parameter[0])  # Weist nummer den berechneten Wert zu.
                    value = int(parameter[1])  # Weist value den berechneten Wert zu.
                    logging.info(f"ACT ausgeführt: Schwimmer {nummer} erhält Activitätswert {value}")  # Führt die zugehörige Aktion oder Ausgabe aus.
                    db.erstelle_action(user, client_id=clientid, zeitstempel=str(timestamp), kommando=str(kommando), parameter=json.dumps(parameter))  # Weist db.erstelle_action(user, client_id den berechneten Wert zu.
                    if (db.update_schwimmer(nummer,aktiv = value)):  # Prüft die angegebene Bedingung.
                        results.append({"kommando": kommando, "status": "erfolgreich", "nummer": nummer, "value": value})  # Führt die zugehörige Python-Anweisung aus.
                    else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
                        results.append({"kommando": kommando, "status": "FEHLER", "nummer": nummer, "value": value})  # Führt die zugehörige Python-Anweisung aus.
                except (ValueError, IndexError) as e:  # Behandelt einen aufgetretenen Fehler.
                    logging.info(f"Fehler bei ACT-Parametern: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
                    results.append({"kommando": kommando, "status": f"ungültige Parameter: {str(e)}"})  # Führt die zugehörige Python-Anweisung aus.
            else:  # Behandelt den Fall, dass keine vorherige Bedingung zutrifft.
                logging.debug(f"Unbekanntes Kommando: {kommando}")  # Führt die zugehörige Aktion oder Ausgabe aus.
                print(f"Unbekanntes Kommando: {kommando}")  # Führt die zugehörige Aktion oder Ausgabe aus.

        db.current().setBegin(False)  # Führt die zugehörige Aktion oder Ausgabe aus.
        return jsonify({"results": results, "updates": updates}), 200  # Gibt das berechnete Ergebnis zurück.

    except Exception as e:  # Behandelt einen aufgetretenen Fehler.
        logging.error(f"Fehler beim Verarbeiten der Actions - rollback: {e}")  # Führt die zugehörige Aktion oder Ausgabe aus.
        if db.current().begin:  # Prüft die angegebene Bedingung.
            logging.info("Rollback der DB-Veränderungen aufgrund eines Fehlers")  # Führt die zugehörige Aktion oder Ausgabe aus.
            db.current().conn.rollback()  # Führt die zugehörige Aktion oder Ausgabe aus.
            db.current().begin = False  # Weist db.current().begin den berechneten Wert zu.
        return "Fehler", 400  # Gibt das berechnete Ergebnis zurück.

def run_server(reloader = False):  # Definiert eine Funktion für die Anwendung.
    app.run(host="0.0.0.0", port=8080, threaded=False, use_reloader=reloader)  # Weist app.run(host den berechneten Wert zu.

if __name__ == "__main__":  # Prüft die angegebene Bedingung.
    run_server(True)  # Führt die zugehörige Python-Anweisung aus.

