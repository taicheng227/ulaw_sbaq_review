// Only read the completed-test feedback UI. Never inspect quiz state or hidden answers.
const ulawResults = (() => {
  const text = el => el?.innerText?.trim() || '';
  const raw = el => el?.textContent?.replace(/\s+/g, ' ').trim() || '';
  const all = (root, selector) => [...root.querySelectorAll(selector)];
  const results = () => document.querySelector('.quiz-player.in-result');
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
    const {id, ref, info} = identity(d);
    if (!id) throw Error('Waiting for the question reference.');
    const region = d.querySelector('[aria-label="Question lead-in and options"]');
    if (!region || !/single\s+correct/i.test(text(region))) throw Error('Expected a single-answer question.');
    if (d.querySelector('.rich-text-editor-content :is(img,canvas,video,iframe), .image-container img')) {
      throw Error('This question contains media. Review it in ULaw.');
    }
    const stem = all(d, '.quiz_player_question_stem__container .rich-text-editor-content')
      .map(text).filter(Boolean).join('\n\n');
    const feedback = all(d, '.rich-text-editor-content')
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
    if (correct.length !== 1 || picked.length > 1 ||
        choices.some(c => c.cross !== (c.picked && !c.tick))) throw Error('Could not verify the answer key.');
    const tags = {};
    for (const tag of all(info, '.labels .label')) {
      const key = raw(tag).match(/^(Subject|Topic|Subtopic|Skill|Difficulty)\b/i)?.[1];
      if (key) tags[key.toLowerCase()] = raw(tag.querySelector('.detail'));
    }
    return {id, ref, tags, stem, feedback, choices: choices.map(({label,text}) => ({label,text})),
      selected: picked[0]?.label || null, correct: correct[0].label};
  }
  return {results, dialog, rows, identity, read};
})();
