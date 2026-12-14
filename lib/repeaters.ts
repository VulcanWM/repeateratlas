import Papa from "papaparse";
import type { FeatureCollection, Point } from "geojson";

type Repeater = {
    id: string;
    callsign: string;
    band: string;
    where: string;
    lat: string;
    lon: string;
    status: string;
    modes: string;
    "TX MHz": string;
    "RX MHz": string;
}

export async function loadRepeaters(): Promise<FeatureCollection<Point>> {
    const response = await fetch("/repeater_data.csv");

    if (!response.ok) {
        throw new Error("Failed to load repeater data");
    }

    const csv = await response.text();

    const { data } = Papa.parse<Repeater>(csv, {
        header: true,
        skipEmptyLines: true,
    });

    return {
        type: "FeatureCollection",
        features: data
            .filter(row =>
                row.lat?.trim() &&
                row.lon?.trim() &&
                Number.isFinite(Number(row.lat)) &&
                Number.isFinite(Number(row.lon)) &&
                Math.abs(Number(row.lat)) <= 90 &&
                Math.abs(Number(row.lon)) <= 180
            )
            .map(row => ({
                type: "Feature",
                geometry: {
                    type: "Point",
                    coordinates: [
                        Number(row.lon),
                        Number(row.lat)
                    ]
                },
                properties: {
                    id: row.id,
                    callsign: row.callsign,
                    band: row.band?.trim().toUpperCase() || "UNKNOWN",
                    location: row.where,
                    status: row.status?.trim().toUpperCase() || "UNKNOWN",
                    modes: row.modes?.trim().toUpperCase() || "",
                    tx: row['TX MHz'],
                    rx: row['RX MHz']
                }
            }))
    }
}
