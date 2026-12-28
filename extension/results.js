// Read only feedback ULaw has already displayed for a marked answer.
const ulawResults = (() => {
  const text = el => el?.innerText?.trim() || '';
  const raw = el => el?.textContent?.replace(/\s+/g, ' ').trim() || '';
  const all = (root, selector) => [...root.querySelectorAll(selector)];
  const results = () => document.querySelector('.quiz-player.in-result');
  const feedbackSelector = '.rich-text-editor-content[data-read-aloud="feedback"]';
  function instant() {
    const marked = all(document, '.quiz-player:not(.in-result) .quiz_player_question--marked')
      .filter(q => {
        const feedback=q.querySelector(feedbackSelector);
        return feedback?.getClientRects().length && text(feedback);
      });
    return marked.length === 1 ? marked[0] : null;
  }
  function dialog() {
    return results()?.querySelector('.active-modal__content--question-feedback-modal')
      ?.closest('[role="dialog"][aria-modal="true"]');
  }
  function rows() {
    const heading = [...(results()?.querySelectorAll('.quiz-player_results__container h4') || [])]
      .find(h => /^Question feedback\b/i.test(text(h)));
    if (!heading) return null;
    const score = text(heading).match(/(\d+)\s*\/\s*(\d+)\s+questions? answered correctly/i);
    const buttons = all(heading.parentElement, 'ul.grid > li > button');
    const entries = buttons.map(button => {
      const ref = text(button.querySelector('button .font-mono'));
      const mark = text(button.querySelector('.blue.label')) || text(button).match(/\d+\s*\/\s*\d+\s*$/)?.[0];
      return {button, ref, wrong: /^0\s*\/\s*1$/.test(mark)};
    });
    const missed = entries.filter(e => e.wrong);
    const expected = score ? Number(score[2]) - Number(score[1]) : null;
    const complete = expected !== null && expected === missed.length &&
      missed.every(e => e.ref) && new Set(missed.map(e => e.ref)).size === missed.length;
    return {heading, entries, missed, expected, complete};
  }

  function identity(d) {
    const info = d?.querySelector('#information-accordion-content');
    if (!info) return {};
    const fields = new Map(all(info, 'button').map(b => raw(b).split(/\s*:\s*/, 2)));
    const id = fields.get('Question ID');
    const ref = fields.get('External ID');
    const header = text(d.querySelector('.header'));
    if (!id || !ref || !header.startsWith('Results - Question ') || !header.endsWith(ref)) return {};
    return {id, ref, info};
  }

  function read(d) {
    const inline = d?.matches('.quiz_player_question--marked');
    if (inline && d !== instant()) throw Error('Wait for ULaw to mark this question.');
    const {id, ref, info} = inline ? {info:d} : identity(d);
    if (!inline && !id) throw Error('Waiting for the question reference.');
    const region = d.querySelector('[aria-label="Question lead-in and options"]');
    if (!region || !/single\s+correct/i.test(text(region))) throw Error('Expected a single-answer question.');
    if (d.querySelector('.rich-text-editor-content :is(img,canvas,video,iframe), .image-container img')) {
      throw Error('This question contains media. Review it in ULaw.');
    }
    // In instant mode the lead-in is in the options column, separate from the facts.
    const parts = all(d, '.quiz_player_question_stem__container .rich-text-editor-content').map(text);
    if (inline) parts.push(text(region.querySelector('[aria-label="Question lead-in"], [data-read-aloud="lead-in"]')));
    const stem = parts.filter(Boolean).join('\n\n');
    const feedback = inline ? text(d.querySelector(feedbackSelector)) : all(d, '.rich-text-editor-content')
      .filter(n => !n.closest('.quiz_player_question_stem__container, .phrase-container') &&
        /^Question feedback\b/i.test(text(n.closest('.segment-box')?.parentElement)))
      .map(text).filter(Boolean).join('\n\n');
    const choices = all(region, '.option-component[role="checkbox"]').map(o => ({
      label: text(o.querySelector('.option-label')).toUpperCase(),
      text: text(o.querySelector('.phrase-container')),
      picked: o.getAttribute('aria-checked') === 'true',
      tick: Boolean(o.querySelector('.option-icon .fa-check')),
      cross: Boolean(o.querySelector('.option-icon .fa-xmark'))
    }));
    const correct = choices.filter(c => c.tick);
    const picked = choices.filter(c => c.picked);
    if (!stem || !feedback || choices.map(c => c.label).join('') !== 'ABCDE' || choices.some(c => !c.text)) {
      throw Error('Incomplete question, options or feedback.');
    }
    if (correct.length !== 1 || picked.length > 1 || (inline && picked.length !== 1) ||
        choices.some(c => c.cross !== (c.picked && !c.tick))) throw Error('Could not verify the answer key.');
    const tags = {};
    for (const tag of all(info, '.labels .label')) {
      const key = raw(tag).match(/^(Subject|Topic|Subtopic|Skill|Difficulty)\b/i)?.[1];
      if (key) tags[key.toLowerCase()] = raw(tag.querySelector('.detail'));
    }
    return {id, ref, tags, stem, feedback, choices: choices.map(({label,text}) => ({label,text})),
      selected: picked[0]?.label || null, correct: correct[0].label};
  }
  // The live player omits the question ID and external reference. Ignore paragraph
  // breaks and choice order when comparing the two renderings of the same item.
  function signature(q) {
    const clean = s => s.replace(/\s+/g,' ').trim();
    return JSON.stringify([clean(q.stem), ...q.choices.map(c => clean(c.text)).sort()]);
  }
  return {results, dialog, rows, identity, read, instant, signature};
})();
