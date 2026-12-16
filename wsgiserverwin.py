
from waitress import serve  # Importiert die angegebenen Module oder Symbole.
from server import app  # Importiert die angegebenen Module oder Symbole.
import webbrowser  # Importiert die benötigten Module oder Symbole.
import threading  # Importiert die benötigten Module oder Symbole.

if __name__ == "__main__":  # Prüft die angegebene Bedingung.
    threading.Timer(1.0, lambda: webbrowser.open("http://localhost:8080")).start()  # Führt die zugehörige Aktion oder Ausgabe aus.

    serve(app, host="0.0.0.0", port=8080)  # Weist serve(app, host den berechneten Wert zu.


