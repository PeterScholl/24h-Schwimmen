import shutil  # Importiert die benötigten Module oder Symbole.
import os  # Importiert die benötigten Module oder Symbole.
import subprocess  # Importiert die benötigten Module oder Symbole.

release_name = "swim24v0.3"  # Weist release_name den berechneten Wert zu.
dist_dir = "dist"  # Weist dist_dir den berechneten Wert zu.
release_path = os.path.join(dist_dir, release_name)  # Weist release_path den berechneten Wert zu.
zip_path = os.path.join(dist_dir, f"{release_name}.zip")  # Weist zip_path den berechneten Wert zu.

subprocess.run(  # Führt die zugehörige Aktion oder Ausgabe aus.
    [  # Beginnt die Sammlung oder Parameterliste.
        "pyinstaller",  # Führt die zugehörige Python-Anweisung aus.
        "--noconfirm",  # Führt die zugehörige Python-Anweisung aus.
        "--onedir",  # Führt die zugehörige Python-Anweisung aus.
        "wsgiserverwin.py",  # Führt die zugehörige Python-Anweisung aus.
        "--add-data",  # Führt die zugehörige Python-Anweisung aus.
        "flask_templates;flask_templates",  # Führt die zugehörige Python-Anweisung aus.
        "--add-data",  # Führt die zugehörige Python-Anweisung aus.
        "static;static",  # Führt die zugehörige Python-Anweisung aus.
    ],  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
    check=True,  # Weist check den berechneten Wert zu.
)  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.

if os.path.exists(release_path):  # Prüft die angegebene Bedingung.
    shutil.rmtree(release_path)  # Führt die zugehörige Aktion oder Ausgabe aus.
os.makedirs(release_path, exist_ok=True)  # Weist os.makedirs(release_path, exist_ok den berechneten Wert zu.

shutil.copytree(  # Führt die zugehörige Aktion oder Ausgabe aus.
    os.path.join("dist", "wsgiserverwin"),  # Führt die zugehörige Aktion oder Ausgabe aus.
    release_path,  # Führt die zugehörige Python-Anweisung aus.
    dirs_exist_ok=True,  # Weist dirs_exist_ok den berechneten Wert zu.
)  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.
shutil.copy("config.json", release_path)  # Führt die zugehörige Aktion oder Ausgabe aus.
shutil.copytree(  # Führt die zugehörige Aktion oder Ausgabe aus.
    "testfiles",  # Führt die zugehörige Python-Anweisung aus.
    os.path.join(release_path, "testfiles"),  # Führt die zugehörige Aktion oder Ausgabe aus.
)  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.

shutil.make_archive(  # Führt die zugehörige Aktion oder Ausgabe aus.
    base_name=os.path.splitext(zip_path)[0],  # Weist base_name den berechneten Wert zu.
    format="zip",  # Weist format den berechneten Wert zu.
    root_dir=release_path,  # Weist root_dir den berechneten Wert zu.
)  # Schließt die zuvor begonnene Daten- oder Aufrufstruktur ab.

print(f"{zip_path} wurde erstellt.")  # Führt die zugehörige Aktion oder Ausgabe aus.
