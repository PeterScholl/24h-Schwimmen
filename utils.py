import secrets  # Importiert die benötigten Module oder Symbole.
import string  # Importiert die benötigten Module oder Symbole.
import socket  # Importiert die benötigten Module oder Symbole.

def generiere_passwort(laenge=8):  # Definiert eine Funktion für die Anwendung.
    zeichen = string.ascii_letters + string.digits  # Weist zeichen den berechneten Wert zu.
    return ''.join(secrets.choice(zeichen) for _ in range(laenge))  # Gibt das berechnete Ergebnis zurück.


def get_all_ips():  # Definiert eine Funktion für die Anwendung.
    ''' Erzeugt eine Liste der IPv4-Adressen der Interfaces des Rechners
    @return Liste der IP-Adressen
    '''
    ip_list = []  # Weist ip_list den berechneten Wert zu.
    hostname = socket.gethostname()  # Weist hostname den berechneten Wert zu.
    try:  # Beginnt einen geschützten Ausnahmebehandlungsblock.
        for addr in socket.getaddrinfo(hostname, None):  # Wiederholt die Verarbeitung für jedes Element.
            ip = addr[4][0]  # Weist ip den berechneten Wert zu.
            if ip not in ip_list and ':' not in ip:  # Prüft die angegebene Bedingung.
                ip_list.append(ip)  # Führt die zugehörige Python-Anweisung aus.
    except socket.gaierror:  # Behandelt einen aufgetretenen Fehler.
        pass  # Behandelt diesen Block bewusst ohne zusätzliche Anweisung.
    return ip_list  # Gibt das berechnete Ergebnis zurück.

if __name__=="__main__":  # Prüft die angegebene Bedingung.
    zufallspasswort = generiere_passwort()  # Weist zufallspasswort den berechneten Wert zu.
    print(f"Zufallspasswort {zufallspasswort}")  # Führt die zugehörige Aktion oder Ausgabe aus.
    print(f"Liste der IP-Adressen {list(get_all_ips())}")  # Führt die zugehörige Aktion oder Ausgabe aus.
