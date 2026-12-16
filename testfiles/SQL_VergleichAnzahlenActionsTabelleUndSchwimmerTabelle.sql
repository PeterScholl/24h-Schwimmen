select  -- Beginnt die Abfrage der gewünschten Spalten.
  a.schwimmerID, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
  s.name, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
  s.bahnanzahl as Anz, -- Benennt das berechnete Ergebnis für die Ausgabe.
  a.anzahl as ActionAnz, -- Benennt das berechnete Ergebnis für die Ausgabe.
  a.kommando -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
FROM ( -- Gibt die Quelle der abgefragten Datensätze an.
  SELECT -- Beginnt die Abfrage der gewünschten Spalten.
	kommando, -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
	CAST(json_extract(parameter, '$[0]') AS INTEGER) AS schwimmerID,  -- Benennt das berechnete Ergebnis für die Ausgabe.
	count(json_extract(parameter, '$[1]')) AS anzahl  -- Benennt das berechnete Ergebnis für die Ausgabe.
  FROM actions  -- Gibt die Quelle der abgefragten Datensätze an.
  WHERE kommando = "ADD"  -- Filtert Datensätze anhand der angegebenen Bedingung.
  GROUP BY schwimmerID  -- Fasst Datensätze nach den angegebenen Spalten zusammen.
) a -- Ergänzt eine Spalte oder einen Ausdruck der SQL-Abfrage.
JOIN schwimmer s ON s.nummer = a.schwimmerID  -- Verknüpft die Datensätze mit der zweiten Tabelle.
WHERE Anz <> ActionAnz -- Filtert Datensätze anhand der angegebenen Bedingung.
ORDER BY schwimmerID ASC; -- Sortiert die Ergebnisse nach der angegebenen Spalte.
