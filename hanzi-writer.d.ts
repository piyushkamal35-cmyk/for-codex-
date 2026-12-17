declare module 'hanzi-writer' {
  export interface HanziPoint {
    x: number;
    y: number;
  }

  export interface HanziCharacterData {
    strokes: string[];
    medians: number[][][];
    radStrokes?: number[];
  }

  export interface HanziStrokeData {
    character: string;
    drawnPath: {
      pathString: string;
      points: HanziPoint[];
    };
    isBackwards: boolean;
    strokeNum: number;
    mistakesOnStroke: number;
    totalMistakes: number;
    strokesRemaining: number;
  }

  export interface HanziQuizSummary {
    character: string;
    totalMistakes: number;
  }

  export interface HanziWriterQuizOptions {
    leniency?: number;
    showHintAfterMisses?: number | false;
    highlightOnComplete?: boolean;
    acceptBackwardsStrokes?: boolean;
    quizStartStrokeNum?: number;
    markStrokeCorrectAfterMisses?: number | false;
    averageDistanceThreshold?: number;
    onMistake?: (strokeData: HanziStrokeData) => void;
    onCorrectStroke?: (strokeData: HanziStrokeData) => void;
    onComplete?: (summary: HanziQuizSummary) => void;
  }

  export interface HanziWriterOptions {
    width?: number;
    height?: number;
    padding?: number;
    showOutline?: boolean;
    showCharacter?: boolean;
    renderer?: 'svg' | 'canvas';
    strokeAnimationSpeed?: number;
    strokeFadeDuration?: number;
    strokeHighlightSpeed?: number;
    delayBetweenStrokes?: number;
    delayBetweenLoops?: number;
    drawingFadeDuration?: number;
    drawingWidth?: number;
    strokeWidth?: number;
    outlineWidth?: number;
    strokeColor?: string;
    radicalColor?: string | null;
    highlightColor?: string;
    outlineColor?: string;
    drawingColor?: string;
    highlightCompleteColor?: string | null;
    charDataLoader?: (
      char: string,
      onLoad: (data: HanziCharacterData) => void,
      onError: (err?: unknown) => void
    ) => Promise<HanziCharacterData> | HanziCharacterData | void;
    onLoadCharDataSuccess?: ((data: HanziCharacterData) => void) | null;
    onLoadCharDataError?: ((error?: unknown) => void) | null;
  }

  export interface HanziWriterInstance {
    showCharacter(options?: { onComplete?: () => void; duration?: number }): void;
    hideCharacter(options?: { onComplete?: () => void; duration?: number }): void;
    animateCharacter(options?: { onComplete?: () => void }): void;
    showOutline(options?: { onComplete?: () => void; duration?: number }): void;
    hideOutline(options?: { onComplete?: () => void; duration?: number }): void;
    quiz(options?: HanziWriterQuizOptions): void;
    cancelQuiz(): void;
  }

  export interface HanziWriterStatic {
    create(
      element: string | HTMLElement,
      character: string,
      options?: HanziWriterOptions
    ): HanziWriterInstance;
  }

  const HanziWriter: HanziWriterStatic;
  export default HanziWriter;
}
