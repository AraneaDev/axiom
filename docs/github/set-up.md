# Set up GitHub

Axiom shows branches, pull requests and checks on the issue they belong to. It does that through a GitHub App that you create once for your server.

## 1. Create the App

You need to be a platform admin, and GitHub must be able to reach your server over HTTPS. Set `FRONTEND_URL` in `.env` to the public address first, because GitHub gets that address.

Open **Admin**, then **GitHub App**, and follow the steps. GitHub asks you to confirm the name. The App is private: it can be installed only on the account or organization that owns it.

## 2. Install it on your repositories

Install the App from the same page and choose which repositories it may see.

## 3. Link a repository to a project

Open the project's settings, choose **GitHub** and link a repository. A project has one repository.

Axiom then adds a few [automation rules](../use/automation.md#rules-you-get-with-github) to the project.

## 4. Connect your own account

Open **Settings**, then **GitHub**, and connect your account. Creating a branch, opening a pull request and merging happen as you, with your rights on GitHub.

## Name the issue

Put the issue key in the branch name or in the title of the pull request:

```text
web-42-fix-login
```

The issue then shows the branch, the pull request, its reviews and its checks. **Create branch** on the issue makes a name that fits.

## When something doesn't show up

The project's **GitHub** page shows failed deliveries and when Axiom last read the repository. It does that every 15 minutes, so a missed message is picked up then. [Deployment](../deployment.md#_8-github) explains what your reverse proxy has to let through.
