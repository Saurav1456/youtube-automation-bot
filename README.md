# YouTube Automation Bot

An n8n workflow that turns one Google Sheets topic into a vertical video for review. OpenAI drafts the narration and metadata, Pexels supplies portrait footage, and a Creatomate template generates speech and renders the MP4. YouTube uploads default to private.

## Try the offline demo

With Node.js 22 or 24, download the repository, open a terminal in its folder and run

```sh
node --test workflow.test.cjs
```

The Jupiter example runs the JavaScript from the workflow against sample provider responses. It checks that narration reaches the render request and that a simulated upload produces a sheet row. No dependencies, keys, network calls or paid services are needed. It does not run n8n or generate a real video.

## Connect the services

Follow the [setup guide](setup) before importing [YouTube_Automation.json](YouTube_Automation.json). Live runs can cost money. The schedule is off by default.

| Sheet status | What it means |
| --- | --- |
| Pending | The next run can select this topic. |
| Processing | The workflow claimed the row. If it stops here, inspect the execution and YouTube Studio. |
| Uploaded | YouTube returned an ID. Review the video and its visibility in Studio. |

Use unique topics and a single running execution. A Sheets update cannot guarantee an exclusive lock across simultaneous runs.

## Report a problem

Include your n8n version, failing node, expected behavior and a redacted example in a GitHub issue. Remove keys, personal data and private links. For workflow changes, include a regression test and describe which integrations you verified.

Maintained by Saurav Patel.
