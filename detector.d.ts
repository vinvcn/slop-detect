export type Rule = readonly [id: string, points: number, pattern: RegExp, label: string, hint: string];
export interface Options {
    semantic?: boolean;
    markdown?: boolean;
    rules?: Rule[];
    weights?: Record<string, number>;
}
export interface Issue {
    id: string;
    points: number;
    label: string;
    hint: string;
    evidence: string;
    start: number;
    relatedSentence?: number;
}
export interface Sentence {
    text: string;
    start: number;
    score: number;
    issues: Issue[];
}
export interface Report {
    score: number | null;
    sentences: Sentence[];
}
export declare function analyze(text: string, options?: Options): Report;
