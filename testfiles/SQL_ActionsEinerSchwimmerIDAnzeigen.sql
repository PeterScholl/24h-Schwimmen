  SELECT -- Beginnt die Abfrage der gewünschten Spalten.
	*, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
	CAST(json_extract(parameter, '$[0]') AS INTEGER) AS schwimmerID,  -- Benennt das berechnete Ergebnis für die Ausgabe.
	json_extract(parameter, '$[1]') AS anzahl  -- Benennt das berechnete Ergebnis für die Ausgabe.
  FROM actions  -- Gibt die Quelle der abgefragten Datensätze an.
  WHERE kommando = "ADD" AND schwimmerID = 1  -- Filtert Datensätze anhand der angegebenen Bedingung.
ORDER BY zeitstempel ASC; -- Sortiert die Ergebnisse nach der angegebenen Spalte.
