# ULaw SBAQ Review

Save marked questions during ULaw instant feedback or after you finish a practice test. Retry them in [ULaw Questions I messed up](https://sqe-revision-folders.taicheng227.chatgpt.site/#/ulaw) with the original choices and explanation.

This unofficial extension is for personal SQE revision. You'll need access to your own [ULaw practice results](https://practice.law.ac.uk/study). The review page works without a ChatGPT account, an AI subscription or your own server.

**Use desktop Google Chrome**, including on a Mac. Open ULaw and the review page in the same Chrome profile. Safari is untested and this repository does not include a Safari release.

**[Download the ZIP](https://github.com/taicheng227/ulaw_sbaq_review/archive/refs/heads/main.zip)** · **[See the screenshots](#save-and-practise)** · **[Open your review list](https://sqe-revision-folders.taicheng227.chatgpt.site/#/ulaw)**

## Install with Claude

Copy this into a Claude session that can work with files on **your computer**.

> Help me install https://github.com/taicheng227/ulaw_sbaq_review in the Chrome profile I use for ULaw. Read README.md and CLAUDE.md first. Prepare the extension in a permanent local folder, preserve any existing installation and saved questions, and tell me the exact folder to choose. Complete the Chrome steps you can and guide me through any clicks I need to make. Verify the review page detects the extension. Leave my practice results and saved questions unchanged.

If Claude only has a chat window or a remote workspace, use the steps below. Chrome needs the files on the computer where you study.

## Install manually

1. [Download the ZIP](https://github.com/taicheng227/ulaw_sbaq_review/archive/refs/heads/main.zip), extract it and keep the extracted folder somewhere permanent, such as Documents.
2. In your ULaw Chrome profile, enter `chrome://extensions` in the address bar.
3. Enable **Developer mode** and click **Load unpacked**.
4. Select **`ulaw_sbaq_review-main/extension`**. This is the folder containing [manifest.json](extension/manifest.json). Chrome should show **SQE Revision · ULaw flags**.
5. Refresh any open ULaw and review tabs. Open the [review page](https://sqe-revision-folders.taicheng227.chatgpt.site/#/ulaw) in the same Chrome profile. A new installation shows **Save your first question**.

Only load unpacked extensions from sources you trust. Chrome's [installation guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) shows what to expect.

## Save and practise

Start on [ULaw Study](https://practice.law.ac.uk/study). Choose **Attempts** to revisit a [completed test](#completed-tests), or **Prepare quiz** to start a new one. If you receive feedback after each answer, skip to [Instant feedback](#instant-feedback).

![ULaw Study overview with Attempts highlighted for past tests and Prepare quiz highlighted for a new quiz.](docs/screenshots/study.jpg)

### Completed tests

On the [Attempts page](https://practice.law.ac.uk/study/attempts), select **Completed** (1), then **View result** (2) beside the test you want.

![ULaw Attempts page with numbered callouts on the Completed filter and the View result button at the right of a test.](docs/screenshots/attempts.jpg)

1. Open **Questions** in the results.
2. Click **Save all incorrect**. Keep the tab open while the extension goes through the missed questions. Wait for the saved count. If you click **Stop**, questions already saved stay in your list.
3. Select **Review saved** to practise them.

![ULaw test results with Questions, Save all incorrect and Review saved marked in order.](docs/screenshots/results.jpg)

**Only want one question?** Open its row and click **Flag question**. This works for a correct guess too. If it already says **Flagged · Update**, clicking it refreshes the saved copy with the displayed attempt.

![Feedback window showing Flag question on the left and Review saved on the right.](docs/screenshots/single-question.jpg)

### Instant feedback

Once ULaw marks the question and shows the explanation, look just above the quiz navigation.

![Instant-feedback toolbar with numbered highlights on Flag question, Save incorrect so far and Review saved.](docs/screenshots/instant-feedback.jpg)

1. **Flag question** saves just the question on screen.
2. **Save incorrect so far** saves the misses shown in this tab since it loaded. The counter resets when you refresh or leave the attempt. For the full test, use **Save all incorrect** on the completed results page.
3. **Review saved** opens your personal question list.

### Practise your saved questions

Open [ULaw Questions I messed up](https://sqe-revision-folders.taicheng227.chatgpt.site/#/ulaw) on the same computer and Chrome profile. Search by wording or reference, filter by topic, then choose **Practise** or **Shuffle**. Select an answer to see your result, your original choice and ULaw’s explanation.

- **Mark as mastered** moves a question out of Learning but keeps it saved. Choose **Mastered** and **Return to learning** to bring it back.
- **Delete** is in the **…** menu. Confirm the reference and preview to permanently remove that local copy and its retry history. The original ULaw result stays intact. Flagging it again or saving the full set of misses can bring it back with a fresh history.

**Keyboard shortcuts** — Press **1–5** to answer, **Enter** to continue, or **Left / Right** to navigate.

<details>
<summary>Why do some references start with IF-?</summary>

ULaw omits the official reference during instant feedback. These questions get a local reference starting with `IF-`. Saving the matching completed result adds the official reference to the same record and keeps your retry history. Matching uses the question and choice text, so changes to the wording can create a separate entry.

</details>

## Storage and access

The [privacy policy](PRIVACY.md) explains what the extension reads, what the review page can access and how to remove your data.

- `practice.law.ac.uk` supplies the marked feedback. For instant feedback, the extension holds missed items temporarily in the tab for **Save incorrect so far**. Only a save action writes questions to your library. The repository contains no ULaw questions.
- The extension saves question text, options, answer keys, responses, feedback and topic details in [Chrome's local extension storage](https://developer.chrome.com/docs/extensions/reference/api/storage). The review page at `sqe-revision-folders.taicheng227.chatgpt.site` reads them in your browser. The current review page keeps retry counts and mastery in local site storage.
- Saved records stay in that Chrome profile on that computer. Anyone using the same profile can see them. Other users of the public review site cannot see your records through their own profiles.
- **Uninstalling the extension erases its saved questions.** Clearing the review site's browser data resets retry counts and mastery. There is no cloud backup or cross-device sync.

## Update without losing questions

Keep the existing extension installed. Download and extract the latest ZIP, then replace the files **inside the same `extension` folder** you originally loaded. If you used Git, update that checkout in place instead. Finish or safely pause any active test. Open `chrome://extensions`, click **Reload** on **SQE Revision · ULaw flags**, then reopen ULaw and refresh the review page.

## Troubleshooting

- **No save buttons** — In instant mode, wait for ULaw to mark your answer and show feedback. Otherwise open **Questions** on a completed test. The reader supports five text choices with a single clear answer key and feedback. It skips unsupported media and ambiguous answers.
- **Disabled bulk save** — Show all missed questions by clearing ULaw filters or selecting **Incorrect**. Bulk saving is available when the visible misses match the score summary. You can still flag an individual question.
- **Incomplete batch** — Check any skipped references in ULaw. If you clicked **Stop**, earlier saves are kept and you can run the batch again.
- **Review page can't find the extension** — Open the link directly in the same desktop Chrome profile. Check the extension is enabled and has access to both sites. Refresh the page.
- **No Delete button** — Update to version 1.1.0 or later and reload the extension and the page.

Use your own account and follow your course terms. This project is independent of the University of Law.
