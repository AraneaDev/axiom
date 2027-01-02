# Import and release notes

Both need a [linked repository](set-up.md).

## Import GitHub Issues

Open the project's settings, choose **GitHub** and switch on **Import GitHub Issues**. Axiom then:

- imports every open issue, and new ones as they come in
- posts one comment on each GitHub issue that links to the issue in Axiom
- keeps following changes and comments on GitHub

That comment is public when the repository is. Closed issues and pull requests are not imported.

When you change an imported issue in Axiom, your version stays. If GitHub changes the same field later, the history tells you so. An issue you delete in Axiom doesn't come back.

Unlinking the repository keeps the imported issues. They stop following GitHub.

## Write release notes

On the same page you can write the release notes of a tag. Axiom lists the pull requests merged since the previous release and the issues they name. The result goes to a wiki page and to the release on GitHub.

- The release is written as you, so [connect your GitHub account](set-up.md#_4-connect-your-own-account) first.
- The titles of the issues become public when the repository is public.
- A draft release stays a draft.
- A text that someone edited is replaced only when you confirm it.

An agent can do both as well. The [MCP server page](../axiom-mcp-server.md#github-import-and-release-notes) shows the calls.
