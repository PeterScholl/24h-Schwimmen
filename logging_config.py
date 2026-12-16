

import logging  # Importiert die benötigten Module oder Symbole.
import os  # Importiert die benötigten Module oder Symbole.
os.makedirs("data", exist_ok=True)  # Weist os.makedirs("data", exist_ok den berechneten Wert zu.

def configure_logging():  # Definiert eine Funktion für die Anwendung.
    if not logging.getLogger().hasHandlers():  # Prüft die angegebene Bedingung.
        logger = logging.getLogger()  # Weist logger den berechneten Wert zu.
        logger.setLevel(logging.DEBUG)  # Führt die zugehörige Python-Anweisung aus.

        log_format = '%(asctime)s - %(levelname)s - %(message)s'  # Weist log_format den berechneten Wert zu.

        file_handler = logging.FileHandler('data/serverlog.log', mode='a', encoding='utf-8')  # Weist file_handler den berechneten Wert zu.
        file_handler.setLevel(logging.DEBUG)  # Führt die zugehörige Python-Anweisung aus.
        file_handler.setFormatter(logging.Formatter(log_format))  # Führt die zugehörige Python-Anweisung aus.

        console_handler = logging.StreamHandler()  # Weist console_handler den berechneten Wert zu.
        console_handler.setLevel(logging.INFO)  # Führt die zugehörige Python-Anweisung aus.
        console_handler.setFormatter(logging.Formatter(log_format))  # Führt die zugehörige Python-Anweisung aus.

        logger.addHandler(file_handler)  # Führt die zugehörige Python-Anweisung aus.
        logger.addHandler(console_handler)  # Führt die zugehörige Python-Anweisung aus.

def configure_logging_old():  # Definiert eine Funktion für die Anwendung.
    logging.basicConfig(  # Führt die zugehörige Aktion oder Ausgabe aus.
        level=logging.DEBUG,  # Weist level den berechneten Wert zu.
        format='%(asctime)s - %(levelname)s - %(message)s',  # Weist format den berechneten Wert zu.
        filename='data/serverlog.log',  # Weist filename den berechneten Wert zu.
        filemode='a'  # Weist filemode den berechneten Wert zu.
    )  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
