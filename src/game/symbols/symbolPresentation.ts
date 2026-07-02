export interface SymbolPresentation {
  label: string;
  backgroundColor: string;
  textColor: string;
  fontSize: number;
}

const defaultPresentation: SymbolPresentation = {
  label: "",
  backgroundColor: "#283142",
  textColor: "#ffffff",
  fontSize: 28,
};

const symbolPresentations: Record<string, SymbolPresentation> = {
  A: {
    label: "A",
    backgroundColor: "#8e3b46",
    textColor: "#ffffff",
    fontSize: 34,
  },
  B: {
    label: "B",
    backgroundColor: "#365c8d",
    textColor: "#ffffff",
    fontSize: 34,
  },
  C: {
    label: "C",
    backgroundColor: "#4d7c50",
    textColor: "#ffffff",
    fontSize: 34,
  },
  D: {
    label: "D",
    backgroundColor: "#7c5a9b",
    textColor: "#ffffff",
    fontSize: 34,
  },
  WILD: {
    label: "WILD",
    backgroundColor: "#b7791f",
    textColor: "#fff7d6",
    fontSize: 22,
  },
  SCATTER: {
    label: "★",
    backgroundColor: "#1d7b83",
    textColor: "#fff7d6",
    fontSize: 48,
  },
};

export function getSymbolPresentation(symbolId: string): SymbolPresentation {
  return symbolPresentations[symbolId] ?? defaultPresentation;
}
