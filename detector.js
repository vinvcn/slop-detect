// Generated from src/detector.ts by npm run build
(function (exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyze = analyze;
// Each entry is matched at most once per sentence.
const rules = [
    ['opening', 35, /在(?:当今|如今|这个)[^。！？\n，,]{0,18}(?:时代|今天|世界里)|\bin today['’]s (?:fast[- ]paced |rapidly (?:changing|evolving) |digital |modern )*(?:world|era|landscape)\b/iu,
        '模板开场', '从具体事件或变化写起。'],
    ['filler', 25, /众所周知|不难发现|值得(?:注意|一提)的是|毋庸置疑|不可否认的是|\b(?:it is (?:important|worth) (?:to note|noting) that|needless to say|as we all know)\b/iu,
        '多余引导', '试着删掉这段引导语，直接给出判断。'],
    ['hype', 30, /前所未有|颠覆性|革命性|划时代|无限可能|\b(?:unprecedented|game[- ]chang(?:er|ing)|revolutionary|limitless possibilities)\b/iu,
        '夸张措辞', '给出比较对象和依据，或降低语气。'],
    ['vague', 25, /深刻(?:地)?改变|至关重要|重要意义|举足轻重|发挥着?重要作用|\b(?:plays? (?:a|an) (?:vital|crucial|important) role|profoundly (?:changing|transforming)|of paramount importance)\b/iu,
        '笼统判断', '说清谁受到了影响，具体发生了什么。'],
    ['buzz', 30, /赋能|抓手|降本增效|协同增效|全面提升|\b(?:unlock (?:the )?(?:full )?potential|drive innovation|leverage synergies|seamless integration)\b/iu,
        '抽象术语', '换成具体动作和可以观察的结果。']
];
// Map common alternatives to shared concepts. Preserve unknown words.
const concepts = {
    improve: ['提高', '提升', '增加', '增强', '改善', '提高了', '提升了', '增加了', '改善了', 'improve', 'improving', 'increase', 'boost', 'raise', 'enhance'],
    efficiency: ['效率', '高效', 'efficient', 'efficiency'],
    work: ['工作', 'work'],
    reduce: ['减少', '降低', '削减', '节省', '缩短', '缩短了', '减少了', '降低了', 'reduce', 'lower', 'cut', 'decrease', 'shorten'],
    costs: ['开支', '成本', '费用', '支出', 'cost', 'costs', 'expenses', 'spending'],
    team: ['团队', '小组', 'team', 'group'],
    company: ['企业', '公司', 'company', 'firm', 'business'],
    customers: ['客户', '顾客', '消费者', '客户群', 'customer', 'customers', 'client', 'clients'],
    satisfaction: ['满意度', '满意程度', 'satisfaction'],
    speed: ['速度', '速率', 'speed'],
    response: ['回复', '响应', '回应', 'response', 'reply'],
    time: ['时间', '时长', 'time', 'duration'],
    service: ['服务', 'service'],
    quality: ['质量', '品质', 'quality'],
    protect: ['保护', '保障', 'protect', 'safeguard'],
    data: ['数据', '资料', 'data'],
    privacy: ['隐私', 'privacy'],
    important: ['重要', '关键', '必要', 'important', 'essential', 'crucial', 'vital'],
    '': ['需要', '应该', '必须', '我们', '应当', '让', '更加', '变得', '非常', '至关', '的', '了', '要', '是', '很', 'we', 'must', 'should', 'need', 'needs', 'to', 'the', 'a', 'an', 'our', 'is', 'more', 'very']
};
const aliases = new Map(Object.entries(concepts).flatMap(([key, values]) => values.map(value => [value, key])));
const chinese = [...aliases.keys()].filter(x => /\p{Script=Han}/u.test(x)).sort((a, b) => b.length - a.length);
const tokens = new RegExp(chinese.join('|') + '|\\p{Script=Han}|[a-z]+|\\d+(?:\\.\\d+)?|[^\\s\\p{P}]', 'gu');
function signature(value) {
    if (value.length > 600 || /不|没|否|禁止|无|未|别|非(?!常)|\b(?:no|not|never|without|cannot)\b|n['’]t|\p{N}/iu.test(value))
        return;
    const sequence = (value.toLowerCase().replace(/更(?:加)?高效/gu, '提高效率').match(tokens) ?? [])
        .map(word => aliases.get(word) ?? word).filter(Boolean);
    if (sequence.includes('efficiency')) {
        const work = sequence.indexOf('work');
        if (work >= 0)
            sequence.splice(work, 1);
        if (sequence.includes('improve') && sequence[sequence.length - 1] === 'important')
            sequence.pop();
    }
    const terms = new Set(sequence);
    if (terms.size < 2 || !sequence.some(key => Object.hasOwnProperty.call(concepts, key)))
        return;
    return sequence.join(' ');
}
function mask(text) {
    let fence = '';
    return text.replace(/^.*$/gm, line => {
        const open = /^ {0,3}(`{3,}|~{3,})/.exec(line);
        if (fence || open || /^\s*>/.test(line)) {
            if (!fence && open)
                fence = open[1];
            else if (fence && line.trim().startsWith(fence) && new Set(line.trim()).size === 1)
                fence = '';
            return ' '.repeat(line.length);
        }
        return line.replace(/`[^`]*`|https?:\/\/[^\s，。！？]+/gi, part => ' '.repeat(part.length));
    });
}
function analyze(text, options = {}) {
    if (typeof text !== 'string')
        throw new TypeError('Expected a string');
    const input = options.markdown ? mask(text) : text;
    const sentences = [];
    const seen = new Map();
    const history = [];
    const active = [...rules, ...(options.rules ?? [])];
    const weights = new Map();
    for (const [id, points] of [...active, ['repeat', 100], ['semantic', 60]]) {
        const weight = options.weights?.[id] ?? points;
        if (weights.has(id) || !Number.isInteger(weight) || weight < 0 || weight > 100)
            throw new RangeError('Invalid weight or duplicate rule: ' + id);
        weights.set(id, weight);
    }
    let cursor = 0;
    for (const match of input.matchAll(/[。！？!?]+|\.+(?=\s|$)|\r?\n|$/gu)) {
        const end = match.index + match[0].length;
        const raw = input.slice(cursor, end);
        cursor = end;
        const value = raw.trim();
        const key = value.toLowerCase().replace(/\s+/gu, ' ').replace(/[。！？!?.]+$/u, '');
        if (!/[\p{L}\p{N}]/u.test(key))
            continue;
        const start = end - raw.trimStart().length;
        const original = text.slice(start, start + value.length);
        const issues = [];
        for (const [id, , pattern, label, hint] of active) {
            pattern.lastIndex = 0;
            const hit = pattern.exec(value);
            if (hit?.[0])
                issues.push({ id, points: weights.get(id), label, hint,
                    evidence: original.slice(hit.index, hit.index + hit[0].length), start: start + hit.index });
        }
        const number = sentences.length + 1;
        const previous = seen.get(key);
        if (previous) {
            issues.push({ id: 'repeat', points: weights.get('repeat'), label: '重复句', relatedSentence: previous,
                hint: '与第 ' + previous + ' 句相同，检查能否合并。', evidence: original, start });
        }
        else {
            if (key.replace(/[^\p{L}\p{N}]/gu, '').length >= 8)
                seen.set(key, number);
            const current = options.semantic && signature(key);
            if (current) {
                const relatedSentence = history.find(item => item.signature === current)?.number;
                if (relatedSentence)
                    issues.push({ id: 'semantic', points: weights.get('semantic'),
                        label: '疑似同义重复', hint: '与第 ' + relatedSentence + ' 句相似，请核对是否有新增信息。',
                        evidence: original, start, relatedSentence });
                history.push({ signature: current, number });
                if (history.length > 32)
                    history.shift();
            }
        }
        const score = Math.min(100, issues.reduce((sum, item) => sum + item.points, 0));
        sentences.push({ text: original, start, score, issues });
    }
    const total = sentences.reduce((sum, s) => sum + s.score, 0);
    return { score: sentences.length ? Math.round(total / sentences.length) : null, sentences };
}

})(typeof module === 'object' ? module.exports : (globalThis.SlopDetector = {}))
