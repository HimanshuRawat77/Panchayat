# Contributing to Panchayat

Thanks for your interest in contributing! Panchayat is a community-management application with a React frontend and a Node.js/Express backend.

## Getting started

1. Read the [README](README.md) for the architecture, prerequisites, and environment configuration.
2. Fork this repository and clone your fork.
3. Create a branch from `main`, such as `fix/describe-the-bug`.
4. Install dependencies in `Client` and `Server` using `npm ci` (or `npm install` if a lockfile is unavailable).
5. Configure your own local development environment, then run `npm run dev` from each directory in separate terminals. Use local or test data only.

Never commit API keys, credentials, environment files, or personal/society data.

## Report issues

Before opening an issue, search [existing issues](https://github.com/HimanshuRawat77/Panchayat/issues) and [pull requests](https://github.com/HimanshuRawat77/Panchayat/pulls). For bugs, include:

- A clear description and the affected screen or API.
- Steps to reproduce, expected behavior, and actual behavior.
- Browser, OS, and relevant version details.
- Screenshots or logs with all credentials and personal information removed.

Please discuss larger features or architectural changes in an issue before implementing them.

## Submit a pull request

- Keep the change focused and explain why it is needed.
- Reference the related issue when one exists.
- Add or update tests for changed behavior.
- Run the relevant checks before opening the PR:

  - From `Client`: `npm run lint`, `npm run test`, and `npm run build`
  - From `Server`: `npm test`

- Describe what you tested and any checks you could not run.
- For UI changes, include before/after screenshots where useful.

Maintainer review is required before changes are merged. Please be respectful and constructive in discussions.

## License

By contributing, you agree to license your contributions under the repository's [ISC License](LICENSE). Only submit changes you have the rights to contribute.
