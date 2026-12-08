"use client"

import {useEffect, useRef} from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export default function Map(){
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!container.current) return;

        const map = new maplibregl.Map({
            container: container.current,
            style: "https://tiles.openfreemap.org/styles/liberty",
            center: [-2.5, 54.5],
            zoom: 5
        });

        map.addControl(new maplibregl.NavigationControl());

        new maplibregl.Marker()
            .setLngLat([-0.1276, 51.5072])
            .setPopup(
                new maplibregl.Popup().setText("Test marker")
            )
            .addTo(map)
        return () => map.remove();
    }, []);

    return <div ref={container} style={{
        width: "100vw",
        height: "100vh",
        backgroundColor: "red"
    }}/>
}