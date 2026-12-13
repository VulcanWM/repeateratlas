"use client"

import {useEffect, useRef, useState} from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { ExpressionSpecification } from "maplibre-gl";
import {loadRepeaters} from "@/lib/repeaters";
import {BAND_COLORS, DEFAULT_BAND_COLOR} from "@/lib/bands";

export default function Map(){
    const container = useRef<HTMLDivElement>(null);

    const [toggledBands, setToggledBands] = useState<string[]>(Object.keys(BAND_COLORS));
    const mapRef = useRef<maplibregl.Map | null>(null);
    const [mapLoaded, setMapLoaded] = useState<boolean>(true);

    function toggleBand(band: string){
        setToggledBands(prev =>
            prev.includes(band)
            ? prev.filter(x => x !== band)
            : [...prev, band]
        )
    }

    useEffect(() => {
        if (!container.current) return;

        const map = new maplibregl.Map({
            container: container.current,
            style: "https://tiles.openfreemap.org/styles/liberty",
            center: [-2.5, 54.5],
            zoom: 5
        });

        mapRef.current = map;

        map.addControl(new maplibregl.NavigationControl());

        map.on("load", async () => {
            try {
                const data = await loadRepeaters();

                map.addSource("repeaters", {
                    type: "geojson",
                    data
                })

                map.addLayer({
                    id: "repeater-points",
                    type: "circle",
                    source: "repeaters",
                    paint: {
                        "circle-radius": 5,
                        "circle-color": [
                            "match",
                            ["get", "band"],
                            ...Object.entries(BAND_COLORS).flat(),
                            DEFAULT_BAND_COLOR,
                        ] as unknown as ExpressionSpecification,
                        "circle-stroke-width": 1,
                        "circle-stroke-color": "#ffffff"
                    }
                })

                setMapLoaded(true);

                map.on("click", "repeater-points", (e) => {
                    const feature = e.features?.[0];

                    if (!feature || feature.geometry.type !== "Point") return;

                    const coordinates = feature.geometry.coordinates.slice() as [number, number]
                    const properties = feature.properties;

                    const content = document.createElement("div");
                    content.className="w-50";

                    const title = document.createElement("h3");
                    title.textContent = properties.callsign;
                    title.className = "font-bold text-base";
                    content.appendChild(title);

                    const info_div = document.createElement("div");
                    info_div.className="flex justify-between w-full"
                    content.appendChild(info_div);

                    const frequency = document.createElement("span");
                    frequency.textContent = properties.band;
                    info_div.appendChild(frequency);

                    const status = document.createElement("span");
                    status.textContent = properties.status;
                    if (properties.status == "OPERATIONAL"){
                        status.style.color = "green";
                    } else {
                        status.style.color = "red";
                    }
                    info_div.appendChild(status);

                    const hr = document.createElement("hr");
                    hr.className="w-3/4 mx-auto my-2 border-gray-300";
                    content.appendChild(hr);

                    const location_div = document.createElement("div");
                    location_div.className="flex justify-between w-full";
                    content.appendChild(location_div);

                    const elements = {
                        "Location": properties.location,
                        "TX Frequency": properties.tx + " MHz",
                        "RX Frequency": properties.rx + " MHz",
                        "Mode": properties.modes,
                    };

                    for (const property in elements){
                        const property_div = document.createElement("div");
                        property_div.className = "flex justify-between w-full";
                        content.appendChild(property_div);

                        const property_text = document.createElement("span");
                        property_text.textContent = property + ": ";
                        property_div.appendChild(property_text);

                        const property_value = document.createElement("span");
                        property_value.textContent = elements[property];
                        property_div.appendChild(property_value);
                    }

                    new maplibregl.Popup()
                        .setLngLat(coordinates)
                        .setDOMContent(content)
                        .addTo(map)
                })

                map.on("mouseenter", "repeater-points", () => {
                    map.getCanvas().style.cursor = "pointer";
                })

                map.on("mouseleave", "repeater-points", () => {
                    map.getCanvas().style.cursor = "";
                })
            } catch (error){
                console.log(error);
            }
        })


        return () => map.remove();
    }, []);

    useEffect(() => {
        const map = mapRef.current;

        if (!map || !mapLoaded) return;
        if (!map.getLayer("repeater-points")) return;

        map.setFilter("repeater-points", [
            "in",
            ["get", "band"],
            ["literal", toggledBands]
        ])
    }, [toggledBands, mapLoaded]);

    return (
        <div className="relative w-screen h-screen">
            <div ref={container} className="w-full h-full"/>

            <div className="absolute top-5 left-1/2 -translate-x-1/2 rounded-lg bg-white p-2 text-black text-lg shadow-lg font-bold">
                <span>Map of Repeaters in the UK</span>
            </div>

            <div className="absolute bottom-6 right-6 rounded-lg bg-white p-1 shadow-lg text-black text-sm">
                <span>Thank you to UKRepeaters for the data.</span>
            </div>

            <div className="absolute bottom-6 left-4 rounded-lg bg-white p-4 shadow-lg text-black">
                <h2 className="font-semibold mb-3">Bands</h2>
                {Object.entries(BAND_COLORS).map(([band, color]) => (
                    <button key={band} onClick={() => toggleBand(band)}
                        className={`flex items-center gap-2 py-1 cursor-pointer ${
                            toggledBands.includes(band) ? "opacity-100" : "opacity-40"
                        }`}
                    >
                        <span className="w-12 h-6 rounded-full" style={{backgroundColor: color, color: "#ffffff"}}>
                            {band}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    )
}