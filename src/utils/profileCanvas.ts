export interface CanvasRect {
    width: number;
    height: number;
}

export interface PixelRect {
    left: number;
    top: number;
    width: number;
    height: number;
}

export const PROFILE_CANVAS_REF_WIDTH = 1600;

export const canvasUnit = (canvas: CanvasRect) => canvas.width;

export const isProfileBlockOnlyMe = (block: {
    hidden?: boolean | null;
    visibility?: string | null;
}) => !!block.hidden || block.visibility === "nobody";

export const isProfileBlockNotShownOnDesktop = (block: {
    hidden?: boolean | null;
    visibility?: string | null;
    hiddenOnDesktop?: boolean | null;
}) => isProfileBlockOnlyMe(block) || !!block.hiddenOnDesktop;

export const isProfileBlockFriendsOnly = (block: {
    visibility?: string | null;
}) => block.visibility === "friends";

export const PROFILE_BLOCK_ROTATION_MAX = 180;

const ROTATABLE_BLOCK_TYPES = new Set(["image", "sticker"]);

export const supportsProfileBlockRotation = (type: string) =>
    ROTATABLE_BLOCK_TYPES.has(type);

export const getProfileBlockRotation = (block: {
    type: string;
    rotation?: number | null;
}) => (supportsProfileBlockRotation(block.type) ? (block.rotation ?? 0) : 0);

export const getRotatedBounds = (
    rect: PixelRect,
    degrees: number,
): PixelRect => {
    if (!degrees) return rect;

    const radians = (degrees * Math.PI) / 180;
    const cos = Math.abs(Math.cos(radians));
    const sin = Math.abs(Math.sin(radians));
    const width = rect.width * cos + rect.height * sin;
    const height = rect.width * sin + rect.height * cos;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    return {
        left: centerX - width / 2,
        top: centerY - height / 2,
        width,
        height,
    };
};

export const PROFILE_CANVAS_MAX_UNITS = 100;

export const PROFILE_COUNTDOWN_DEFAULT_DAYS = 7;

export const PROFILE_FOLD_UNITS = 56.25;

export const PROFILE_PAGE_BOTTOM_MARGIN = 2;

export const getProfilePageHeight = (blocks: { y: number; height: number }[]) =>
    Math.min(
        PROFILE_CANVAS_MAX_UNITS,
        Math.max(
            PROFILE_FOLD_UNITS,
            getProfileContentBottom(blocks) + PROFILE_PAGE_BOTTOM_MARGIN,
        ),
    );

export const getProfileContentBottom = (
    blocks: { y: number; height: number }[],
) =>
    blocks.reduce(
        (bottom, block) => Math.max(bottom, block.y + block.height),
        0,
    );

export const percentToPixels = (
    block: { x: number; y: number; width: number; height: number },
    canvas: CanvasRect,
): PixelRect => {
    const unit = canvasUnit(canvas);
    return {
        left: (block.x / 100) * unit,
        top: (block.y / 100) * unit,
        width: (block.width / 100) * unit,
        height: (block.height / 100) * unit,
    };
};

export const alignRectToPixels = (
    rect: PixelRect,
    pixelScale: number,
): PixelRect => {
    if (!(pixelScale > 0)) return rect;
    const align = (value: number) =>
        Math.round(value * pixelScale) / pixelScale;
    const left = align(rect.left);
    const top = align(rect.top);

    return {
        left,
        top,
        width: align(rect.left + rect.width) - left,
        height: align(rect.top + rect.height) - top,
    };
};

export const sortBlocksByZIndex = <T extends { zIndex: number }>(
    blocks: T[],
): T[] => [...blocks].sort((a, b) => a.zIndex - b.zIndex);

export const nextZIndex = <T extends { zIndex: number }>(blocks: T[]) =>
    blocks.reduce((max, block) => Math.max(max, block.zIndex), 0) + 1;

export type ProfileBlockTypeName =
    | "header"
    | "text"
    | "image"
    | "music"
    | "links"
    | "activity"
    | "roles"
    | "connections"
    | "mutual"
    | "divider"
    | "quote"
    | "draw"
    | "sticker"
    | "countdown"
    | "gallery"
    | "nowPlaying"
    | "embed";

export interface ProfileBlockGeometry {
    type: ProfileBlockTypeName;
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface ProfileBlockSizeLimits {
    minWidth: number;
    maxWidth: number;
    minHeight: number;
    maxHeight: number;
    recommendedWidth: number;
    recommendedHeight: number;
}

export const PROFILE_BLOCK_SIZE_LIMITS: Record<
    ProfileBlockTypeName,
    ProfileBlockSizeLimits
> = {
    header: {
        minWidth: 25,
        maxWidth: 100,
        minHeight: 8,
        maxHeight: 45,
        recommendedWidth: 48,
        recommendedHeight: 18,
    },
    text: {
        minWidth: 10,
        maxWidth: 100,
        minHeight: 4,
        maxHeight: 55,
        recommendedWidth: 24,
        recommendedHeight: 10,
    },
    image: {
        minWidth: 8,
        maxWidth: 80,
        minHeight: 8,
        maxHeight: 80,
        recommendedWidth: 18,
        recommendedHeight: 18,
    },
    music: {
        minWidth: 14,
        maxWidth: 60,
        minHeight: 8,
        maxHeight: 36,
        recommendedWidth: 26,
        recommendedHeight: 10,
    },
    embed: {
        minWidth: 16,
        maxWidth: 100,
        minHeight: 8,
        maxHeight: 70,
        recommendedWidth: 36,
        recommendedHeight: 22,
    },
    nowPlaying: {
        minWidth: 18,
        maxWidth: 60,
        minHeight: 8,
        maxHeight: 30,
        recommendedWidth: 30,
        recommendedHeight: 12,
    },
    gallery: {
        minWidth: 14,
        maxWidth: 100,
        minHeight: 10,
        maxHeight: 70,
        recommendedWidth: 36,
        recommendedHeight: 24,
    },
    countdown: {
        minWidth: 14,
        maxWidth: 60,
        minHeight: 6,
        maxHeight: 24,
        recommendedWidth: 24,
        recommendedHeight: 10,
    },
    links: {
        minWidth: 10,
        maxWidth: 72,
        minHeight: 6,
        maxHeight: 40,
        recommendedWidth: 22,
        recommendedHeight: 12,
    },
    activity: {
        minWidth: 12,
        maxWidth: 64,
        minHeight: 4,
        maxHeight: 22,
        recommendedWidth: 22,
        recommendedHeight: 8,
    },
    roles: {
        minWidth: 10,
        maxWidth: 72,
        minHeight: 6,
        maxHeight: 30,
        recommendedWidth: 22,
        recommendedHeight: 10,
    },
    connections: {
        minWidth: 12,
        maxWidth: 72,
        minHeight: 6,
        maxHeight: 28,
        recommendedWidth: 24,
        recommendedHeight: 10,
    },
    mutual: {
        minWidth: 10,
        maxWidth: 72,
        minHeight: 6,
        maxHeight: 30,
        recommendedWidth: 22,
        recommendedHeight: 10,
    },
    divider: {
        minWidth: 10,
        maxWidth: 100,
        minHeight: 1,
        maxHeight: 8,
        recommendedWidth: 36,
        recommendedHeight: 2,
    },
    quote: {
        minWidth: 12,
        maxWidth: 80,
        minHeight: 6,
        maxHeight: 40,
        recommendedWidth: 24,
        recommendedHeight: 12,
    },
    draw: {
        minWidth: 10,
        maxWidth: 80,
        minHeight: 10,
        maxHeight: 80,
        recommendedWidth: 28,
        recommendedHeight: 28,
    },
    sticker: {
        minWidth: 6,
        maxWidth: 36,
        minHeight: 6,
        maxHeight: 36,
        recommendedWidth: 12,
        recommendedHeight: 12,
    },
};

export const getProfileBlockSizeLimits = (type: ProfileBlockTypeName) =>
    PROFILE_BLOCK_SIZE_LIMITS[type];

export const MIN_BLOCK_PERCENT = 4;
export const PROFILE_GRID_STEP = 4;

const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

export const roundPercent = (value: number) =>
    Math.round(Math.min(100, Math.max(0, value)) * 100) / 100;

export const snapPercent = (value: number, step = PROFILE_GRID_STEP) =>
    roundPercent(Math.round(value / step) * step);

export const snapRectToGrid = (
    rect: { x: number; y: number; width: number; height: number },
    step = PROFILE_GRID_STEP,
) => ({
    x: snapPercent(rect.x, step),
    y: snapPercent(rect.y, step),
    width: snapPercent(rect.width, step),
    height: snapPercent(rect.height, step),
});

export const clampBlock = <T extends ProfileBlockGeometry>(block: T): T => {
    const limits = getProfileBlockSizeLimits(block.type);
    const width = roundPercent(
        clamp(block.width, limits.minWidth, limits.maxWidth),
    );
    const height = roundPercent(
        clamp(block.height, limits.minHeight, limits.maxHeight),
    );
    const maxX = Math.max(0, 100 - width);
    const maxY = Math.max(0, 100 - height);
    const x = roundPercent(clamp(block.x, 0, maxX));
    const y = roundPercent(clamp(block.y, 0, maxY));

    return {
        ...block,
        x,
        y,
        width: roundPercent(Math.min(width, 100 - x)),
        height: roundPercent(Math.min(height, 100 - y)),
    };
};

export const snapBlockToGrid = <T extends ProfileBlockGeometry>(
    block: T,
    step = PROFILE_GRID_STEP,
): T => clampBlock({ ...block, ...snapRectToGrid(block, step) });

export const alignBlockHorizontally = <T extends ProfileBlockGeometry>(
    block: T,
): T => clampBlock({ ...block, x: roundPercent((100 - block.width) / 2) });

export const alignBlockVertically = <T extends ProfileBlockGeometry>(
    block: T,
    canvas?: CanvasRect,
): T => {
    const canvasHeightUnits =
        canvas && canvas.width > 0 ? (canvas.height / canvas.width) * 100 : 100;
    return clampBlock({
        ...block,
        y: roundPercent((canvasHeightUnits - block.height) / 2),
    });
};

export const applyRecommendedBlockSize = <T extends ProfileBlockGeometry>(
    block: T,
): T => {
    const limits = getProfileBlockSizeLimits(block.type);
    return clampBlock({
        ...block,
        width: limits.recommendedWidth,
        height: limits.recommendedHeight,
    });
};

export const normalizeProfileBlocks = <T extends ProfileBlockGeometry>(
    blocks: T[],
): T[] => blocks.map((block) => clampBlock(block));

export const pixelsToPercent = (
    rect: PixelRect,
    canvas: CanvasRect,
    blockType?: ProfileBlockTypeName,
): { x: number; y: number; width: number; height: number } => {
    const unit = canvasUnit(canvas);
    const limits = blockType ? getProfileBlockSizeLimits(blockType) : null;
    const minWidth = limits?.minWidth ?? MIN_BLOCK_PERCENT;
    const maxWidth = limits?.maxWidth ?? 100;
    const minHeight = limits?.minHeight ?? MIN_BLOCK_PERCENT;
    const maxHeight = limits?.maxHeight ?? 100;

    if (unit <= 0 || canvas.height <= 0) {
        return { x: 0, y: 0, width: minWidth, height: minHeight };
    }

    return {
        x: roundPercent(clamp((rect.left / unit) * 100, 0, 100)),
        y: roundPercent(clamp((rect.top / unit) * 100, 0, 100)),
        width: roundPercent(
            clamp((rect.width / unit) * 100, minWidth, maxWidth),
        ),
        height: roundPercent(
            clamp((rect.height / unit) * 100, minHeight, maxHeight),
        ),
    };
};

export const clampPixelRect = (
    rect: PixelRect,
    canvas: CanvasRect,
    blockType?: ProfileBlockTypeName,
): PixelRect => {
    const unit = canvasUnit(canvas);
    if (unit <= 0 || canvas.height <= 0) {
        return rect;
    }

    const limits = blockType ? getProfileBlockSizeLimits(blockType) : null;
    const minWidth = ((limits?.minWidth ?? MIN_BLOCK_PERCENT) / 100) * unit;
    const minHeight = ((limits?.minHeight ?? MIN_BLOCK_PERCENT) / 100) * unit;
    const maxWidth = ((limits?.maxWidth ?? 100) / 100) * unit;
    const maxHeight = ((limits?.maxHeight ?? 100) / 100) * unit;

    let { left, top, width, height } = rect;

    width = clamp(width, minWidth, maxWidth);
    height = clamp(height, minHeight, maxHeight);

    if (left < 0) {
        width += left;
        left = 0;
    }
    if (top < 0) {
        height += top;
        top = 0;
    }

    if (left + width > canvas.width) {
        width = canvas.width - left;
    }
    if (top + height > canvas.height) {
        height = canvas.height - top;
    }

    width = clamp(width, minWidth, Math.min(maxWidth, canvas.width - left));
    height = clamp(height, minHeight, Math.min(maxHeight, canvas.height - top));

    if (left + width > canvas.width) {
        left = Math.max(0, canvas.width - width);
    }
    if (top + height > canvas.height) {
        top = Math.max(0, canvas.height - height);
    }

    width = clamp(width, minWidth, Math.min(maxWidth, canvas.width - left));
    height = clamp(height, minHeight, Math.min(maxHeight, canvas.height - top));

    return { left, top, width, height };
};

export const createDefaultBlockContent = (
    type: ProfileBlockTypeName,
    canvas: CanvasRect,
    point?: { x: number; y: number },
): ProfileBlockGeometry & Record<string, unknown> => {
    const limits = getProfileBlockSizeLimits(type);
    const size = {
        width: limits.recommendedWidth,
        height: limits.recommendedHeight,
    };
    const canvasHeightUnits =
        canvas.width > 0 ? (canvas.height / canvas.width) * 100 : 100;
    const x = point
        ? clamp(
              (point.x / Math.max(canvas.width, 1)) * 100 - size.width / 2,
              0,
              100 - size.width,
          )
        : 50 - size.width / 2;
    const y = point
        ? clamp(
              (point.y / Math.max(canvasUnit(canvas), 1)) * 100 -
                  size.height / 2,
              0,
              canvasHeightUnits - size.height,
          )
        : type === "header"
          ? 2
          : clamp(
                canvasHeightUnits / 2 - size.height / 2,
                0,
                canvasHeightUnits - size.height,
            );

    const base: ProfileBlockGeometry = {
        type,
        x: roundPercent(x),
        y: roundPercent(y),
        width: roundPercent(size.width),
        height: roundPercent(size.height),
    };

    switch (type) {
        case "text":
            return clampBlock({ ...base, content: "New text" });
        case "image":
            return clampBlock({ ...base, src: "", objectFit: "cover" });
        case "header":
            return clampBlock({ ...base, bannerHeight: 58, bannerFocusY: 50 });
        case "music":
            return clampBlock({
                ...base,
                title: "Favorite song",
                artists: null,
                image: null,
                previewUrl: null,
                trackUrl: null,
                track: null,
            });
        case "links":
            return clampBlock({
                ...base,
                links: [{ label: "My link", url: "https://example.com" }],
            });
        case "activity":
            return clampBlock({ ...base, showCustomStatus: true });
        case "roles":
            return clampBlock({ ...base, maxRoles: 6 });
        case "connections":
            return clampBlock({ ...base });
        case "mutual":
            return clampBlock({ ...base, mode: "spaces", maxItems: 6 });
        case "divider":
            return clampBlock({ ...base, style: "line" });
        case "quote":
            return clampBlock({
                ...base,
                content: "Write a quote…",
                variant: "default",
                attribution: null,
            });
        case "draw":
            return clampBlock({
                ...base,
                svgData: null,
                paths: null,
                backgroundColor: null,
            });
        case "sticker":
            return clampBlock({
                ...base,
                type: "sticker",
                expressionId: "",
            });
        case "gallery":
            return clampBlock({ ...base, images: [], layout: "grid" });
        case "nowPlaying":
            return clampBlock({ ...base });
        case "embed":
            return clampBlock({ ...base, kind: "youtube", url: null });
        case "countdown":
            return clampBlock({
                ...base,
                targetAt: new Date(
                    Date.now() + PROFILE_COUNTDOWN_DEFAULT_DAYS * 86_400_000,
                ).toISOString(),
                title: null,
            });
    }
};
