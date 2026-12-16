SELECT client_id, zeitstempel, kommando, parameter, COUNT(*) as anzahl -- Beginnt die Abfrage der gewünschten Spalten.
FROM actions -- Gibt die Quelle der abgefragten Datensätze an.
GROUP BY client_id, zeitstempel, kommando, parameter -- Fasst Datensätze nach den angegebenen Spalten zusammen.
HAVING COUNT(*) > 1; -- Filtert die gruppierten Ergebnisse.
