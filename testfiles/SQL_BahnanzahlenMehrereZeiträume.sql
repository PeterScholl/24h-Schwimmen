SELECT -- Beginnt die Abfrage der gewünschten Spalten.
  CAST(json_extract(parameter, '$[0]') AS INTEGER) AS schwimmerID, -- Benennt das berechnete Ergebnis für die Ausgabe.
  SUM(CASE  -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        WHEN zeitstempel BETWEEN '2025-06-01T00:00:00' AND '2025-06-05T05:59:59'  -- Prüft eine Bedingung der Wertauswahl.
        THEN CAST(json_extract(parameter, '$[1]') AS INTEGER)  -- Liefert den Wert für den zutreffenden Fall.
        ELSE 0  -- Liefert den Standardwert, wenn kein Fall zutrifft.
      END) AS anz_frueh, -- Beendet den bedingten Ausdruck.
  SUM(CASE  -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        WHEN zeitstempel BETWEEN '2025-06-05T06:00:00' AND '2025-06-05T11:59:59'  -- Prüft eine Bedingung der Wertauswahl.
        THEN CAST(json_extract(parameter, '$[1]') AS INTEGER)  -- Liefert den Wert für den zutreffenden Fall.
        ELSE 0  -- Liefert den Standardwert, wenn kein Fall zutrifft.
      END) AS anz_mittag, -- Beendet den bedingten Ausdruck.
  SUM(CASE  -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
        WHEN zeitstempel BETWEEN '2025-06-05T12:00:00' AND '2025-06-20T17:59:59'  -- Prüft eine Bedingung der Wertauswahl.
        THEN CAST(json_extract(parameter, '$[1]') AS INTEGER)  -- Liefert den Wert für den zutreffenden Fall.
        ELSE 0  -- Liefert den Standardwert, wenn kein Fall zutrifft.
      END) AS anz_nachmittag -- Beendet den bedingten Ausdruck.
FROM actions -- Gibt die Quelle der abgefragten Datensätze an.
WHERE kommando = "ADD" -- Filtert Datensätze anhand der angegebenen Bedingung.
GROUP BY schwimmerID -- Fasst Datensätze nach den angegebenen Spalten zusammen.
ORDER BY schwimmerID; -- Sortiert die Ergebnisse nach der angegebenen Spalte.
