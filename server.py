import os, sys
import re #Regular Expressions
import json
import db
from datetime import datetime, timedelta
import logging
from flask import g, Flask, Response, request, jsonify, send_from_directory, redirect, url_for, session, render_template_string, render_template
from logging_config import configure_logging
from utils import generiere_passwort, get_all_ips
from werkzeug.security import check_password_hash


# Konfiguration des Loggings
configure_logging()

# Logger verwenden
logger = logging.getLogger()

# Konfiguration laden
if getattr(sys, 'frozen', False):  # Ausgeführt als .exe (gefrorener Zustand)
    base_path = os.path.dirname(sys.executable)
else:   # Ausgeführt als .py
    base_path = os.path.dirname(os.path.abspath(__file__))

config_path = os.path.join(base_path, 'config.json')

CONFIG_EDITABLE_KEYS = {
    'default_admin_pass', 'laenge_schwimmerNr_digits', 'laenge_bahn_m',
    'fade_time_s', 'mobile_cards_col', 'view2_page_interval_s', 'startzeit',
    'swimmer_list_update_interval_s', 'max_bahnen', 'v3_timer_dauer_ms', 'v3_senden_btn',
    'v3_sende_intervall_ms', 'session_lifetime_h',
    'db_host', 'db_name', 'db_user', 'db_pass',
}
CONFIG_NUMBER_KEYS = {
    'laenge_schwimmerNr_digits', 'laenge_bahn_m', 'fade_time_s',
    'mobile_cards_col', 'view2_page_interval_s', 'swimmer_list_update_interval_s',
    'max_bahnen', 'v3_timer_dauer_ms', 'v3_senden_btn', 'v3_sende_intervall_ms', 'session_lifetime_h',
}

try:
    with open(config_path, encoding="utf-8") as f:
        config =json.load(f)
        logger.info("Konfiguration geladen")
except json.JSONDecodeError as e:
    print(f"Fehler beim JSON-Decode der Konfiguration: {e}")
    logger.error(f"Fehler beim JSON-Decode der Konfiguration: {e}")
    sys.exit(0)
except Exception as e:
    print("Fehler beim lesen der Konfiguration")
    logger.error("allgemeiner Fehler beim lesen der Konfiguration")
    sys.exit(0)


app = Flask(__name__, static_folder="static", template_folder="flask_templates")
app.secret_key = config["flask_secret_key"]  # nötig für Sessions
if not app.secret_key:
    print("Fehler: 'flask_secret_key' fehlt in der config.json.")
    logger.error("Fehler: 'flask secret_key' fehlt in der config.json.")
    sys.exit(1)
app.config['TEMPLATES_AUTO_RELOAD'] = True
app.config['DEBUG'] = True
app.permanent_session_lifetime = timedelta(hours=int(config.get('session_lifetime_h', 24)))

def get_db():
    if 'db' not in g:
        g.db = db.Database()
    return g.db

# Benutzer admin prüfen
with app.app_context():
    db.use(get_db())
    if not db.finde_benutzer_by_username("admin"):
        passwort = config["default_admin_pass"]
        db.init_db()
        if not passwort:
            passwort = generiere_passwort()

        print(f"Benutzer 'admin' wird angelegt mit passwort: {passwort}")
        db.erstelle_benutzer("Administrator", "admin", passwort, admin=True)



# Dateien sicherstellen
os.makedirs("data", exist_ok=True)

#Datenbankverbindung nach request schliessen
@app.teardown_appcontext
def close_db(exception):
    db = g.pop('db', None)
    if db is not None:
        db.close()

# Immer prüfen, ob der Benutzer angemeldet ist
# bzw. zur Login-Seite durchlassen
@app.before_request
def before_request():
    # Überprüfen, ob der Benutzer authentifiziert ist
    if 'user' not in session and request.endpoint != 'login':
        return redirect(url_for('login'))  # Wenn der Benutzer nicht eingeloggt ist, zur Login-Seite weiterleiten

@app.route('/login', methods=['GET', 'POST'])
def login():
    db.use(get_db())
    if request.method == 'POST':
        benutzername = request.form.get('benutzername', '').lower()
        passwort = request.form['passwort']

        # Benutzerdaten aus der Datenbank holen
        benutzer = db.finde_benutzer_by_username(benutzername)
        
        if benutzer and check_password_hash(benutzer['passwort'], passwort):  # Passwort prüfen (angenommen, es ist gehasht)
            # Erfolgreich eingeloggt, Benutzer zur Hauptseite weiterleiten
            session.permanent = True
            session['user'] = benutzername  # Benutzername in der Session speichern
            session['realname'] = benutzer['name']
            session['clientID'] = db.erstelle_client(request.remote_addr,benutzer['id']) #Speichere die ClientID in der Session
            if benutzer['admin']:
                logging.info(f"Admin-Benutzer {benutzername} angemeldet")
                session['user_role']='admin'
            return redirect(url_for('index'))
        else:
            return render_template('login.html', error=True)  # Login-Seite anzeigen
            #return 'Falscher Benutzername oder Passwort', 401  # Fehler bei der Anmeldung

    return render_template('login.html')  # Login-Seite anzeigen

@app.route("/logout", methods=['GET', 'POST'])
def logout():
    #session.pop("user", None)
    session.clear() # alle infos löschen
    return redirect(url_for("login"))

#****************************
#  Admin-Angelegenheiten
#****************************

@app.route('/backupsql', methods=['GET', 'POST'])
def backupsql():
    db.use(get_db())
    if session.get('user_role') != 'admin':
        return "Zugriff verweigert", 403
    return Response(db.dump(), mimetype="text/plain", headers={"Content-Disposition": "attachment;filename=backup.sql"
                                                                       })
 

@app.route('/admin', methods=['GET', 'POST'])
def admin():
    if session.get('user_role') != 'admin':
        return "Zugriff verweigert", 403

    db.use(get_db())
    if request.method == 'POST':
        if request.is_json:
            data = request.get_json()
        else:
            data = request.form
        action = data.get('action')
        logging.info(f"admin-POST-request mit Daten: {data}")

        if action == 'create_user':
            # Benutzer erstellen
            print(data)
            realname = data.get('realname', '').strip()
            username = data.get('username', '').strip()
            password = data.get('password', '')
            username = username.lower()

            if not re.fullmatch(r"[A-Za-zÄÖÜäöüß\s]+", realname):
                logging.error(f"Versuch Benutzer mit ungültigem Real-Namen anzulegen {realname}")
                return "Ungültiger Name", 400
            if not re.fullmatch(r"[A-Za-z0-9]+", username):
                return "Ungültiger Benutzername", 400
            if len(password) < 3:
                return "Passwort zu kurz", 400
            if db.finde_benutzer_by_username(username):
                return "Benutzer existiert bereits"

            db.erstelle_benutzer(realname, username, password, admin=data.get('admin',False))
            return "Benutzer erstellt"
        elif action == 'new_passwort':
            benutzername = request.form.get('benutzername')
            new_pass = request.form.get('new_pass')
            if (db.passwort_aendern(benutzername, new_pass)):
                return "Passwort, erfolgreich geändert", 200
            return "Fehler bei der Passwortänderung", 400
        elif action == 'delete_user':
            logging.info("Action delete_user")
            nummer = data.get('nummer')
            if nummer:
                if (not db.loesche_userID(nummer)):
                    return "DB - Fehler", 400
                return "Erfolg", 200
            else:
                return "Keine Nutzernummer angegeben", 400
        elif action == 'delete_swimmer':
            logging.info("Action delete_swimmer")
            nummer = data.get('nummer')
            if nummer:
                if (not db.loesche_schwimmer(nummer)):
                    return "DB - Fehler", 400
                return "Erfolg", 200
            else:
                return "Keine Schwimmernummer angegeben", 400
        elif action == 'edit_swimmer':
            # Gesamter /admin-Endpunkt ist bereits auf user_role == 'admin' beschränkt
            nummer = data.get('nummer')
            if not nummer:
                return "Keine Schwimmernummer angegeben", 400
            felder = {}
            if 'vorname'     in data: felder['vorname']     = data.get('vorname', '').strip()
            if 'nachname'    in data: felder['nachname']    = data.get('nachname', '').strip()
            if 'gruppe'      in data: felder['gruppe']      = data.get('gruppe', '').strip()
            if 'istKind'     in data: felder['istKind']     = 1 if data.get('istKind') in (True, 1, '1', 'true', 'True') else 0
            if 'bahnanzahl'  in data: felder['bahnanzahl']  = int(data.get('bahnanzahl'))
            if not felder:
                return "Keine Felder zum Ändern angegeben", 400
            logging.info(f"Schwimmer {nummer} wird bearbeitet: {felder}")
            if not db.update_schwimmer(int(nummer), **felder):
                return "DB - Fehler", 400
            return "Erfolg", 200
        elif action == 'create_swimmer':
            nummer = data.get('nummer')
            if not nummer:
                return "Keine Schwimmernummer angegeben", 400
            nummer = int(nummer)
            if db.lies_schwimmer(nummer):
                return f"Schwimmer {nummer} existiert bereits", 409
            vorname  = data.get('vorname', '').strip()
            nachname = data.get('nachname', '').strip()
            gruppe   = data.get('gruppe', '').strip()
            istKind  = 1 if data.get('istKind') in (True, 1, '1', 'true', 'True') else 0
            logging.info(f"Schwimmer {nummer} wird angelegt")
            db.erstelle_schwimmer(nummer, None, vorname, nachname, istKind, gruppe, 0, 0, 0, 1)
            return "Erfolg", 200
        elif action == 'edit_user':
            user_id = data.get('id')
            if not user_id:
                return "Keine Benutzer-ID angegeben", 400
            felder = {}
            if 'name'  in data: felder['name']  = data.get('name', '').strip()
            if 'admin' in data: felder['admin'] = 1 if data.get('admin') in (True, 1, '1', 'true', 'True') else 0
            if 'passwort' in data and data.get('passwort', '').strip():
                from werkzeug.security import generate_password_hash
                felder['passwort'] = generate_password_hash(data['passwort'].strip())
            if not felder:
                return "Keine Felder zum Ändern angegeben", 400
            logging.info(f"Benutzer {user_id} wird bearbeitet: { {k:v for k,v in felder.items() if k != 'passwort'} }")
            if not db.update_benutzer_by_id(int(user_id), **felder):
                return "DB - Fehler", 400
            return "Erfolg", 200
        elif action == 'get_table_benutzer':
            return jsonify(db.liste_tabelle('benutzer'))
        elif action == 'get_table_clients':
            logging.info("Tabelle clients wird abgerufen")
            return jsonify(db.liste_tabelle('clients'))
        elif action == 'delete_clients_before':
            zeitpunkt = data.get('zeitpunkt')
            if not zeitpunkt:
                return "Kein Zeitpunkt angegeben", 400
            ergebnis = db.delete_clients_before(zeitpunkt, session.get('clientID', 0))
            if ergebnis is None:
                logging.error(f"Clients vor {zeitpunkt} konnten nicht gelöscht werden")
                return jsonify({'error': 'DB-Fehler beim Löschen'}), 500
            logging.info(f"{ergebnis['deleted']} Clients vor {zeitpunkt} gelöscht, {ergebnis['kept']} wegen Verweisen behalten")
            return jsonify(ergebnis), 200
        elif action == 'reset_event':
            schwimmer_loeschen = data.get('schwimmer') == 'loeschen'
            clients_loeschen = bool(data.get('clients'))
            ergebnis = db.reset_fuer_neues_event(schwimmer_loeschen, clients_loeschen, session.get('clientID', 0))
            if ergebnis is None:
                logging.error("Zurücksetzen für neues Event fehlgeschlagen – Rollback")
                return jsonify({'error': 'DB-Fehler beim Zurücksetzen, es wurde nichts geändert'}), 500
            logging.info(f"Für neues Event zurückgesetzt von {session.get('user')}: {ergebnis} "
                         f"(Schwimmer {'gelöscht' if schwimmer_loeschen else 'zurückgesetzt'})")
            return jsonify(ergebnis), 200
        elif action == 'get_table_swimmer':
            logging.info("Tabelle swimmer wird abgerufen")
            #print(db.liste_tabelle('schwimmer'))
            return jsonify(db.liste_tabelle('schwimmer'))
        elif action == 'get_table_actions':
            logging.info("Tabelle actions wird abgerufen")
            return jsonify(db.liste_tabelle('actions')), 200
        elif action == 'get_table_actions_paged':
            limit = int(data.get('limit', 50))
            page  = int(data.get('page',  1))
            offset = (page - 1) * limit
            logging.info(f"Tabelle actions paginiert: Seite {page}, Limit {limit}, Offset {offset}")
            rows  = db.liste_tabelle_paged('actions', limit, offset)
            total = db.count_tabelle('actions')
            return jsonify({'data': rows, 'total': total, 'page': page, 'limit': limit}), 200
        elif action == 'get_swimmer_log':
            nummer = int(data.get('nummer', 0))
            schwimmer = db.lies_schwimmer(nummer)
            actions  = db.finde_actions_by_schwimmer_nummer(nummer)
            return jsonify({'schwimmer': schwimmer, 'actions': actions}), 200
        elif action == 'get_checkAnzahlTable':
            logging.info("Tabelle checkAnzahlen wird abgerufen")
            return jsonify(db.checkBahnenAnzahlen()), 200
        elif action == 'import_schwimmer':
            schwimmer_liste = data.get("data", [])
            logging.info(f"Schwimmer werden importiert - Daten enthalten {len(schwimmer_liste)} Schwimmer")
            if not isinstance(schwimmer_liste, list):
                return jsonify({"error": "Datenformat ungültig"}), 400

            db.current().setBegin(True)
            # Beispiel: Daten durchgehen und validieren
            validierte = []
            for s in schwimmer_liste:
                nummer = s.get("nummer")
                vorname = s.get("vorname")
                if (vorname == 0 or vorname == '0'): vorname = None
                nachname = s.get("nachname", None)
                istKind = s.get("istKind")
                istErw = s.get("istErw")
                if (istKind and (istKind not in [0, '0'])):
                    istKind = 1
                if (istErw and istKind != 1 and (istErw==0 or istErw == '0' or istErw == 'Nein')):
                    istKind = 1
                gruppe = s.get("gruppe",None)
                if (gruppe == 0 or gruppe == '0'): gruppe = None
                geschlecht = s.get("geschlecht", None)
                if not nummer or not vorname:
                    continue  # überspringen wenn Pflichtfelder fehlen
                args = {
                    "nummer": nummer,
                    "erstellt_von_client_id": session['clientID'],
                    "vorname": vorname,
                    "nachname": nachname,
                    "istKind": istKind,
                    "gruppe": gruppe
                }

                # Entferne alle mit None
                filtered_args = {k: v for k, v in args.items() if v is not None}

                if (db.insertOrUpdateSchwimmer(**filtered_args)):
                    validierte.append(filtered_args)

            logging.info(f"Importiert wurden {len(validierte)} Schwimmer")
            db.current().setBegin(False)

            print("Validierte [0:10]", validierte[0:10])

            return jsonify({"status": "ok", "importiert": len(validierte)}), 200
        elif action == 'import_benutzer':
            benutzer_liste = data.get("data", [])
            logging.info(f"Benutzer werden importiert - {len(benutzer_liste)} Einträge")
            if not isinstance(benutzer_liste, list):
                return jsonify({"error": "Datenformat ungültig"}), 400
            neu = 0
            aktualisiert = 0
            for b in benutzer_liste:
                benutzername = b.get("benutzername", "").strip().lower()
                if not benutzername:
                    continue
                name = b.get("name", "").strip() or benutzername
                passwort = b.get("passwort", "").strip()
                admin_val = b.get("admin", "0")
                is_admin = admin_val in (1, "1", "true", "True", True)
                vorhandener = db.finde_benutzer_by_username(benutzername)
                if vorhandener:
                    db.update_benutzer(benutzername, name=name, admin=int(is_admin))
                    if passwort:
                        db.passwort_aendern(benutzername, passwort)
                    aktualisiert += 1
                else:
                    pw = passwort if passwort else generiere_passwort()
                    db.erstelle_benutzer(name, benutzername, pw, admin=is_admin)
                    neu += 1
            logging.info(f"Benutzer-Import: {neu} neu, {aktualisiert} aktualisiert")
            return jsonify({"status": "ok", "importiert": neu + aktualisiert, "neu": neu, "aktualisiert": aktualisiert}), 200
        elif action == 'get_config':
            return jsonify({k: config[k] for k in CONFIG_EDITABLE_KEYS if k in config}), 200
        elif action == 'save_config':
            updates = {k: v for k, v in data.items() if k in CONFIG_EDITABLE_KEYS}
            if not updates:
                return "Keine bekannten Schlüssel übergeben", 400
            for k in CONFIG_NUMBER_KEYS:
                if k in updates:
                    try:
                        updates[k] = int(float(updates[k]))
                    except (ValueError, TypeError):
                        return f"Ungültiger Zahlenwert für {k}", 400
            config.update(updates)
            with open(config_path, 'w', encoding='utf-8') as f:
                json.dump(config, f, ensure_ascii=False, indent=4)
            logging.info(f"Konfiguration gespeichert: {list(updates.keys())}")
            return "Konfiguration gespeichert", 200
        elif action:
            return f"Unknown Action {action}", 400

    params = {
        'user_role': session.get('user_role',""),
        'userrealname': session.get('realname',"Unbekannt"),
        'username': session.get('user',"unknown"),
        'clientID': session.get('clientID',"--"),
        'schwimmerNrLen': config["laenge_schwimmerNr_digits"]
    }
    return render_template('admin.html',**params)

#-------------------------------
#  ENDE Admin-Angelegenheiten
#-------------------------------


@app.route("/")
def index():
    return redirect(url_for('index_v3'))

@app.route("/v2")
def index_v2():
    params = {
        'user_role': session.get('user_role',""),
        'userrealname': session.get('realname',"Unbekannt"),
        'username': session.get('user',"unknown"),
        'clientID': session.get('clientID',"--"),
        'debugfunktion': request.args.get('dbgfkt') == 'true',
        'card_font_size': request.args.get('size', '5'),
        'mobile_cards_col': config.get('mobile_cards_col', 2)
    }
    return render_template("index_v2.html", **params)

@app.route("/v3")
def index_v3():
    params = {
        'user_role': session.get('user_role',""),
        'userrealname': session.get('realname',"Unbekannt"),
        'username': session.get('user',"unknown"),
        'clientID': session.get('clientID',"--"),
        'debugfunktion': request.args.get('dbgfkt') == 'true',
        'card_font_size': request.args.get('size', '5'),
        'mobile_cards_col': config.get('mobile_cards_col', 2),
        'max_bahnen': config.get('max_bahnen', 4)
    }
    return render_template("index_v3.html", **params)

@app.route("/main_v2.js")
def send_mainjs_v2():
    params = {
        'schwimmerNrLen': config["laenge_schwimmerNr_digits"],
        'fadeTime': config.get("fade_time_s", 0)
    }
    return render_template("main_v2.js", **params), 200, {'Content-Type': 'application/javascript', 'Cache-Control': 'no-store'}

@app.route("/main_v3.js")
def send_mainjs_v3():
    params = {
        'schwimmerNrLen': config["laenge_schwimmerNr_digits"],
        'maxBahnen': config.get('max_bahnen', 4),
        'fadeTime': config.get('fade_time_s', 0),
        'timerDauerMs': config.get('v3_timer_dauer_ms', 5000),
        'v3SendenBtn': config.get('v3_senden_btn', 0),
        'v3SendeIntervallMs': config.get('v3_sende_intervall_ms', 30000),
    }
    return render_template("main_v3.js", **params), 200, {'Content-Type': 'application/javascript', 'Cache-Control': 'no-store'}

@app.route("/view.js")
def send_viewjs():
    params = {
        'bahnlaenge': config["laenge_bahn_m"],
        'startzeit': config.get('startzeit', '2000-01-01T00:00:00Z'),
        'swimmer_list_interval': config.get('swimmer_list_update_interval_s', 60)
    }
    return render_template("view.js", **params), 200, {'Content-Type': 'application/javascript', 'Cache-Control': 'no-store'}

@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory("static", filename)

@app.route("/view")
def view():
    return send_from_directory("static", "view.html")

@app.route("/view2")
def view2():
    return send_from_directory("static", "view2.html")

@app.route("/view2.js")
def send_view2js():
    params = {
        'bahnlaenge': config["laenge_bahn_m"],
        'page_interval': config.get('view2_page_interval_s', 10),
        'startzeit': config.get('startzeit', '2000-01-01T00:00:00Z'),
        'swimmer_list_interval': config.get('swimmer_list_update_interval_s', 60)
    }
    return render_template("view2.js", **params), 200, {'Content-Type': 'application/javascript', 'Cache-Control': 'no-store'}

@app.route("/api/ips")
def api_ips():
    return jsonify(get_all_ips())

@app.route("/show_qr")
def show_qr():
    '''Erzeugt eine Webseite mit dem QR-Code zu einer IP
    Zum Beispiel mit <button onclick="window.open('/show_qr?ip=' + encodeURIComponent('http://192.168.0.10:8080'), '_blank')">
                QR-Code anzeigen
        </button>
    '''
    myip = get_all_ips()[0]
    ip_url = request.args.get("ip", f"http://{myip}:8080")
    return render_template("qr.html", ip_url=ip_url)


@app.route("/action", methods=["POST"])
def action():
    try:
        db.use(get_db())
        clientid = session.get("clientID",-1)
        user = session.get("user","unknown")
        if clientid > 0:
            if db.client_existiert(clientid):
                db.update_client_aktion(clientid)
            else:
                # Client wurde in der Admin-Ansicht gelöscht – neu anlegen, damit Actions einen gültigen Verweis haben
                clientid = db.erstelle_client(request.remote_addr)
                session['clientID'] = clientid
                logging.info(f"Client fehlte in der DB – neue Client-ID {clientid} vergeben")
        actions = request.get_json()
        print("Empfangene Actions:", actions)

        results = []
        updates = []

        db.current().setBegin(True)

        for action in actions:
            kommando = action.get("kommando")
            parameter = action.get("parameter")
            timestamp = action.get("timestamp")

            
            if kommando == "ADD":
                # ADD - Action muss dokumentiert werden
                # Prüfung, ob diese schon vorhanden war!!!
                anz = db.erstelle_action(user, client_id=clientid, zeitstempel=str(timestamp), kommando=str(kommando), parameter=json.dumps(parameter))
                logging.debug(f"Aktion ist eingetragen: {"NEW" if anz>0 else "EXISTED"}")
                if (anz>0):
                    try:
                        nummer = int(parameter[0])
                        anzahl = int(parameter[1])
                        bahnnr = int(parameter[2]) if len(parameter) > 2 else 0
                        logging.info(f"ADD wird ausgeführt: Schwimmer {nummer}, Anzahl {anzahl}, BahnNr {bahnnr}")
                        if (nummer > 0):
                            db.aendere_bahnanzahl_um(nummer,anzahl,clientid,bahnnr=bahnnr)
                            logging.debug("ADD ist ausgeführt")
                            results.append({"kommando": kommando, "status": "erfolgreich", "nummer": nummer, "anzahl": anzahl})
                        else:
                            logging.error(f"ADD nicht ausgeführt für ungültige Schwimmernummer {nummer}")
                            results.append({"kommando": kommando, "status": f"ungültige Schwimmernummer: {nummer}", "nummer": nummer, "anzahl": anzahl})
                        updates.append(db.lies_schwimmer(nummer))
                    except (ValueError, IndexError) as e:
                        logging.info(f"Fehler bei ADD-Parametern: {e}")
                        results.append({"kommando": kommando, "status": f"ungültige Parameter: {str(e)}"})
                else:
                    results.append({"kommando": kommando, "parameter": parameter, "status": "existierte bereits"})
            elif kommando == "GETB":
                try:
                    logging.info(f"Schwimmer der Bahnen {parameter} werden von Nutzer:{user} und Client-ID: {clientid} abgerufen")
                    for bahnnr in parameter:
                        updates.extend(db.lies_schwimmer_vonBahn(bahnnr))
                    results.append({"kommando": kommando, "status": "erfolgreich", "bahnen": parameter})
                    
                except (ValueError, IndexError) as e:
                    logging.info(f"Fehler bei GETB-Parametern: {e}")
                    results.append({"kommando": kommando, "status": f"ungültige Parameter: {str(e)}"})
            elif kommando == "GET":
                logging.info(f"Tabelle schwimmer wird von Nutzer:{user} und Client-ID: {clientid} abgerufen")
                #print(db.liste_tabelle('schwimmer'))
                if parameter == []:
                    updates = db.liste_tabelle('schwimmer')
                else:
                    nummer = int(parameter[0])
                    updates = [db.lies_schwimmer(nummer)]
            elif kommando == "VIEW": # Update des Viewbildschirms angefordert
                if "update_swimmer" in parameter: # Nur Schwimmerliste
                    data = {'swimmerMap': db.liste_tabelle('schwimmer')}
                    return jsonify(data), 200
                elif len(parameter) > 0: # Begrenzter Zeitraum
                    sinceTimestamp = parameter[0]
                    data = {'actions': db.finde_actions_after_timestamp(sinceTimestamp)}
                    return jsonify(data), 200
                else: # Vollständige Übermittlung
                    data = {
                        'swimmerMap': db.liste_tabelle('schwimmer'),
                        'actions': db.liste_tabelle('actions')
                    }
                    return jsonify(data), 200
            elif kommando == "ACT": # Status Aktiv ändern
                #raise RuntimeError("Absichtlicher Testfehler für Rollback-Test")
                try:
                    nummer = int(parameter[0])
                    value = int(parameter[1])
                    logging.info(f"ACT ausgeführt: Schwimmer {nummer} erhält Activitätswert {value}")
                    db.erstelle_action(user, client_id=clientid, zeitstempel=str(timestamp), kommando=str(kommando), parameter=json.dumps(parameter))
                    if (db.update_schwimmer(nummer, aktiv=value)):
                        results.append({"kommando": kommando, "status": "erfolgreich", "nummer": nummer, "value": value})
                    else:
                        existing = db.lies_schwimmer(nummer)
                        if existing and existing.get('aktiv') == value:
                            logging.info(f"ACT: Schwimmer {nummer} hat aktiv={value} bereits – idempotent OK")
                            results.append({"kommando": kommando, "status": "erfolgreich", "nummer": nummer, "value": value})
                        else:
                            results.append({"kommando": kommando, "status": "FEHLER", "nummer": nummer, "value": value})
                except (ValueError, IndexError) as e:
                    logging.info(f"Fehler bei ACT-Parametern: {e}")
                    results.append({"kommando": kommando, "status": f"ungültige Parameter: {str(e)}"})
            else:
                logging.debug(f"Unbekanntes Kommando: {kommando}")
                print(f"Unbekanntes Kommando: {kommando}")

        db.current().setBegin(False)
        return jsonify({"results": results, "updates": updates}), 200

    except Exception as e:
        logging.error(f"Fehler beim Verarbeiten der Actions - rollback: {e}")
        if db.current().begin:
            logging.info("Rollback der DB-Veränderungen aufgrund eines Fehlers")
            db.current().conn.rollback()
            db.current().begin = False
        return "Fehler", 400

def run_server(reloader = False):
    app.run(host="0.0.0.0", port=8080, threaded=False, use_reloader=reloader)
    #app.run(ssl_context=('cert.pem', 'key.pem'), debug=True)

if __name__ == "__main__":
    print("\033[91m" + "=" * 60)
    print("  ACHTUNG: Entwicklungsmodus!")
    print("  Fuer den Produktivbetrieb bitte wsgiserverwin.py starten.")
    print("=" * 60 + "\033[0m")
    run_server(True) #Reloader aktivieren - lädt Flask bei Dateiänderungen neu - super für Testmodus
    
