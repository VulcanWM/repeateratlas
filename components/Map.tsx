"use client"

import {useEffect, useRef, useState} from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { ExpressionSpecification } from "maplibre-gl";
import {loadRepeaters} from "@/lib/repeaters";
import {BAND_COLORS, DEFAULT_BAND_COLOR} from "@/lib/bands";

export default function Map(){
    const container = useRef<HTMLDivElement>(null);

    const [toggledBands, setToggledBands] = useState<string[]>(["10M", "6M", "4M", "2M"]);

    useEffect(() => {
        if (!container.current) return;

        const map = new maplibregl.Map({
            container: container.current,
            style: "https://tiles.openfreemap.org/styles/liberty",
            center: [-2.5, 54.5],
            zoom: 5
        });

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
            } catch (error){
                console.log(error);
            }
        })


        return () => map.remove();
    }, []);

    return <div ref={container} style={{
        width: "100vw",
        height: "100vh",
        backgroundColor: "#ffffff"
    }}/>
}