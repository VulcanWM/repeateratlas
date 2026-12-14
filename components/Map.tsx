"use client"

import {useEffect, useRef, useState} from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { ExpressionSpecification } from "maplibre-gl";
import {loadRepeaters} from "@/lib/repeaters";
import { createRepeaterPopup } from "@/lib/repeaterPopup";
import type { FilterType, Filters } from "@/lib/filters";
import { EMPTY_FILTERS, FILTER_COLORS, DEFAULT_COLOR } from "@/lib/filters";

export default function Map(){
    const container = useRef<HTMLDivElement>(null);

    const mapRef = useRef<maplibregl.Map | null>(null);
    const [mapLoaded, setMapLoaded] = useState<boolean>(false);

    const [filterType, setFilterType] = useState<FilterType>("band");
    const [availableFilters, setAvailableFilters] = useState<Filters>(EMPTY_FILTERS)
    const [selectedFilters, setSelectedFilters] = useState<Filters>(EMPTY_FILTERS)

    function toggleFilter(type: FilterType, value: string){
        setSelectedFilters(prev => ({
            ...prev,
            [type]: prev[type].includes(value)
                ? prev[type].filter(x => x !== value)
                : [...prev[type], value]
        }))
    }

    function selectAll(type: FilterType) {
        setSelectedFilters(prev => ({
            ...prev,
            [type]: availableFilters[type]
        }));
    }

    function clearFilters(type: FilterType) {
        setSelectedFilters(prev => ({
            ...prev,
            [type]: []
        }));
    }

    function resetFilters() {
        setSelectedFilters(availableFilters);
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

                const bands = [...new Set(
                    data.features.map(f => f.properties?.band)
                )];

                const statuses = [...new Set(
                    data.features.map(f => f.properties?.status)
                )]

                const modes = [...new Set(
                    data.features.flatMap(f => {
                        const mode = String(f.properties?.modes || "");
                        if (mode == ""){
                            return ["UNKNOWN"];
                        } else {
                            return mode.split("");
                        }
                    })
                )]

                const filters: Filters = {
                    band: bands,
                    status: statuses,
                    modes: modes,
                }

                setAvailableFilters(filters);
                setSelectedFilters(filters);

                console.log(filters);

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
                            ...Object.entries(FILTER_COLORS.band).flat(),
                            DEFAULT_COLOR,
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

                    new maplibregl.Popup({
                        maxWidth: "340px",
                        className: "repeater-popup",
                    })
                        .setLngLat(coordinates)
                        .setDOMContent(createRepeaterPopup(feature.properties))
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
            "all",
            [
                "in",
                ["get", "band"],
                ["literal", selectedFilters.band]
            ],
            [
                "in",
                ["get", "status"],
                ["literal", selectedFilters.status],
            ],
            [
                "any",
                ...selectedFilters.modes.map((mode): ExpressionSpecification =>
                    mode === "UNKNOWN"
                        ? ["==", ["get", "modes"], ""]
                        : ["in", mode, ["get", "modes"]]
                )
            ]
        ])
    }, [selectedFilters, mapLoaded]);

    const categories: FilterType[] = ["band", "status", "modes"];

    const categoryLabels: Record<FilterType, string> = {
        band: "Bands",
        status: "Status",
        modes: "Modes"
    }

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
                <div className="flex gap-2 mb-4">
                    {categories.map(category => (
                        <button
                            key={category}
                            onClick={() => setFilterType(category)}
                            className={`px-3 py-1 rounded-lg cursor-pointer ${
                                filterType === category
                                    ? "bg-blue-600 text-white"
                                    : "bg-gray-200 text-black"
                            }`}
                        >
                            {categoryLabels[category]}
                        </button>
                    ))}
                </div>
                <div className="flex gap-2 mb-3 text-sm">
                    <button
                        onClick={() => selectAll(filterType)}
                        className="px-2 py-1 bg-gray-100 rounded cursor-pointer hover:bg-gray-200"
                    >
                        Select all
                    </button>

                    <button
                        onClick={() => clearFilters(filterType)}
                        className="px-2 py-1 bg-gray-100 rounded cursor-pointer hover:bg-gray-200"
                    >
                        Clear
                    </button>

                    <button
                        onClick={resetFilters}
                        className="px-2 py-1 bg-gray-100 rounded cursor-pointer hover:bg-gray-200"
                    >
                        Reset all
                    </button>
                </div>
                {availableFilters[filterType].map(value => (
                    <button
                        key={value}
                        onClick={() => toggleFilter(filterType, value)}
                        className={`flex items-center gap-2 py-1 cursor-pointer ${
                            selectedFilters[filterType].includes(value)
                                ? "opacity-100"
                                : "opacity-40"
                        }`}
                    >
                        <span
                            className="px-3 py-1 rounded-full"
                            style={{
                                backgroundColor: FILTER_COLORS[filterType][value] || DEFAULT_COLOR,
                                color: "#ffffff"
                            }}
                        >
                            {value}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    )
}