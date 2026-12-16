<!doctype html> <!-- Deklariert den HTML5-Dokumenttyp. -->
<html> <!-- Öffnet das HTML-Dokumentelement. -->
<head> <!-- Beginnt den Metadatenbereich des Dokuments. -->
    <title>QR-Code</title> <!-- Legt den Dokumenttitel fest. -->
    <script src="/qrcode.min.js"></script> <!-- Schließt den Skriptbereich. -->
    <link rel="stylesheet" type="text/css" media="screen" href="/main.css" /> <!-- Bindet ein externes Stylesheet oder eine Ressource ein. -->
</head> <!-- Schließt das HTML-Element „head“. -->
<body> <!-- Beginnt den sichtbaren Dokumentinhalt. -->
    <h2>QR-Code für <?= $ip_url ?></h2> <!-- Definiert eine Abschnittsüberschrift. -->
    <div id="qrcode" style="padding: 20px;" onclick="window.close()"></div> <!-- Definiert einen Blockcontainer. -->
    <button onclick="window.close()">Fenster schließen</button> <!-- Definiert eine Schaltfläche. -->
    <script> <!-- Bindet ein Skript ein oder beginnt einen Skriptblock. -->
        new QRCode(document.getElementById("qrcode"), "<?= $ip_url ?>"); // Führt den angegebenen JavaScript-Schritt aus.
    </script> <!-- Schließt den Skriptbereich. -->
</body> <!-- Schließt das HTML-Element „body“. -->
</html> <!-- Schließt das HTML-Element „html“. -->
