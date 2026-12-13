import { BAND_COLORS, DEFAULT_BAND_COLOR } from "@/lib/bands";

export function createRepeaterPopup(properties: Record<string, string>){
    const content = document.createElement("div");
    content.className="w-64 flex flex-col gap-3 text-slate-900";

    const title = document.createElement("h3");
    title.textContent = properties.callsign;
    title.className = "font-bold text-xl";
    content.appendChild(title);

    const info = document.createElement("div");
    info.className = "flex justify-between items-center";
    content.appendChild(info);

    const band = document.createElement("span");
    const color = BAND_COLORS[properties.band] || DEFAULT_BAND_COLOR;

    band.textContent = properties.band.toLowerCase();
    band.className = "px-2.5 py-1 rounded-md font-semibold text-xs";
    band.style.color = color;
    band.style.backgroundColor = `${color}20`;
    info.appendChild(band);

    const status = document.createElement("span");
    const operational = properties.status === "OPERATIONAL";

    status.textContent = operational
        ? "Operational"
        : properties.status;

    status.className = `text-xs font-medium ${
        operational ? "text-green-700" : "text-slate-600"
    }`

    info.appendChild(status);

    const location = document.createElement("p");
    location.textContent = properties.location;
    location.className = "text-sm text-slate-500";
    content.appendChild(location);

    const frequencies = document.createElement("div");
    frequencies.className = "grid grid-cols-2 gap-2";
    content.appendChild(frequencies);

    const elements = {
        "TX Frequency": properties.tx,
        "RX Frequency": properties.rx,
    }

    for (const [label, value] of Object.entries(elements)) {
        const card = document.createElement("div");
        card.className="bg-slate-100 rounded-lg p-3";

        const heading = document.createElement("p");
        heading.textContent = label;
        heading.className = "text-xs text-slate-500";
        card.appendChild(heading);

        const frequency = document.createElement("p");
        frequency.textContent = value;
        frequency.className = "font-semibold text-base mt-1";
        card.appendChild(frequency);

        const unit = document.createElement("p");
        unit.textContent = "MHz";
        unit.className = "text-xs text-slate-500";
        card.appendChild(unit);

        frequencies.appendChild(card);
    }

    const mode = document.createElement("div");
    mode.className = "flex justify-between items-center";

    const modeLabel = document.createElement("span");
    modeLabel.textContent = "Mode";
    modeLabel.className = "text-slate-500";

    const modeValue = document.createElement("span");
    modeValue.textContent = properties.modes;
    modeValue.className = "font-medium";

    mode.append(modeLabel, modeValue);
    content.appendChild(mode);

    return content
}