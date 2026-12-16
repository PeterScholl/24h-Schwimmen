SELECT -- Beginnt die Abfrage der gewünschten Spalten.
  id, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
  benutzer_id, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
  zeitstempel, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
  CAST(json_extract(parameter, '$[0]') AS INTEGER) AS schwimmerID, -- Benennt das berechnete Ergebnis für die Ausgabe.
  json_extract(parameter, '$[1]') AS anzahl, -- Benennt das berechnete Ergebnis für die Ausgabe.
  ROUND((julianday(zeitstempel) - julianday(LAG(zeitstempel) OVER ( -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
      PARTITION BY benutzer_id ORDER BY zeitstempel))) * 86400, 1) AS diff_in_sek -- Teilt die Fensterberechnung in Schwimmergruppen.
FROM actions -- Gibt die Quelle der abgefragten Datensätze an.
WHERE kommando = "ADD" -- Filtert Datensätze anhand der angegebenen Bedingung.
  AND schwimmerID = 2 -- Ergänzt die Filterbedingung.
ORDER BY zeitstempel ASC; -- Sortiert die Ergebnisse nach der angegebenen Spalte.
