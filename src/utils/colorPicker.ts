import type { Theme } from "@emotion/react";
import type { ColorLike, Hex, HsvaColor } from "@ui-types";
import Color from "color";
import { useSyncExternalStore } from "react";
import {
    buildPickerGradientStops,
    constructLinearGradient,
} from "./colorUtils";
import { clamp } from "./number";

export type PickerGradientStop = HsvaColor & { position: number; id: string };

export type ColorValueFormat = "hex" | "rgb" | "hsl";

export const COLOR_VALUE_FORMATS: ColorValueFormat[] = ["hex", "rgb", "hsl"];

export const MAX_GRADIENT_STOPS = 5;

const MIN_STOP_GAP_PERCENT = 1;

export const newGradientStopId = () =>
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const opaqueHsva = (hsva: HsvaColor): HsvaColor => ({
    h: hsva.h,
    s: hsva.s,
    v: hsva.v,
    alpha: 1,
});

export const hsvaToHex = (hsva: HsvaColor): Hex =>
    new Color({ h: hsva.h, s: hsva.s, v: hsva.v }).hex() as Hex;

export const hueToHex = (hue: number): Hex =>
    hsvaToHex({ h: hue, s: 100, v: 100, alpha: 1 });

export const createGradientStops = (
    color?: Parameters<typeof buildPickerGradientStops>[0],
    existingIds: string[] = [],
): { angle: number; stops: PickerGradientStop[] } => {
    const { angle, stops, positions } = buildPickerGradientStops(color);

    return {
        angle,
        stops: stops.map((stop, index) => ({
            ...opaqueHsva(stop),
            id: existingIds[index] ?? newGradientStopId(),
            position: positions[index] ?? 0,
        })),
    };
};

export const sortGradientStops = (stops: PickerGradientStop[]) =>
    stops
        .map((stop, index) => ({ stop, index }))
        .sort(
            (first, second) =>
                first.stop.position - second.stop.position ||
                first.index - second.index,
        )
        .map(({ stop }) => stop);

export const gradientStopsToCss = (
    angle: number,
    stops: PickerGradientStop[],
): ColorLike =>
    constructLinearGradient(
        angle,
        sortGradientStops(stops).map((stop) => ({
            color: hsvaToHex(stop),
            position: stop.position,
        })),
    );

export const clampStopPosition = (
    stops: PickerGradientStop[],
    activeId: string,
    desiredPosition: number,
): number => {
    const sorted = sortGradientStops(stops);
    const activeIndex = sorted.findIndex((stop) => stop.id === activeId);
    if (activeIndex === -1) return clamp(desiredPosition, 0, 100);

    const left = sorted[activeIndex - 1];
    const right = sorted[activeIndex + 1];
    const min = left ? left.position + MIN_STOP_GAP_PERCENT : 0;
    const max = right ? right.position - MIN_STOP_GAP_PERCENT : 100;

    return clamp(clamp(desiredPosition, min, max), 0, 100);
};

export const insertGradientStop = (
    stops: PickerGradientStop[],
    anchorId: string,
): { stops: PickerGradientStop[]; addedId: string } | null => {
    if (stops.length >= MAX_GRADIENT_STOPS) return null;

    const sorted = sortGradientStops(stops);
    const anchorIndex = Math.max(
        0,
        sorted.findIndex((stop) => stop.id === anchorId),
    );
    const anchor = sorted[anchorIndex];
    if (!anchor) return null;

    const next = sorted[anchorIndex + 1];
    const previous = sorted[anchorIndex - 1];
    const position = next
        ? (anchor.position + next.position) / 2
        : previous
          ? (previous.position + anchor.position) / 2
          : anchor.position === 100
            ? 0
            : 100;

    const addedId = newGradientStopId();
    const added: PickerGradientStop = {
        ...opaqueHsva(anchor),
        h: (anchor.h + 40) % 360,
        id: addedId,
        position,
    };

    return { stops: sortGradientStops([...sorted, added]), addedId };
};

export const removeGradientStop = (
    stops: PickerGradientStop[],
    removeId: string,
): { stops: PickerGradientStop[]; selectedId: string } | null => {
    if (stops.length <= 1) return null;

    const sorted = sortGradientStops(stops);
    const removedIndex = sorted.findIndex((stop) => stop.id === removeId);
    if (removedIndex === -1) return null;

    const remaining = sorted.filter((stop) => stop.id !== removeId);
    const selected = remaining[Math.min(removedIndex, remaining.length - 1)];

    return { stops: remaining, selectedId: selected.id };
};

export interface ColorFieldValues {
    hex: string;
    rgb: [number, number, number];
    hsl: [number, number, number];
}

export const hsvaToFieldValues = (hsva: HsvaColor): ColorFieldValues => {
    const color = new Color({ h: hsva.h, s: hsva.s, v: hsva.v });
    const rgb = color.rgb().array();
    const hsl = color.hsl().array();

    return {
        hex: color.hex().slice(1),
        rgb: [Math.round(rgb[0]), Math.round(rgb[1]), Math.round(rgb[2])],
        hsl: [Math.round(hsl[0]), Math.round(hsl[1]), Math.round(hsl[2])],
    };
};

const HEX_FIELD_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

export const parseHexField = (text: string): HsvaColor | null => {
    const match = HEX_FIELD_PATTERN.exec(text.trim());
    if (!match) return null;

    const hsv = new Color(`#${match[1]}`).hsv().array();
    return { h: hsv[0], s: hsv[1], v: hsv[2], alpha: 1 };
};

const CHANNEL_LIMITS: Record<
    Exclude<ColorValueFormat, "hex">,
    [number, number, number]
> = {
    rgb: [255, 255, 255],
    hsl: [360, 100, 100],
};

export const colorChannelMax = (
    format: Exclude<ColorValueFormat, "hex">,
    channel: 0 | 1 | 2,
) => CHANNEL_LIMITS[format][channel];

export const channelsToHsva = (
    format: Exclude<ColorValueFormat, "hex">,
    channels: [number, number, number],
    previousHue = 0,
): HsvaColor => {
    const limits = CHANNEL_LIMITS[format];
    const clamped = channels.map((value, index) =>
        clamp(Number.isFinite(value) ? value : 0, 0, limits[index]),
    ) as [number, number, number];

    const color =
        format === "rgb"
            ? Color.rgb(clamped)
            : Color.hsl(clamped[0] % 360, clamped[1], clamped[2]);
    const hsv = color.hsv().array();
    const hue =
        format === "hsl"
            ? clamped[0] % 360
            : hsv[1] === 0 || hsv[2] === 0
              ? previousHue
              : hsv[0];

    return { h: hue, s: hsv[1], v: hsv[2], alpha: 1 };
};

export const sameHsva = (first: HsvaColor, second: HsvaColor) =>
    hsvaToHex(first) === hsvaToHex(second);

export type ThemeSwatchKey =
    | "primary"
    | "neutral"
    | "success"
    | "warning"
    | "danger"
    | "info";

export const THEME_SWATCH_KEYS: ThemeSwatchKey[] = [
    "primary",
    "neutral",
    "success",
    "warning",
    "danger",
    "info",
];

export const getThemeSwatches = (
    theme: Theme,
): { key: ThemeSwatchKey; hex: Hex }[] =>
    THEME_SWATCH_KEYS.flatMap((key) => {
        try {
            return [
                {
                    key,
                    hex: new Color(theme.colors[key]).hex() as Hex,
                },
            ];
        } catch {
            return [];
        }
    });

export interface RecentColorsStorage {
    getItem: (key: string) => string | null | Promise<string | null>;
    setItem: (key: string, value: string) => void | Promise<void>;
}

export const MAX_RECENT_COLORS = 12;

const RECENT_COLORS_KEY = "mz-recent-colors";

let recentColors: Hex[] = [];
let recentColorsStorage: RecentColorsStorage | null = null;
const recentColorsListeners = new Set<() => void>();

const notifyRecentColors = () => {
    for (const listener of recentColorsListeners) listener();
};

const parseStoredRecentColors = (raw: string | null): Hex[] => {
    if (!raw) return [];
    try {
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed
            .filter(
                (value): value is string =>
                    typeof value === "string" && HEX_FIELD_PATTERN.test(value),
            )
            .map((value) => new Color(value).hex() as Hex)
            .slice(0, MAX_RECENT_COLORS);
    } catch {
        return [];
    }
};

export const configureRecentColorsStorage = async (
    storage: RecentColorsStorage,
) => {
    recentColorsStorage = storage;
    try {
        const stored = parseStoredRecentColors(
            await storage.getItem(RECENT_COLORS_KEY),
        );
        const merged = [...recentColors, ...stored].filter(
            (value, index, all) => all.indexOf(value) === index,
        );
        recentColors = merged.slice(0, MAX_RECENT_COLORS);
        notifyRecentColors();
    } catch {
        return;
    }
};

export const getRecentColors = () => recentColors;

export const addRecentColors = (colors: (string | HsvaColor)[]) => {
    const added = colors.flatMap((color) => {
        try {
            return [
                (typeof color === "string"
                    ? new Color(color).hex()
                    : hsvaToHex(color)) as Hex,
            ];
        } catch {
            return [];
        }
    });
    if (added.length === 0) return;

    const next = [...added, ...recentColors]
        .filter((value, index, all) => all.indexOf(value) === index)
        .slice(0, MAX_RECENT_COLORS);
    if (
        next.every((value, index) => value === recentColors[index]) &&
        next.length === recentColors.length
    )
        return;

    recentColors = next;
    notifyRecentColors();
    void Promise.resolve(
        recentColorsStorage?.setItem(
            RECENT_COLORS_KEY,
            JSON.stringify(recentColors),
        ),
    ).catch(() => undefined);
};

const subscribeRecentColors = (listener: () => void) => {
    recentColorsListeners.add(listener);
    return () => {
        recentColorsListeners.delete(listener);
    };
};

export const useRecentColors = () =>
    useSyncExternalStore(
        subscribeRecentColors,
        getRecentColors,
        getRecentColors,
    );

export const colorLikeToHex = (color: ColorLike | HsvaColor): Hex | null => {
    try {
        return typeof color === "string"
            ? (new Color(color).hex() as Hex)
            : hsvaToHex(color);
    } catch {
        return null;
    }
};
