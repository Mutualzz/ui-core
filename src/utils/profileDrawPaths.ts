export interface ProfileDrawPoint {
    x: number;
    y: number;
}

export interface ProfileDrawSketchPath {
    paths: ProfileDrawPoint[];
    strokeWidth: number;
    strokeColor: string;
    drawMode: boolean;
}

export interface ProfileDrawStroke {
    d: string;
    color: string;
    width: number;
}

export interface ProfileDrawStrokeState {
    strokes: ProfileDrawStroke[];
    backgroundColor?: string;
    canvasSize?: number;
}

export const PROFILE_DRAW_MOBILE_CANVAS_SIZE = 320;

export const isProfileDrawStrokeState = (
    value: unknown,
): value is ProfileDrawStrokeState =>
    typeof value === "object" &&
    value !== null &&
    Array.isArray((value as ProfileDrawStrokeState).strokes);

export const isProfileDrawSketchPaths = (
    value: unknown,
): value is ProfileDrawSketchPath[] =>
    Array.isArray(value) &&
    value.every(
        (entry) =>
            typeof entry === "object" &&
            entry !== null &&
            Array.isArray((entry as ProfileDrawSketchPath).paths),
    );

export const getProfileDrawSvgSize = (
    svgData: string | null | undefined,
): number | null => {
    const viewBox = svgData?.match(
        /viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"/,
    );
    if (!viewBox) return null;
    const width = Number(viewBox[1]);
    return Number.isFinite(width) && width > 0 ? width : null;
};

const parseStrokePoints = (pathData: string): ProfileDrawPoint[] => {
    const numbers = pathData.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    const points: ProfileDrawPoint[] = [];
    for (let i = 0; i + 1 < numbers.length; i += 2) {
        points.push({ x: numbers[i], y: numbers[i + 1] });
    }
    return points;
};

const formatNumber = (value: number) => Number(value.toFixed(2));

export const profileDrawStrokesToSketchPaths = (
    state: ProfileDrawStrokeState,
    targetSize: number,
): ProfileDrawSketchPath[] => {
    const sourceSize = state.canvasSize ?? PROFILE_DRAW_MOBILE_CANVAS_SIZE;
    const scale = targetSize / sourceSize;

    return state.strokes
        .map((stroke) => ({
            paths: parseStrokePoints(stroke.d).map((point) => ({
                x: formatNumber(point.x * scale),
                y: formatNumber(point.y * scale),
            })),
            strokeWidth: formatNumber(stroke.width * scale),
            strokeColor: stroke.color,
            drawMode: true,
        }))
        .filter((path) => path.paths.length > 0);
};

export const profileDrawSketchPathsToStrokes = (
    paths: readonly ProfileDrawSketchPath[],
    sourceSize: number,
    targetSize: number,
    backgroundColor: string,
): ProfileDrawStroke[] => {
    const scale = targetSize / sourceSize;

    return paths
        .filter((path) => path.paths.length > 0)
        .map((path) => {
            const [first, ...rest] = path.paths;
            const start = `M ${formatNumber(first.x * scale)} ${formatNumber(first.y * scale)}`;
            const lines = rest.map(
                (point) =>
                    `L ${formatNumber(point.x * scale)} ${formatNumber(point.y * scale)}`,
            );
            return {
                d: [start, ...lines].join(" "),
                color: path.drawMode ? path.strokeColor : backgroundColor,
                width: formatNumber(path.strokeWidth * scale),
            };
        });
};
