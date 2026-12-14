export type FilterType = "band" | "status" | "modes"

export type Filters = Record<FilterType, string[]>;

export const EMPTY_FILTERS: Filters = {
    band: [],
    status: [],
    modes: []
}

export const DEFAULT_COLOR = "#64748B";

export const FILTER_COLORS: Record<FilterType, Record<string, string>> = {
    band: {
        "10M": "#9333EA",
        "6M": "#DB2777",
        "4M": "#EA580C",
        "2M": "#2563EB",
        "70CM": "#16A34A",
        "23CM": "#CA8A04",
        "13CM": "#0D9488",
        "9CM": "#0891B2",
        "3CM": "#DC2626",
    },
    status: {
        "OPERATIONAL": "#16A34A",
        "NOT OPERATIONAL": "#DC2626",
        "REDUCED OUTPUT": "#EA580C",
    },
    modes: {
        "M": "#2563EB",
        "A": "#9333EA",
        "F": "#EA580C",
        "D": "#16A34A",
        "N": "#DB2777",
        "T": "#0891B2",
        "P": "#DA8A04",
        "7": "#DC2626",
        "E": "#0D9488"
    }
}