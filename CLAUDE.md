# Installing ULaw SBAQ Review for a user

Use this guide when the user asks for installation or an update. Work within the user's permissions and browser controls. The goal is a working extension in the **desktop Chrome profile they use for ULaw**.

## 1. Prepare the local files

- Check whether you can access the user's actual computer. If you have only a remote workspace, give the user the [ZIP](https://github.com/taicheng227/ulaw_sbaq_review/archive/refs/heads/main.zip) and walk them through the manual steps in [README.md](README.md). A remote checkout alone cannot install this.
- Check for an existing **SQE Revision · ULaw flags** installation. If present, follow the update procedure below. Preserve any local edits and avoid duplicate installations.
- For a fresh install, use the existing checkout if it is permanent. Otherwise choose an unused location such as `Documents/ulaw_sbaq_review`. From its parent folder, with Git available, use

  ```sh
  git clone https://github.com/taicheng227/ulaw_sbaq_review.git
  ```

  Alternatively, extract the ZIP into a permanent folder. Locate the directory that directly contains `manifest.json`. Report the full absolute path of this **extension** folder to the user. Keep it in place.
- Inspect [the manifest](extension/manifest.json) and check all three scripts are present. The extension uses Manifest V3, local storage and content scripts on `practice.law.ac.uk` and `sqe-revision-folders.taicheng227.chatgpt.site`. No package installation, build, server, API key, AI account or site deployment is needed.

## 2. Load in Chrome

Use the profile the user chose. If the browser or your tools reserve any step for the user, pause at that step and give the exact path and remaining clicks. Respect device management restrictions.

1. Open `chrome://extensions` in the address bar.
2. Enable **Developer mode** and choose **Load unpacked**.
3. Select the verified `extension` directory. Check that **SQE Revision · ULaw flags** appears and is enabled. Leave other extensions and profile settings alone.

## 3. Verify without changing study data

- Open or refresh [ULaw Questions I messed up](https://sqe-revision-folders.taicheng227.chatgpt.site/#/ulaw) in the same Chrome profile. Look for **Save your first question** or a list of saved questions. A message asking for the extension means it hasn't connected yet.
- If a completed ULaw test is already available, refresh its **Questions** tab and check for **Save all incorrect**. Open a feedback panel to check for **Flag question** or **Flagged · Update**. Version 1.2.0 also shows the flag button on an already marked instant-feedback question. Leave sign-in and quiz answers to the user. Never advance or refresh an in-progress test.
- Installation alone does not require saving questions, answering them, deleting them or reading their content. Only test with real data if the user asks. Never request credentials, cookies, or copies of their question bank.
- Report what you verified, the local folder, the review link and any remaining manual step. Distinguish files prepared from installation verified.

## Updating an existing installation

Keep the original folder path and Chrome profile. If the existing checkout is clean and points to this repository, update it with `git pull --ff-only`. For ZIP installations replace the files inside the original `extension` folder with the new version. Stop if you cannot identify the original path or there are conflicting changes. Never uninstall the extension or clear browser storage to update it.

Click **Reload** on the existing extension at `chrome://extensions` and refresh the review page. Use a fresh ULaw tab or refresh a completed test. Let the user finish or safely pause any active attempt first. Verify the visible version against the manifest.
