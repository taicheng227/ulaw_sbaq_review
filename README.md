# ULaw SBAQ Review

Save marked questions during ULaw instant feedback or after you finish a practice test. Retry them in [ULaw Questions I messed up](https://sqe-revision-folders.taicheng227.chatgpt.site/#/ulaw) with the original choices and explanation.

This unofficial Chrome extension is for personal SQE revision. You'll need desktop Google Chrome and access to your own [ULaw practice results](https://practice.law.ac.uk/study). The review page works without a ChatGPT account, an AI subscription or your own server.

**[Download the ZIP](https://github.com/taicheng227/ulaw_sbaq_review/archive/refs/heads/main.zip)** · **[Open your review list](https://sqe-revision-folders.taicheng227.chatgpt.site/#/ulaw)**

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

**Instant feedback** — Answer a practice question as usual. Once ULaw marks it and displays the explanation, look for **Flag question** below the question panel. **Save incorrect so far** saves the marked misses the extension has seen in this tab during this attempt. The count resets on reload or when you leave the attempt. Previously saved copies stay in your library.

**End-of-test review** — Open the completed test and select **Questions**. Use **Save all incorrect** for the full test, including any misses from before the extension was active. Open an individual result to flag just that question.

| Action | What it does |
| --- | --- |
| **Flag question** | Saves the open question, including a correct guess. **Flagged · Update** refreshes that copy with the displayed attempt. |
| **Save incorrect so far** | Saves the misses counted in the open instant-feedback session without navigating the quiz. |
| **Save all incorrect** | Opens completed results one at a time. Keep the tab open until you see the count. **Stop** keeps completed saves. |
| **Review saved** | Opens your list. Filter by topic, pick a question or shuffle the set. Choose an answer to see your result, original response and ULaw feedback. |
| **Mark as mastered** | Moves the question out of Learning for future sessions. Use **Mastered** and **Return to learning** to bring it back. It still uses storage. |
| **Delete** | Available in the list and during practice. Check the reference and preview, then choose **Delete question** to free space. This permanently removes the local copy and its retry history. The original ULaw result stays intact. |

ULaw omits the official reference during instant feedback. These questions get a local reference starting with `IF-`. Saving the matching completed result adds the official reference to the same record and keeps your retry history. Matching uses the question and choice text, so changes to the wording can create a separate entry.

You can flag a deleted question again if you still have access to its ULaw result. It starts with a fresh history. A later bulk save can also bring it back.

**Keyboard shortcuts** — Press **1–5** to answer, **Enter** to continue after answering, or **Left / Right** to navigate.

## Storage and access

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
