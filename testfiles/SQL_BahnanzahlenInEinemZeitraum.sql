SELECT -- Beginnt die Abfrage der gewünschten Spalten.
  CAST(json_extract(parameter, '$[0]') AS INTEGER) AS schwimmerID, -- Benennt das berechnete Ergebnis für die Ausgabe.
  SUM(CAST(json_extract(parameter, '$[1]') AS INTEGER)) AS geisterstunde -- Benennt das berechnete Ergebnis für die Ausgabe.
FROM actions -- Gibt die Quelle der abgefragten Datensätze an.
WHERE kommando = "ADD" -- Filtert Datensätze anhand der angegebenen Bedingung.
  AND zeitstempel BETWEEN '2025-06-04T18:00:00' AND '2025-06-04T20:10:00' -- Ergänzt die Filterbedingung.
GROUP BY schwimmerID -- Fasst Datensätze nach den angegebenen Spalten zusammen.
ORDER BY schwimmerID; -- Sortiert die Ergebnisse nach der angegebenen Spalte.
